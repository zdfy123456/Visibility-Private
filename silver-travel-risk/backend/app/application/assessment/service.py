"""Assessment pipeline use cases."""

import time
import uuid

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.agent.langgraph_orchestrator import LangGraphOrchestrator, build_initial_state
from app.agent.safety import strip_pii
from app.agent.supervisor_agent import (
    AgentRole,
    DecisionPolicy,
    SupervisorAgent,
    build_supervisor_initial_state,
)
from app.application.assessment.events import emit_agent_trace, emit_event
from app.application.assessment.structured_enrichment import enrich_structured_data
from app.composition.tool_registry import (
    build_tool_registry,
    load_orchestrator_config,
)
from app.core.logging import get_logger
from app.core.ownership import current_agency_uuid, current_user_uuid
from app.events.schemas import (
    AgentErrorPayload,
    AgentStepPayload,
    AssessmentCompletedPayload,
    EventType,
    KillRuleTriggeredPayload,
    ReportReadyPayload,
)
from app.models.itinerary import Itinerary
from app.models.report import RiskReport

logger = get_logger(__name__)


def select_assessment_pipeline():
    """Return the configured assessment pipeline function and config."""
    config = load_orchestrator_config()
    if config.orchestrator == "supervisor":
        return config, run_supervisor_pipeline
    if config.orchestrator == "langgraph":
        return config, run_langgraph_pipeline
    return config, run_pipeline


