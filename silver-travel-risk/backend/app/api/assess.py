"""Assess API - trigger and view risk assessments.

错误处理: 所有业务错误通过 raise AppError(ErrorCode.X) 抛出,
由 main.py 的 app_error_handler 统一转换为 JSON 响应。

编排器选择:
  - orchestrator=langgraph → LangGraphOrchestrator (StateGraph, 6 节点 + 条件边)
  - orchestrator=legacy    → _run_pipeline (原始顺序执行)
  通过 agent_config.yaml 的 orchestrator.engine 或环境变量 ORCHESTRATOR 控制.
"""
import json
import os
import tempfile
import uuid
from pathlib import Path as FSPath

import yaml
from fastapi import APIRouter, Depends, File, Form, UploadFile
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession

from app.agent import RiskEngineTool
from app.agent.langgraph_orchestrator import (
    LangGraphOrchestrator,
    OrchestratorConfig,
    build_initial_state,
)
from app.agent.registry import ToolRegistry
from app.agent.safety import strip_pii
from app.agent.supervisor_agent import (
    SupervisorAgent,
    DecisionPolicy,
    AgentRole,
    build_supervisor_initial_state,
)
from app.config import settings
from app.core.error_codes import ErrorCode
from app.core.errors import AppError
from app.core.logging import get_logger
from app.db import crud
from app.db.database import get_db
from app.engine.assessor import RiskAssessor
from app.engine.rule_loader import RuleLoader
from app.events.bootstrap import get_publisher
from app.events.schemas import (
    AgentErrorPayload,
    AgentStepPayload,
    AgentTracePayload,
    AssessmentCompletedPayload,
    EventType,
    KillRuleTriggeredPayload,
    ReportReadyPayload,
)
from app.models.itinerary import Itinerary
from app.models.report import RiskReport
from app.schemas.common import APIResponse
from app.services.document_parser import DocumentParserTool
from app.services.llm_extractor import LLMExtractorTool
from app.services.report_generator import ReportGeneratorTool

logger = get_logger(__name__)

# ── 事件发射辅助 ────────────────────────────────────────────────


async def _emit_event(event_type: EventType, payload: dict, trace_id: str, itinerary_id: str) -> None:
    """安全发射事件 — 非阻塞, 失败不影响主流程."""
    try:
        publisher = get_publisher()
        await publisher.publish(
            event_type=event_type,
            payload=payload,
            trace_id=trace_id,
            itinerary_id=itinerary_id,
        )
    except Exception as exc:
        logger.warning("event_emit_failed", event_type=event_type.value, error=str(exc))


async def _emit_agent_trace(
    step: str, status: str, trace_id: str, it_id: str,
    progress_pct: float, elapsed_ms: float,
    events: list | None = None, errors: list | None = None,
) -> None:
    """发射 agent.trace — 前端实时追踪."""
    await _emit_event(
        EventType.AGENT_TRACE,
        AgentTracePayload(
            current_step=step, status=status,
            progress_pct=progress_pct, elapsed_ms=elapsed_ms,
            events=events or [], errors=errors or [],
        ).model_dump(),
        trace_id, it_id,
    )


# ── 全局单例 ──────────────────────────────────────────────────

_RULES_PATH = FSPath(__file__).parent.parent.parent / "data" / "rules.yaml"
_rule_loader: RuleLoader | None = None


def _get_rule_loader() -> RuleLoader:
    """获取全局 RuleLoader 单例 — 避免每次请求重新解析 rules.yaml."""
    global _rule_loader
    if _rule_loader is None:
        _rule_loader = RuleLoader(rules_path=_RULES_PATH)
    return _rule_loader


# ── 配置加载 ──────────────────────────────────────────────────

_CONFIG_PATH = FSPath(__file__).parent.parent.parent / "data" / "agent_config.yaml"


def _load_orchestrator_config() -> OrchestratorConfig:
    """从 agent_config.yaml 和环境变量加载编排器配置."""
    cfg = OrchestratorConfig()

    # 环境变量优先
    env_engine = os.environ.get("ORCHESTRATOR", "").strip()
    if env_engine:
        cfg.orchestrator = env_engine
        return cfg

    # 从 YAML 加载
    if _CONFIG_PATH.exists():
        try:
            with open(_CONFIG_PATH, encoding="utf-8") as fh:
                data = yaml.safe_load(fh)
            orch = (data or {}).get("orchestrator", {})
            if isinstance(orch, dict):
                cfg.orchestrator = orch.get("engine", "langgraph")
                cfg.graph_debug = orch.get("graph_debug", False)
                cfg.rag_enabled = orch.get("rag_enabled", False)
                cfg.confidence_threshold = float(orch.get("confidence_threshold", 0.6))
            agent_section = (data or {}).get("agent", {})
            cfg.max_retries = int(agent_section.get("max_retries", 2))
        except Exception:
            pass

    return cfg


def _build_tool_registry() -> ToolRegistry:
    """构建工具注册表 (每次请求新建实例以保持无状态)."""
    loader = _get_rule_loader()
    reg = ToolRegistry()
    reg.register(DocumentParserTool())
    reg.register(LLMExtractorTool(
        api_key=settings.DASHSCOPE_API_KEY,
        model=settings.DASHSCOPE_MODEL,
    ))
    reg.register(RiskEngineTool(rule_loader=loader))
    reg.register(ReportGeneratorTool(rule_loader=loader))
    return reg

router = APIRouter(prefix="/api", tags=["risk-analysis"])


class RiskAnalysisRequest(BaseModel):
    itinerary_id: str = Field(..., description="行程 UUID")
    enable_enhanced_analysis: bool = Field(default=False)


class RiskAnalysisResponse(BaseModel):
    itinerary_id: str
    risk_level: str
    overall_score: float
    dimension_scores: dict
    triggered_kill_rules: list[dict]
    stacking_risks: list[dict]
    fix_suggestions: list[dict]
    summary_text: str
    pipeline_trace: list[dict] = []