async def run_pipeline(
    raw_text: str,
    health_tags: list,
    db: AsyncSession,
    itinerary: Itinerary | None = None,
    original_filename: str = "",
    enable_enhanced_analysis: bool = False,
    user: dict | None = None,
) -> dict:
    t_start = time.time()
    trace_id = str(uuid.uuid4())[:8]
    it_id = str(itinerary.id) if itinerary else ""
    registry = build_tool_registry()

    await emit_agent_trace("extract", "running", trace_id, it_id, 10.0, 0)
    await emit_event(
        EventType.AGENT_STEP,
        AgentStepPayload(step="extractor", status="started").model_dump(),
        trace_id,
        it_id,
    )

    llm = registry.get("llm_extractor")
    if llm is None:
        raise RuntimeError("llm_extractor 未注册")
    lr = await llm.execute(raw_text=raw_text, health_tags=health_tags)
    if not lr.success:
        await emit_event(
            EventType.AGENT_ERROR,
            AgentErrorPayload(step="extractor", error=lr.error or "LLM 提取失败").model_dump(),
            trace_id,
            it_id,
        )
        logger.warning(
            "llm_extraction_failed_degraded",
            error=lr.error,
            retries=lr.metadata.get("retry_count", 0),
        )
        return {
            "success": False,
            "degraded": True,
            "failure_point": "llm_extraction",
            "error": lr.error or "LLM 结构化提取失败",
            "next_step": "请稍后重试或切换编排引擎。若持续失败，请检查 DashScope API 配额。",
            "data": None,
        }

    await emit_event(
        EventType.AGENT_STEP,
        AgentStepPayload(
            step="extractor",
            status="done",
            metadata={"confidence": lr.metadata.get("confidence", 0)},
        ).model_dump(),
        trace_id,
        it_id,
    )
    await emit_agent_trace("assess", "running", trace_id, it_id, 40.0, (time.time() - t_start) * 1000)

    structured = enrich_structured_data(lr.data, raw_text)
    if itinerary:
        itinerary.structured_data = structured
        itinerary.status = "processing"
        await db.commit()

    risk_tool = registry.get("risk_engine")
    if risk_tool is None:
        raise RuntimeError("risk_engine 未注册")
    risk = await risk_tool.execute(
        structured_data=structured,
        age_group=getattr(itinerary, "age_group", None),
        health_tags=health_tags,
    )
    if not risk.success:
        raise RuntimeError(risk.error or "风险评估失败")
    risk_dict = risk.data if isinstance(risk.data, dict) else {}

    for kr in risk_dict.get("triggered_kill_rules", []):
        await emit_event(
            EventType.KILL_RULE_TRIGGERED,
            KillRuleTriggeredPayload(
                itinerary_id=it_id,
                rule_id=kr.get("id", kr.get("rule_id", "")),
                rule_name=kr.get("name", kr.get("rule_name", "")),
                severity=kr.get("severity", "critical"),
                reason=kr.get("reason", ""),
                dimension=kr.get("dimension", ""),
            ).model_dump(),
            trace_id,
            it_id,
        )

    await emit_agent_trace("report", "running", trace_id, it_id, 70.0, (time.time() - t_start) * 1000)

    report_tool = registry.get("report_generator")
    if report_tool is None:
        raise RuntimeError("report_generator 未注册")
    rr = await report_tool.execute(
        risk_result=risk_dict,
        structured_data=structured,
        itinerary_id=str(itinerary.id) if itinerary else "",
    )
    report_json = rr.data["report_json"]
    report = RiskReport(
        itinerary_id=itinerary.id if itinerary else None,
        user_id=itinerary.user_id if itinerary else current_user_uuid(user or {}),
        agency_id=itinerary.agency_id if itinerary else current_agency_uuid(user or {}),
        risk_level=report_json["risk_level"],
        overall_score=report_json["overall_score"],
        dimension_scores=report_json["dimension_scores"],
        triggered_kill_rules=report_json.get("triggered_kill_rules", []),
        stacking_risks=report_json.get("stacking_risks", []),
        fix_suggestions=report_json.get("fix_suggestions", []),
        summary_text=report_json.get("summary_text", ""),
    )
    db.add(report)
    if itinerary:
        itinerary.status = "completed"
    await db.commit()

    elapsed_ms = (time.time() - t_start) * 1000

    await emit_event(
        EventType.ASSESSMENT_COMPLETED,
        AssessmentCompletedPayload(
            itinerary_id=it_id,
            risk_level=report_json["risk_level"],
            overall_score=report_json["overall_score"],
            dimension_scores=report_json["dimension_scores"],
            triggered_kill_rules=report_json.get("triggered_kill_rules", []),
            pipeline_duration_ms=elapsed_ms,
            orchestrator="legacy",
        ).model_dump(),
        trace_id,
        it_id,
    )

    await emit_event(
        EventType.REPORT_READY,
        ReportReadyPayload(
            itinerary_id=it_id,
            report_id=str(report.id) if report.id else "",
            risk_level=report_json["risk_level"],
            overall_score=report_json["overall_score"],
            summary_text=report_json.get("summary_text", ""),
        ).model_dump(),
        trace_id,
        it_id,
    )

    await emit_agent_trace("done", "done", trace_id, it_id, 100.0, elapsed_ms)

    return {
        "success": True,
        "data": {
            "itinerary_id": str(itinerary.id) if itinerary else "",
            "risk_level": report_json["risk_level"],
            "overall_score": report_json["overall_score"],
            "dimension_scores": report_json["dimension_scores"],
            "triggered_kill_rules": report_json.get("triggered_kill_rules", []),
            "stacking_risks": report_json.get("stacking_risks", []),
            "fix_suggestions": report_json.get("fix_suggestions", []),
            "summary_text": report_json.get("summary_text", ""),
            "trace_id": trace_id,
        },
    }