async def _run_pipeline(raw_text: str, health_tags: list, db: AsyncSession,
                        itinerary: Itinerary = None) -> dict:
    import time
    t_start = time.time()
    trace_id = str(uuid.uuid4())[:8]
    it_id = str(itinerary.id) if itinerary else ""

    await _emit_agent_trace("extract", "running", trace_id, it_id, 10.0, 0)
    await _emit_event(EventType.AGENT_STEP,
                      AgentStepPayload(step="extractor", status="started").model_dump(),
                      trace_id, it_id)

    llm = LLMExtractorTool(api_key=settings.DASHSCOPE_API_KEY, model=settings.DASHSCOPE_MODEL)
    lr = await llm.execute(raw_text=raw_text, health_tags=health_tags)
    if not lr.success:
        await _emit_event(EventType.AGENT_ERROR,
                          AgentErrorPayload(step="extractor", error=lr.error or "LLM 提取失败").model_dump(),
                          trace_id, it_id)
        raise AppError(ErrorCode.LLM_EXTRACTION_FAILED, detail=lr.error or "LLM 提取失败")

    await _emit_event(EventType.AGENT_STEP,
                      AgentStepPayload(step="extractor", status="done",
                                       metadata={"confidence": lr.metadata.get("confidence", 0)}).model_dump(),
                      trace_id, it_id)
    await _emit_agent_trace("assess", "running", trace_id, it_id, 40.0,
                            (time.time() - t_start) * 1000)

    structured = lr.data
    if itinerary:
        itinerary.structured_data = structured
        itinerary.status = "processing"
        await db.commit()

    rule_loader = _get_rule_loader()
    assessor = RiskAssessor(rule_loader=rule_loader)
    risk = assessor.assess(structured_data=structured, health_tags=health_tags)
    risk_dict = risk if isinstance(risk, dict) else risk.data

    # 发射 Kill Rule 事件
    for kr in risk_dict.get("triggered_kill_rules", []):
        await _emit_event(EventType.KILL_RULE_TRIGGERED,
                          KillRuleTriggeredPayload(
                              itinerary_id=it_id,
                              rule_id=kr.get("id", kr.get("rule_id", "")),
                              rule_name=kr.get("name", kr.get("rule_name", "")),
                              severity=kr.get("severity", "critical"),
                              reason=kr.get("reason", ""),
                              dimension=kr.get("dimension", ""),
                          ).model_dump(),
                          trace_id, it_id)

    await _emit_agent_trace("report", "running", trace_id, it_id, 70.0,
                            (time.time() - t_start) * 1000)

    rpt_tool = ReportGeneratorTool(rule_loader=rule_loader)
    rr = await rpt_tool.execute(risk_result=risk_dict, structured_data=structured,
                                 itinerary_id=str(itinerary.id) if itinerary else "")
    rj = rr.data["report_json"]
    report = RiskReport(
        itinerary_id=itinerary.id if itinerary else None,
        risk_level=rj["risk_level"], overall_score=rj["overall_score"],
        dimension_scores=rj["dimension_scores"],
        triggered_kill_rules=rj.get("triggered_kill_rules", []),
        stacking_risks=rj.get("stacking_risks", []),
        fix_suggestions=rj.get("fix_suggestions", []),
        summary_text=rj.get("summary_text", ""))
    db.add(report)
    if itinerary:
        itinerary.status = "completed"
    await db.commit()

    elapsed_ms = (time.time() - t_start) * 1000

    # 发射评估完成事件
    await _emit_event(EventType.ASSESSMENT_COMPLETED,
                      AssessmentCompletedPayload(
                          itinerary_id=it_id,
                          risk_level=rj["risk_level"],
                          overall_score=rj["overall_score"],
                          dimension_scores=rj["dimension_scores"],
                          triggered_kill_rules=rj.get("triggered_kill_rules", []),
                          pipeline_duration_ms=elapsed_ms,
                          orchestrator="legacy",
                      ).model_dump(),
                      trace_id, it_id)

    await _emit_event(EventType.REPORT_READY,
                      ReportReadyPayload(
                          itinerary_id=it_id,
                          report_id=str(report.id) if report.id else "",
                          risk_level=rj["risk_level"],
                          overall_score=rj["overall_score"],
                          summary_text=rj.get("summary_text", ""),
                      ).model_dump(),
                      trace_id, it_id)

    await _emit_agent_trace("done", "done", trace_id, it_id, 100.0, elapsed_ms)

    return {"success": True, "data": {
        "itinerary_id": str(itinerary.id) if itinerary else "",
        "risk_level": rj["risk_level"], "overall_score": rj["overall_score"],
        "dimension_scores": rj["dimension_scores"],
        "triggered_kill_rules": rj.get("triggered_kill_rules", []),
        "stacking_risks": rj.get("stacking_risks", []),
        "fix_suggestions": rj.get("fix_suggestions", []),
        "summary_text": rj.get("summary_text", ""),
        "trace_id": trace_id}}


# ── LangGraph 流水线 ──────────────────────────────────────────


async def _run_langgraph_pipeline(
    raw_text: str,
    health_tags: list,
    db: AsyncSession,
    itinerary: Itinerary | None = None,
    original_filename: str = "",
    enable_enhanced_analysis: bool = False,
) -> dict:
    """通过 LangGraph StateGraph 编排风险评估流水线.

    与 _run_pipeline (legacy) 产生相同输出格式, 但通过 StateGraph 编排:
      - 6 节点: validate, parse, extract, rag_enhance, assess, report
      - 条件边: low-confidence retry, kill-rule early-exit, fallback
      - 结构化日志 + Agent traces (events/errors)
      - 事件驱动: 每个 Agent 步骤发射事件到 Redis Streams
    """
    import time
    t_start = time.time()
    config = _load_orchestrator_config()
    registry = _build_tool_registry()

    orch = LangGraphOrchestrator(
        tool_registry=registry,
        config=config,
    )

    initial_state = build_initial_state(
        file_path="",
        original_filename=original_filename or getattr(itinerary, "original_filename", ""),
        health_tags=health_tags,
        itinerary_id=str(itinerary.id) if itinerary else "",
        enable_enhanced_analysis=enable_enhanced_analysis,
        max_retries=config.max_retries,
        orchestrator="langgraph",
        rag_enabled=config.rag_enabled,
    )
    initial_state["raw_text"] = strip_pii(raw_text)
    initial_state["current_step"] = "extract"

    trace_id = initial_state.get("trace_id", "")
    it_id = str(itinerary.id) if itinerary else ""

    # 发射: 开始
    await _emit_agent_trace("extract", "running", trace_id, it_id, 5.0, 0)
    await _emit_event(EventType.AGENT_STEP,
                      AgentStepPayload(step="pipeline", status="started").model_dump(),
                      trace_id, it_id)

    graph = orch.compile()
    final_state = await graph.ainvoke(initial_state)

    elapsed_ms = (time.time() - t_start) * 1000

    # 发射各步骤事件 (从 state 中解析)
    events_list: list = final_state.get("events", [])
    errors_list: list = final_state.get("errors", [])
    for evt in events_list:
        step = evt.get("agent", evt.get("step", "unknown"))
        status = evt.get("status", "done")
        await _emit_event(EventType.AGENT_STEP,
                          AgentStepPayload(step=step, status=status,
                                           retry_count=evt.get("retry", 0)).model_dump(),
                          trace_id, it_id)

    for err in errors_list:
        await _emit_event(EventType.AGENT_ERROR,
                          AgentErrorPayload(step=err.get("step", "unknown"),
                                            error=err.get("error", "")).model_dump(),
                          trace_id, it_id)

    # 发射 Kill Rule 事件
    risk_result = final_state.get("risk_result", {})
    triggered_kill_rules = risk_result.get("triggered_kill_rules", [])
    for kr in triggered_kill_rules:
        await _emit_event(EventType.KILL_RULE_TRIGGERED,
                          KillRuleTriggeredPayload(
                              itinerary_id=it_id,
                              rule_id=kr.get("id", kr.get("rule_id", "")),
                              rule_name=kr.get("name", kr.get("rule_name", "")),
                              severity=kr.get("severity", "critical"),
                              reason=kr.get("reason", ""),
                              dimension=kr.get("dimension", ""),
                          ).model_dump(),
                          trace_id, it_id)

    # 如果 LangGraph 失败且未产出报告, 回退到 legacy
    if final_state.get("errors") and not final_state.get("report_json"):
        logger.warning("langgraph_fallback_to_legacy", errors=final_state.get("errors"))
        await _emit_event(EventType.AGENT_ERROR,
                          AgentErrorPayload(step="pipeline", error="回退到 legacy 流水线",
                                            will_fallback=True).model_dump(),
                          trace_id, it_id)
        result = await _run_pipeline(
            raw_text=raw_text, health_tags=health_tags, db=db, itinerary=itinerary)
        await _emit_agent_trace("done", "done", trace_id, it_id, 100.0, elapsed_ms)
        return result

    report_json = final_state.get("report_json", {})
    if not report_json:
        await _emit_event(EventType.AGENT_ERROR,
                          AgentErrorPayload(step="pipeline", error="无报告数据, 回退",
                                            will_fallback=True).model_dump(),
                          trace_id, it_id)
        result = await _run_pipeline(
            raw_text=raw_text, health_tags=health_tags, db=db, itinerary=itinerary)
        await _emit_agent_trace("done", "done", trace_id, it_id, 100.0, elapsed_ms)
        return result

    # 持久化到 DB
    if itinerary:
        itinerary.structured_data = final_state.get("structured_data", {})
        itinerary.status = "completed"
        existing_report = getattr(itinerary, "risk_report", None)
        if not existing_report:
            report = RiskReport(
                itinerary_id=itinerary.id,
                risk_level=report_json.get("risk_level", "未知"),
                overall_score=report_json.get("overall_score", 0),
                dimension_scores=report_json.get("dimension_scores", {}),
                triggered_kill_rules=report_json.get("triggered_kill_rules", []),
                stacking_risks=report_json.get("stacking_risks", []),
                fix_suggestions=report_json.get("fix_suggestions", []),
                summary_text=report_json.get("summary_text", ""),
            )
            db.add(report)
        await db.commit()

    # 发射: 评估完成
    await _emit_event(EventType.ASSESSMENT_COMPLETED,
                      AssessmentCompletedPayload(
                          itinerary_id=it_id,
                          risk_level=report_json.get("risk_level", "未知"),
                          overall_score=report_json.get("overall_score", 0),
                          dimension_scores=report_json.get("dimension_scores", {}),
                          triggered_kill_rules=report_json.get("triggered_kill_rules", []),
                          pipeline_duration_ms=elapsed_ms,
                          orchestrator="langgraph",
                      ).model_dump(),
                      trace_id, it_id)

    # 发射: 报告就绪
    await _emit_event(EventType.REPORT_READY,
                      ReportReadyPayload(
                          itinerary_id=it_id,
                          report_id=str(getattr(itinerary, "id", "")),
                          risk_level=report_json.get("risk_level", "未知"),
                          overall_score=report_json.get("overall_score", 0),
                          summary_text=report_json.get("summary_text", ""),
                      ).model_dump(),
                      trace_id, it_id)

    # 最终 trace
    await _emit_agent_trace("done", "done", trace_id, it_id, 100.0, elapsed_ms,
                            events=events_list, errors=errors_list)

    return {
        "success": final_state.get("success", True),
        "data": {
            "itinerary_id": str(itinerary.id) if itinerary else "",
            "risk_level": report_json.get("risk_level", "未知"),
            "overall_score": report_json.get("overall_score", 0),
            "dimension_scores": report_json.get("dimension_scores", {}),
            "triggered_kill_rules": report_json.get("triggered_kill_rules", []),
            "stacking_risks": report_json.get("stacking_risks", []),
            "fix_suggestions": report_json.get("fix_suggestions", []),
            "summary_text": report_json.get("summary_text", ""),
            "orchestrator": "langgraph",
            "trace_id": final_state.get("trace_id", ""),
        },
    }