async def run_langgraph_pipeline(
    raw_text: str,
    health_tags: list,
    db: AsyncSession,
    itinerary: Itinerary | None = None,
    original_filename: str = "",
    enable_enhanced_analysis: bool = False,
    user: dict | None = None,
) -> dict:
    """Run the LangGraph assessment pipeline."""
    t_start = time.time()
    config = load_orchestrator_config()
    registry = build_tool_registry()

    orchestrator = LangGraphOrchestrator(tool_registry=registry, config=config)
    initial_state = build_initial_state(
        file_path="",
        original_filename=original_filename or getattr(itinerary, "original_filename", ""),
        age_group=getattr(itinerary, "age_group", "") or "",
        health_tags=health_tags,
        itinerary_id=str(itinerary.id) if itinerary else "",
        enable_enhanced_analysis=enable_enhanced_analysis,
        max_retries=config.max_retries,
        orchestrator="langgraph",
        rag_enabled=config.rag_enabled,
    )
    initial_state["raw_text"] = strip_pii(raw_text)
    initial_state["current_step"] = "extract"
    if user:
        initial_state["user_id"] = current_user_uuid(user)
        initial_state["agency_id"] = current_agency_uuid(user)

    trace_id = initial_state.get("trace_id", "")
    it_id = str(itinerary.id) if itinerary else ""

    await emit_agent_trace("extract", "running", trace_id, it_id, 5.0, 0)
    await emit_event(
        EventType.AGENT_STEP,
        AgentStepPayload(step="pipeline", status="started").model_dump(),
        trace_id,
        it_id,
    )

    graph = orchestrator.compile()
    final_state = await graph.ainvoke(initial_state)
    elapsed_ms = (time.time() - t_start) * 1000

    events_list: list = final_state.get("events", [])
    errors_list: list = final_state.get("errors", [])
    for evt in events_list:
        step = evt.get("agent", evt.get("step", "unknown"))
        status = evt.get("status", "done")
        await emit_event(
            EventType.AGENT_STEP,
            AgentStepPayload(
                step=step,
                status=status,
                retry_count=evt.get("retry", 0),
            ).model_dump(),
            trace_id,
            it_id,
        )

    for err in errors_list:
        await emit_event(
            EventType.AGENT_ERROR,
            AgentErrorPayload(
                step=err.get("step", "unknown"),
                error=err.get("error", ""),
            ).model_dump(),
            trace_id,
            it_id,
        )

    risk_result = final_state.get("risk_result", {})
    for kr in risk_result.get("triggered_kill_rules", []):
        await emit_event(
            EventType.KILL_RULE_TRIGGERED,
            KillRuleTriggeredPayload(
                itinerary_id=it_id,
                rule_id=kr.get("id", kr.get("rule_id", "")),
                rule_name=kr.get("name", kr.get("rule_name", "")),
                severity=kr.get("severity", "critical"),
                reason=kr.get("reason", ""),
                dimension=kr.get("dimension", ""),
            ).model_dump(),
            trace_id,
            it_id,
        )

    if final_state.get("errors") and not final_state.get("report_json"):
        logger.warning("langgraph_fallback_to_legacy", errors=final_state.get("errors"))
        await emit_event(
            EventType.AGENT_ERROR,
            AgentErrorPayload(
                step="pipeline",
                error="回退到 legacy 流水线",
                will_fallback=True,
            ).model_dump(),
            trace_id,
            it_id,
        )
        result = await run_pipeline(
            raw_text=raw_text,
            health_tags=health_tags,
            db=db,
            itinerary=itinerary,
            user=user,
        )
        await emit_agent_trace("done", "done", trace_id, it_id, 100.0, elapsed_ms)
        return result

    report_json = final_state.get("report_json", {})
    if not report_json:
        await emit_event(
            EventType.AGENT_ERROR,
            AgentErrorPayload(
                step="pipeline",
                error="无报告数据, 回退",
                will_fallback=True,
            ).model_dump(),
            trace_id,
            it_id,
        )
        result = await run_pipeline(
            raw_text=raw_text,
            health_tags=health_tags,
            db=db,
            itinerary=itinerary,
            user=user,
        )
        await emit_agent_trace("done", "done", trace_id, it_id, 100.0, elapsed_ms)
        return result

    if itinerary:
        itinerary.structured_data = final_state.get("structured_data", {})
        itinerary.status = "completed"
        existing_report_id = await db.scalar(
            select(RiskReport.id).where(RiskReport.itinerary_id == itinerary.id)
        )
        if not existing_report_id:
            report = RiskReport(
                itinerary_id=itinerary.id,
                user_id=itinerary.user_id,
                agency_id=itinerary.agency_id,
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

    await emit_event(
        EventType.ASSESSMENT_COMPLETED,
        AssessmentCompletedPayload(
            itinerary_id=it_id,
            risk_level=report_json.get("risk_level", "未知"),
            overall_score=report_json.get("overall_score", 0),
            dimension_scores=report_json.get("dimension_scores", {}),
            triggered_kill_rules=report_json.get("triggered_kill_rules", []),
            pipeline_duration_ms=elapsed_ms,
            orchestrator="langgraph",
        ).model_dump(),
        trace_id,
        it_id,
    )

    await emit_event(
        EventType.REPORT_READY,
        ReportReadyPayload(
            itinerary_id=it_id,
            report_id=str(getattr(itinerary, "id", "")),
            risk_level=report_json.get("risk_level", "未知"),
            overall_score=report_json.get("overall_score", 0),
            summary_text=report_json.get("summary_text", ""),
        ).model_dump(),
        trace_id,
        it_id,
    )

    await emit_agent_trace(
        "done",
        "done",
        trace_id,
        it_id,
        100.0,
        elapsed_ms,
        events=events_list,
        errors=errors_list,
    )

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


async def run_supervisor_pipeline(
    raw_text: str,
    health_tags: list,
    db: AsyncSession,
    itinerary: Itinerary | None = None,
    original_filename: str = "",
    enable_enhanced_analysis: bool = False,
    user: dict | None = None,
) -> dict:
    """Run the Supervisor ReAct assessment pipeline."""
    t_start = time.time()
    config = load_orchestrator_config()
    registry = build_tool_registry()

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
        db_session_factory=None,
    )

    initial_state = build_supervisor_initial_state(
        file_path="",
        original_filename=original_filename or "",
        age_group=getattr(itinerary, "age_group", "") or "",
        health_tags=health_tags,
        itinerary_id=str(itinerary.id) if itinerary else "",
        enable_enhanced_analysis=enable_enhanced_analysis,
        max_retries=config.max_retries,
        rag_enabled=config.rag_enabled,
    )
    initial_state["raw_text"] = strip_pii(raw_text)
    initial_state["current_step"] = AgentRole.EXTRACTOR.value
    initial_state["client_ip"] = "pipeline"
    if user:
        initial_state["user_id"] = current_user_uuid(user)
        initial_state["agency_id"] = current_agency_uuid(user)

    trace_id = initial_state.get("trace_id", "")
    it_id = str(itinerary.id) if itinerary else ""

    await emit_agent_trace("extract", "running", trace_id, it_id, 5.0, 0)
    final_state = await supervisor.run(initial_state)
    elapsed_ms = (time.time() - t_start) * 1000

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

    if itinerary:
        itinerary.structured_data = final_state.get("structured_data", {})
        itinerary.status = "completed"
        existing_report_id = await db.scalar(
            select(RiskReport.id).where(RiskReport.itinerary_id == itinerary.id)
        )
        if not existing_report_id:
            report = RiskReport(
                itinerary_id=itinerary.id,
                user_id=itinerary.user_id,
                agency_id=itinerary.agency_id,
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

    await emit_event(
        EventType.ASSESSMENT_COMPLETED,
        AssessmentCompletedPayload(
            itinerary_id=it_id,
            risk_level=report_json.get("risk_level", "未知"),
            overall_score=report_json.get("overall_score", 0),
            dimension_scores=report_json.get("dimension_scores", {}),
            triggered_kill_rules=report_json.get("triggered_kill_rules", []),
            pipeline_duration_ms=elapsed_ms,
            orchestrator="supervisor",
        ).model_dump(),
        trace_id,
        it_id,
    )

    await emit_agent_trace(
        "done",
        "done",
        trace_id,
        it_id,
        100.0,
        elapsed_ms,
        events=final_state.get("events", []),
        errors=final_state.get("errors", []),
    )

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