# ── Supervisor ReAct 流水线 ──────────────────────────────────────


async def _run_supervisor_pipeline(
    raw_text: str,
    health_tags: list,
    db: AsyncSession,
    itinerary: Itinerary | None = None,
    original_filename: str = "",
    enable_enhanced_analysis: bool = False,
) -> dict:
    """通过 SupervisorAgent 的 ReAct 循环编排评估流水线.

    SupervisorAgent 执行 OBSERVE→THINK→ACT 循环, 每个 Agent 步骤后有:
      - 置信度检查 → 低置信度自动重试
      - Kill Rule 触发 → 跳过评分, 直达报告
      - 超时/错误累积 → 降级处理
      - 决策历史完整记录 (可审计)
    """
    import time
    t_start = time.time()
    config = _load_orchestrator_config()
    rules_path = FSPath(__file__).parent.parent.parent / "data" / "rules.yaml"
    registry = _build_tool_registry(rules_path=rules_path)

    policy = DecisionPolicy(
        confidence_threshold=config.confidence_threshold,
        max_retries=config.max_retries,
        timeout_seconds=60.0,
        max_errors=3,
        rag_enabled=config.rag_enabled,
        enable_enhanced_analysis=enable_enhanced_analysis,
    )

    supervisor = SupervisorAgent(
        tool_registry=registry,
        decision_policy=policy,
        db_session_factory=None,  # persist handled by pipeline wrapper
    )

    initial_state = build_supervisor_initial_state(
        file_path="",
        original_filename=original_filename or "",
        health_tags=health_tags,
        itinerary_id=str(itinerary.id) if itinerary else "",
        enable_enhanced_analysis=enable_enhanced_analysis,
        max_retries=config.max_retries,
        rag_enabled=config.rag_enabled,
    )
    initial_state["raw_text"] = strip_pii(raw_text)
    initial_state["current_step"] = AgentRole.EXTRACTOR.value
    initial_state["client_ip"] = "pipeline"

    trace_id = initial_state.get("trace_id", "")
    it_id = str(itinerary.id) if itinerary else ""

    # 发射: 开始
    await _emit_agent_trace("extract", "running", trace_id, it_id, 5.0, 0)

    # 执行 ReAct 循环
    final_state = await supervisor.run(initial_state)

    elapsed_ms = (time.time() - t_start) * 1000

    # 处理结果
    report_json = final_state.get("report_json", {})
    if not report_json:
        risk_result = final_state.get("risk_result", {})
        report_json = risk_result or {
            "risk_level": "未知",
            "overall_score": 0,
            "dimension_scores": {},
            "triggered_kill_rules": [],
            "stacking_risks": [],
            "fix_suggestions": [],
            "summary_text": "",
        }

    # 持久化
    if itinerary:
        itinerary.structured_data = final_state.get("structured_data", {})
        itinerary.status = "completed"
        existing_report = getattr(itinerary, "risk_report", None)
        if not existing_report:
            report = RiskReport(
                itinerary_id=itinerary.id,
                risk_level=report_json.get("risk_level", "未知"),
                overall_score=report_json.get("overall_score", 0),
                dimension_scores=report_json.get("dimension_scores", {}),
                triggered_kill_rules=report_json.get("triggered_kill_rules", []),
                stacking_risks=report_json.get("stacking_risks", []),
                fix_suggestions=report_json.get("fix_suggestions", []),
                summary_text=report_json.get("summary_text", ""),
            )
            db.add(report)
        await db.commit()

    # 发射完成事件
    await _emit_event(EventType.ASSESSMENT_COMPLETED,
                      AssessmentCompletedPayload(
                          itinerary_id=it_id,
                          risk_level=report_json.get("risk_level", "未知"),
                          overall_score=report_json.get("overall_score", 0),
                          dimension_scores=report_json.get("dimension_scores", {}),
                          triggered_kill_rules=report_json.get("triggered_kill_rules", []),
                          pipeline_duration_ms=elapsed_ms,
                          orchestrator="supervisor",
                      ).model_dump(),
                      trace_id, it_id)

    await _emit_agent_trace("done", "done", trace_id, it_id, 100.0, elapsed_ms,
                            events=final_state.get("events", []),
                            errors=final_state.get("errors", []))

    # 附加 Supervisor 决策历史
    decisions = final_state.get("supervisor_decisions", [])
    final_data = {
        "itinerary_id": str(itinerary.id) if itinerary else "",
        "risk_level": report_json.get("risk_level", "未知"),
        "overall_score": report_json.get("overall_score", 0),
        "dimension_scores": report_json.get("dimension_scores", {}),
        "triggered_kill_rules": report_json.get("triggered_kill_rules", []),
        "stacking_risks": report_json.get("stacking_risks", []),
        "fix_suggestions": report_json.get("fix_suggestions", []),
        "summary_text": report_json.get("summary_text", ""),
        "orchestrator": "supervisor",
        "trace_id": trace_id,
        "supervisor_decisions": decisions,
    }

    return {"success": final_state.get("success", True), "data": final_data}


@router.post("/risk-analysis/{itinerary_id}")
async def trigger_assessment(itinerary_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    item = await crud.get_by_id(db, Itinerary, itinerary_id)
    if not item:
        raise AppError(ErrorCode.NOT_FOUND, detail=f"Itinerary {itinerary_id} not found")
    if not item.raw_text:
        raise AppError(ErrorCode.FILE_EMPTY, detail="Itinerary has no parsed content — upload first")

    raw_text = strip_pii(item.raw_text or "")
    config = _load_orchestrator_config()

    if config.orchestrator == "supervisor":
        pipeline_fn = _run_supervisor_pipeline
    elif config.orchestrator == "langgraph":
        pipeline_fn = _run_langgraph_pipeline
    else:
        pipeline_fn = _run_pipeline
    logger.info("assess_pipeline_start",
                itinerary_id=str(itinerary_id),
                orchestrator=config.orchestrator)

    try:
        result = await pipeline_fn(
            raw_text=raw_text,
            health_tags=item.health_tags or [],
            db=db,
            itinerary=item,
            original_filename=item.original_filename or "",
        )
    except AppError:
        raise
    except Exception as e:
        raise AppError(ErrorCode.RISK_ASSESSMENT_FAILED, detail=str(e), cause=e)

    return APIResponse(success=True, code="OK", message="评估完成", data=result["data"])


@router.post("/risk-analysis/upload-and-assess")
async def upload_and_assess(file: UploadFile = File(...), age_group: str = Form(default=""),
                             health_tags: str = Form(default="[]"), db: AsyncSession = Depends(get_db)):
    try:
        health_list = json.loads(health_tags) if health_tags else []
    except json.JSONDecodeError:
        health_list = []

    suffix = os.path.splitext(file.filename or "")[1].lower()
    if suffix not in (".docx", ".pdf"):
        raise AppError(ErrorCode.FILE_TYPE_UNSUPPORTED, detail=f"不支持的文件类型: {suffix}")

    content = await file.read()
    if len(content) > settings.MAX_FILE_SIZE_MB * 1024 * 1024:
        raise AppError(ErrorCode.FILE_TOO_LARGE,
                       detail=f"文件大小超出上限 {settings.MAX_FILE_SIZE_MB}MB")

    with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp:
        tmp.write(content); tmp_path = tmp.name
    try:
        parser = DocumentParserTool()
        pr = await parser.execute(file_path=tmp_path)
        if not pr.success:
            raise AppError(ErrorCode.FILE_PARSE_FAILED, detail=pr.error or "文档解析失败")
        raw_text = strip_pii(pr.data["raw_text"])
        itinerary = Itinerary(original_filename=file.filename, raw_text=raw_text,
                               age_group=age_group or None, health_tags=health_list, status="uploaded")
        itinerary = await crud.create(db, itinerary)

        config = _load_orchestrator_config()
        if config.orchestrator == "supervisor":
            pipeline_fn = _run_supervisor_pipeline
        elif config.orchestrator == "langgraph":
            pipeline_fn = _run_langgraph_pipeline
        else:
            pipeline_fn = _run_pipeline
        logger.info("upload_assess_pipeline_start",
                    itinerary_id=str(itinerary.id),
                    orchestrator=config.orchestrator)

        result = await pipeline_fn(
            raw_text=raw_text,
            health_tags=health_list,
            db=db,
            itinerary=itinerary,
            original_filename=file.filename or "",
        )
        return APIResponse(success=True, code="OK", message="评估完成", data=result["data"])
    except AppError:
        raise
    except Exception as e:
        raise AppError(ErrorCode.RISK_ASSESSMENT_FAILED, detail=str(e), cause=e)
    finally:
        if os.path.exists(tmp_path): os.unlink(tmp_path)


@router.get("/risk-analysis/{itinerary_id}")
async def get_assessment(itinerary_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    item = await crud.get_by_id(db, Itinerary, itinerary_id)
    if not item or not item.risk_report:
        raise AppError(ErrorCode.NOT_FOUND,
                       detail=f"Assessment not found for itinerary {itinerary_id}")

    r = item.risk_report
    return APIResponse(success=True, code="OK", data={
        "itinerary_id": str(item.id), "risk_level": r.risk_level,
        "overall_score": r.overall_score, "dimension_scores": r.dimension_scores,
        "triggered_kill_rules": r.triggered_kill_rules or [],
        "stacking_risks": r.stacking_risks or [],
        "fix_suggestions": r.fix_suggestions or [],
        "summary_text": r.summary_text or ""})
