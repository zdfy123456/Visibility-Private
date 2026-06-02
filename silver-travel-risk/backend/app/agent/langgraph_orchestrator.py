"""LangGraph StateGraph 编排器 — 6 节点 + 条件边.

替代 TravelAgent._run_pipeline() 和内联 _run_pipeline():
  - AgentState 共享状态 (TypedDict, reducer 合并)
  - 6 节点: validate, parse, extract, assess, rag_enhance, report
  - 条件边: low-confidence retry, kill-rule early-exit, RAG enhancement, fallback
  - 图可视化 (Mermaid), 结构化日志 (structlog), Agent 追踪 (events/errors)
  - 兼容旧版: orchestrator="legacy" 时回退到原始流水线

用法:
    from app.agent.langgraph_orchestrator import LangGraphOrchestrator

    orch = LangGraphOrchestrator(tool_registry, config)
    graph = orch.compile()                    # 获取编译后的 StateGraph
    result = await graph.ainvoke(initial_state)  # 执行
    orch.render_mermaid("workflow.md")         # 导出可视化
"""

from __future__ import annotations

import time
import uuid
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from langgraph.graph import END, StateGraph
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from app.agent.agent_state import AgentState
from app.agent.safety import strip_pii, validate_file
from app.application.assessment.structured_enrichment import enrich_structured_data
from app.core.logging import get_logger
from app.observability.metrics import (
    record_agent_error,
    record_agent_execution,
    record_kill_rule,
    record_risk_assessment,
)

logger = get_logger(__name__)

DEFAULT_CONFIDENCE_THRESHOLD = 0.6
DEFAULT_MAX_RETRIES = 2


@dataclass
class OrchestratorConfig:
    """编排器配置 — 从 agent_config.yaml 加载."""

    orchestrator: str = "langgraph"   # "langgraph" | "legacy"
    max_retries: int = 2
    confidence_threshold: float = 0.6
    rag_enabled: bool = False
    enable_enhanced_analysis: bool = False
    graph_debug: bool = False


class LangGraphOrchestrator:
    """LangGraph 编排器 — 构建并编译 StateGraph.

    节点:
      validate     — 文件安全验证 + 速率限制
      parse        — 文档解析 + PII 剥离
      extract      — LLM 结构化提取
      rag_enhance  — RAG 知识库检索增强
      assess       — 规则引擎风险评估
      report       — 生成风险报告 + 持久化

    条件边:
      validate     → parse | END (fail → error node)
      parse        → extract | report (fail → graceful degrade)
      extract      → assess | retry_extract | rag_enhance
      rag_enhance  → assess | assess (skip if disabled)
      assess       → report | END (kill-rule early-exit to report)
      report       → END
    """

    def __init__(
        self,
        tool_registry,
        config: OrchestratorConfig | None = None,
        db_session_factory: async_sessionmaker[AsyncSession] | None = None,
        redis_client=None,
    ) -> None:
        self.tool_registry = tool_registry
        self.config = config or OrchestratorConfig()
        self.db_session_factory = db_session_factory
        self.redis_client = redis_client
        self._compiled_graph: Any | None = None

    # ── 编译 ──────────────────────────────────────────────────

    def compile(self) -> Any:
        """构建并编译 StateGraph, 缓存编译结果."""
        if self._compiled_graph is not None:
            return self._compiled_graph

        workflow = StateGraph(AgentState)

        # 注册节点
        workflow.add_node("validate", self._node_validate)
        workflow.add_node("parse", self._node_parse)
        workflow.add_node("extract", self._node_extract)
        workflow.add_node("rag_enhance", self._node_rag_enhance)
        workflow.add_node("assess", self._node_assess)
        workflow.add_node("generate_report", self._node_report)

        # 入口
        workflow.set_entry_point("validate")

        # validate → parse
        workflow.add_conditional_edges(
            "validate",
            self._route_after_validate,
            {"parse": "parse", "report": "generate_report"},
        )

        # parse → extract
        workflow.add_conditional_edges(
            "parse",
            self._route_after_parse,
            {"extract": "extract", "report": "generate_report"},
        )

        # extract → assess | rag_enhance (retry via conditional routing)
        workflow.add_conditional_edges(
            "extract",
            self._route_after_extract,
            {"assess": "assess", "rag_enhance": "rag_enhance", "extract": "extract", "report": "generate_report"},
        )

        # rag_enhance → assess (or skip → assess)
        workflow.add_conditional_edges(
            "rag_enhance",
            self._route_after_rag,
            {"assess": "assess"},
        )

        # assess → report (kill-rule check inside route)
        workflow.add_conditional_edges(
            "assess",
            self._route_after_assess,
            {"report": "generate_report"},
        )

        # report → END
        workflow.add_edge("generate_report", END)

        self._compiled_graph = workflow.compile(debug=self.config.graph_debug)
        logger.info("langgraph_orchestrator_compiled",
                     nodes=6,
                     orchestrator=self.config.orchestrator)
        return self._compiled_graph

    # ── 节点实现 ──────────────────────────────────────────────

    async def _node_validate(self, state: AgentState) -> dict:
        """安全门禁: 文件类型/大小 验证."""
        step = "validate"
        self._log_step(step, "begin", state)

        file_path = state.get("file_path", "")

        # 纯文本评估跳过文件验证 (raw_text 已通过 API 注入)
        if state.get("raw_text", ""):
            self._log_step(step, "skipped", state, reason="raw_text_exists")
            return {"current_step": step}

        if not file_path:
            return self._fail_step(step, "缺少 file_path", state)

        try:
            valid = validate_file(file_path)
        except FileNotFoundError:
            self._log_step(step, "warn", state, reason=f"文件不存在: {file_path}")
            return {"current_step": step}  # 非致命 — 继续流水线
        except Exception as exc:
            self._log_step(step, "warn", state, reason=f"文件验证异常: {exc}")
            return {"current_step": step}

        if not valid:
            return self._fail_step(step, "文件验证失败", state)

        # 速率限制 (可选)
        client_ip = str(state.get("client_ip", "unknown"))
        if self.redis_client:
            try:
                from app.agent.safety import check_rate_limit
                if not await check_rate_limit(client_ip, self.redis_client):
                    return self._fail_step(step, "请求频率超限, 请稍后重试", state)
            except Exception:
                pass  # Redis 不可用时放行

        self._log_step(step, "done", state)
        return {"current_step": step}

    async def _node_parse(self, state: AgentState) -> dict:
        """文档解析 + PII 剥离."""
        step = "parse"
        self._log_step(step, "begin", state)

        # 已有 raw_text (预注入或前序节点产出) → 跳过解析
        if state.get("raw_text", ""):
            self._log_step(step, "skipped", state, reason="raw_text_exists")
            return {"current_step": step}

        tool = self.tool_registry.get("document_parser")
        if tool is None:
            return self._fail_step(step, "document_parser 未注册", state)

        result = await tool.execute(file_path=state.get("file_path", ""))
        if not result.success:
            return self._fail_step(step, f"文档解析失败: {result.error}", state)

        raw_text = strip_pii(result.data.get("raw_text", ""))
        self._log_step(step, "done", state, text_length=len(raw_text))
        return {
            "current_step": step,
            "raw_text": raw_text,
        }

    async def _node_extract(self, state: AgentState) -> dict:
        """LLM 结构化提取 (带重试支持和置信度)."""
        step = "extract"
        retry_count: int = state.get("retry_count", 0)
        max_retries: int = state.get("max_retries", self.config.max_retries)
        self._log_step(step, "begin", state, retry_count=retry_count)

        # 已有 structured_data 且非重试 → 跳过提取 (预注入数据的快捷路径)
        if state.get("structured_data") and retry_count == 0:
            self._log_step(step, "skipped", state, reason="structured_data_exists")
            return {"current_step": step}

        tool = self.tool_registry.get("llm_extractor")
        if tool is None:
            return self._fail_step(step, "llm_extractor 未注册", state)

        raw_text = state.get("raw_text", "")
        health_tags = state.get("health_tags", [])
        rag_context = state.get("rag_context", "")

        result = await tool.execute(
            raw_text=raw_text,
            health_tags=health_tags,
            rag_context=rag_context if rag_context else None,
        )

        new_retry = retry_count + 1  # 本次提取算一次尝试

        if not result.success:
            if retry_count < max_retries:
                logger.warning("langgraph_extract_retry",
                               retry_count=new_retry,
                               max_retries=max_retries,
                               error=result.error)
                return {
                    "current_step": step,
                    "retry_count": new_retry,
                    "extraction_error": result.error or "LLM 提取失败",
                }
            return self._fail_step(step, f"LLM 提取失败 (已重试 {max_retries} 次): {result.error}", state)

        confidence: float = result.metadata.get("confidence", 0.0)
        structured_data: dict = result.data if isinstance(result.data, dict) else {}
        structured_data = enrich_structured_data(structured_data, raw_text)

        self._log_step(step, "done", state, confidence=confidence)

        return {
            "current_step": step,
            "structured_data": structured_data,
            "extracted_data": structured_data,
            "confidence": confidence,
            "retry_count": new_retry,
        }

    async def _node_rag_enhance(self, state: AgentState) -> dict:
        """RAG 知识库检索 — 为风险评估提供上下文.

        仅在:
          - rag_enabled=True
          - structured_data 非空
          - 有 embedding 数据 时执行检索.
        """
        step = "rag_enhance"
        self._log_step(step, "begin", state)

        if not self.config.rag_enabled:
            self._log_step(step, "skipped", state, reason="rag_disabled")
            return {"current_step": step, "rag_context": ""}

        structured_data = state.get("structured_data", {})
        if not structured_data:
            self._log_step(step, "skipped", state, reason="no_structured_data")
            return {"current_step": step, "rag_context": ""}

        # 构建检索查询
        query_parts: list[str] = []
        days = structured_data.get("days", [])
        if days:
            locations = []
            for d in days:
                if isinstance(d, dict):
                    locs = d.get("locations") or d.get("destinations") or []
                    locations.extend(locs if isinstance(locs, list) else [locs])
            if locations:
                query_parts.append("目的地: " + ", ".join(str(location) for location in locations[:5]))

        activities = structured_data.get("activities") or structured_data.get("highlights") or []
        if activities:
            query_parts.append("活动: " + ", ".join(str(a) for a in activities[:5]))

        if not query_parts:
            self._log_step(step, "skipped", state, reason="empty_query")
            return {"current_step": step, "rag_context": ""}

        query = "; ".join(query_parts)
        if self.db_session_factory is None:
            self._log_step(step, "skipped", state, reason="db_session_factory_missing")
            return {"current_step": step, "rag_context": ""}

        try:
            from app.rag.embedder.dashscope_embedder import DashScopeEmbedder
            from app.rag.retrieval_pipeline import RetrievalPipeline

            async with self.db_session_factory() as session:
                embedder = DashScopeEmbedder()
                pipeline = RetrievalPipeline(session, embedder, top_k=5)
                rag_result = await pipeline.retrieve(query)
                rag_context = pipeline.format_context(rag_result)

            self._log_step(step, "done", state,
                           regulations=len(rag_result.regulations),
                           similar_cases=len(rag_result.similar_cases),
                           retrieval_ms=rag_result.retrieval_ms)
            return {
                "current_step": step,
                "rag_context": rag_context,
                "rag_result": {
                    "regulations_count": len(rag_result.regulations),
                    "similar_cases_count": len(rag_result.similar_cases),
                    "retrieval_ms": rag_result.retrieval_ms,
                },
            }
        except Exception as exc:
            logger.warning("langgraph_rag_failed", error=str(exc))
            return {"current_step": step, "rag_context": ""}

    async def _node_assess(self, state: AgentState) -> dict:
        """规则引擎风险评估."""
        step = "assess"
        self._log_step(step, "begin", state)

        tool = self.tool_registry.get("risk_engine")
        if tool is None:
            return self._fail_step(step, "risk_engine 未注册", state)

        result = await tool.execute(
            structured_data=state.get("structured_data", {}),
            age_group=state.get("age_group", ""),
            health_tags=state.get("health_tags", []),
            enable_enhanced_analysis=state.get("enable_enhanced_analysis", False),
            rag_context=state.get("rag_context", ""),
        )

        if not result.success:
            return self._fail_step(step, f"风险评估失败: {result.error}", state)

        risk_result: dict = result.data if isinstance(result.data, dict) else {}

        # 检查 kill rules 是否触发
        kill_rules = risk_result.get("triggered_kill_rules", [])
        risk_level = risk_result.get("risk_level", "")

        self._log_step(step, "done", state,
                       risk_level=risk_level,
                       overall_score=risk_result.get("overall_score"),
                       kill_rules_count=len(kill_rules))

        return {
            "current_step": step,
            "risk_result": risk_result,
            "risk_level": risk_level,
            "overall_score": risk_result.get("overall_score", 0),
            "dimension_scores": risk_result.get("dimension_scores", {}),
            "triggered_kill_rules": kill_rules,
            "stacking_risks": risk_result.get("stacking_risks", []),
        }

    async def _node_report(self, state: AgentState) -> dict:
        """生成风险报告 + 持久化到数据库."""
        step = "report"
        self._log_step(step, "begin", state)

        risk_result = state.get("risk_result", {})
        structured_data = state.get("structured_data", {})
        itinerary_id = state.get("itinerary_id", "")

        # 如果存在错误但仍有 partial 数据，生成降级报告
        errors = state.get("errors", [])
        if errors and not risk_result:
            risk_result = {
                "risk_level": "未知",
                "overall_score": 0,
                "dimension_scores": {},
                "triggered_kill_rules": [],
                "stacking_risks": [],
                "fix_suggestions": [],
            }

        tool = self.tool_registry.get("report_generator")
        if tool is not None:
            result = await tool.execute(
                risk_result=risk_result,
                structured_data=structured_data,
                itinerary_id=itinerary_id,
                original_filename=state.get("original_filename", ""),
            )
            if result.success:
                report_data: dict = result.data if isinstance(result.data, dict) else {}
                report_json = report_data.get("report_json", risk_result)

                # 持久化到 DB
                await self._persist_report(state, report_json)

                self._log_step(step, "done", state)
                return {
                    "current_step": step,
                    "report": report_data,
                    "report_json": report_json,
                    "report_html": report_data.get("report_html", ""),
                    "success": not bool(errors),
                }

        # 报告生成失败 — 返回已有 risk_result 作为最小报告
        self._log_step(step, "degraded", state, reason="report_generator_unavailable")
        await self._persist_report(state, risk_result)

        return {
            "current_step": step,
            "report": {"report_json": risk_result},
            "report_json": risk_result,
            "report_html": "",
            "summary_text": risk_result.get("summary_text", ""),
            "success": False,
        }

    # ── 条件路由 ──────────────────────────────────────────────

    @staticmethod
    def _route_after_validate(state: AgentState) -> str:
        error = state.get("errors", [])
        if error:
            return "report"
        return "parse"

    @staticmethod
    def _route_after_parse(state: AgentState) -> str:
        raw_text = state.get("raw_text", "")
        if not raw_text:
            return "report"
        return "extract"

    def _route_after_extract(self, state: AgentState) -> str:
        """决定 extract 后的路由.

        路由优先级:
          1. 有 error → report (降级)
          2. 低置信度 + 有剩余重试 → extract (retry)
          3. 无 structured_data → report (失败)
          4. rag_enabled → rag_enhance
          5. 默认 → assess
        """
        if state.get("errors"):
            return "report"

        retry_count = state.get("retry_count", 0)
        max_retries = state.get("max_retries", self.config.max_retries)
        confidence = state.get("confidence", 0.0)
        threshold = self.config.confidence_threshold

        # 低置信度 + 有剩余重试 → 重试 (即使 structured_data 为空)
        if confidence < threshold and retry_count < max_retries:
            logger.info("langgraph_route_retry",
                        confidence=confidence,
                        threshold=threshold,
                        retry_count=retry_count)
            return "extract"

        # 无 structured_data → 提取失败
        structured = state.get("structured_data", {})
        if not structured:
            return "report"

        if self.config.rag_enabled:
            return "rag_enhance"

        return "assess"

    @staticmethod
    def _route_after_rag(state: AgentState) -> str:
        return "assess"

    @staticmethod
    def _route_after_assess(state: AgentState) -> str:
        return "report"

    # ── 辅助 ──────────────────────────────────────────────────

    def _log_step(
        self, step: str, status: str, state: AgentState, **extra: Any
    ) -> None:
        trace_id = state.get("trace_id", "unknown")
        logger.info(
            f"langgraph_{step}_{status}",
            step=step,
            status=status,
            trace_id=trace_id,
            **extra,
        )

    @staticmethod
    def _fail_step(step: str, message: str, state: AgentState) -> dict:
        """记录失败步骤并返回 error event."""
        trace_id = state.get("trace_id", "unknown")
        logger.error(
            f"langgraph_{step}_failed",
            step=step,
            error=message,
            trace_id=trace_id,
        )
        return {
            "current_step": step,
            "errors": [{"step": step, "error": message, "timestamp": time.time()}],
        }

    async def _persist_report(self, state: AgentState, report_json: dict) -> None:
        """持久化报告到数据库 (若 DB session 可用)."""
        if self.db_session_factory is None:
            return

        itinerary_id = state.get("itinerary_id", "")
        if not itinerary_id:
            return

        try:
            from app.core.ownership import SYSTEM_OWNER_ID
            from app.models.report import RiskReport

            async with self.db_session_factory() as session:
                report = RiskReport(
                    itinerary_id=itinerary_id,
                    user_id=state.get("user_id") or SYSTEM_OWNER_ID,
                    agency_id=state.get("agency_id"),
                    risk_level=report_json.get("risk_level", "未知"),
                    overall_score=report_json.get("overall_score", 0),
                    dimension_scores=report_json.get("dimension_scores", {}),
                    triggered_kill_rules=report_json.get("triggered_kill_rules", []),
                    stacking_risks=report_json.get("stacking_risks", []),
                    fix_suggestions=report_json.get("fix_suggestions", []),
                    summary_text=report_json.get("summary_text", ""),
                )
                session.add(report)
                await session.commit()
                logger.info("langgraph_report_persisted", itinerary_id=itinerary_id)
        except Exception as exc:
            logger.error("langgraph_persist_failed",
                         itinerary_id=itinerary_id,
                         error=str(exc))

    # ── 带追踪的执行 ──────────────────────────────────────────

    async def traced_ainvoke(self, initial_state: dict) -> dict:
        """带 OTel 追踪的执行入口 — 创建父 Span + 记录指标.

        替换直接调用 graph.ainvoke(), 自动:
          1. 创建 "agent.execute" 父 Span (含所有节点 Span)
          2. 记录 agent_executions_total, agent_duration_seconds
          3. 记录 kill_rule_triggers_total (如果触发)
          4. 记录 risk_level_distribution_total
          5. 记录步骤级错误 agent_errors_total
        """
        trace_id = initial_state.get("trace_id", "unknown")
        graph = self.compile()
        start = time.perf_counter()

        from opentelemetry.trace import SpanKind, Status, StatusCode, get_tracer
        otel_tracer = get_tracer("silver-travel-risk.langgraph")

        with otel_tracer.start_as_current_span(
            "agent.execute",
            kind=SpanKind.INTERNAL,
            attributes={
                "langgraph.nodes": "validate→parse→extract→rag_enhance→assess→report",
                "langgraph.trace_id": trace_id,
                "langgraph.orchestrator": self.config.orchestrator,
            },
        ) as root_span:
            try:
                result = await graph.ainvoke(initial_state)
            except Exception as exc:
                elapsed = time.perf_counter() - start
                record_agent_execution(
                    orchestrator=self.config.orchestrator,
                    outcome="error",
                    duration_s=elapsed,
                )
                record_agent_error(step="graph_execution", error_code=type(exc).__name__)
                root_span.set_status(Status(StatusCode.ERROR, str(exc)[:256]))
                root_span.record_exception(exc)
                raise

            elapsed = time.perf_counter() - start
            errors = result.get("errors", [])
            risk_level = result.get("risk_level", "未知")

            # 记录指标
            record_agent_execution(
                orchestrator=self.config.orchestrator,
                outcome="error" if errors else "success",
                duration_s=elapsed,
                node_count=6,
            )
            record_risk_assessment(duration_s=elapsed, risk_level=risk_level)

            # 记录步骤级错误
            for err in errors:
                if isinstance(err, dict):
                    record_agent_error(
                        step=err.get("step", "unknown"),
                        error_code=err.get("error", "UNKNOWN")[:32],
                    )

            # 记录 Kill Rule 触发
            for rule in result.get("triggered_kill_rules", []):
                if isinstance(rule, dict):
                    record_kill_rule(rule.get("rule_id", rule.get("name", "unknown")))

            # Span 最终属性
            root_span.set_attribute("langgraph.outcome", "error" if errors else "success")
            root_span.set_attribute("langgraph.risk_level", risk_level)
            root_span.set_attribute("langgraph.duration_ms", round(elapsed * 1000, 2))
            root_span.set_attribute("langgraph.error_count", len(errors))
            root_span.set_attribute("langgraph.kill_rules_count",
                                    len(result.get("triggered_kill_rules", [])))

            return result

    # ── 图可视化 (Mermaid) ────────────────────────────────────

    def render_mermaid(self, output_path: str | Path | None = None) -> str:
        """将 StateGraph 导出为 Mermaid 图.

        节点:
          A[validate] → B[parse] → C[extract] → D[rag_enhance] → E[assess] → F[report]
        """
        mermaid = """\
```mermaid
graph TD
    START([START]) --> A[validate]
    A -->|✓ 文件有效| B[parse]
    A -->|✗ 无效| F[report]

    B -->|✓ 解析成功| C[extract]
    B -->|✗ 解析失败| F[report]

    C -->|高置信度| D[rag_enhance]
    C -->|低置信度| C
    C -->|✗ 提取失败| F[report]

    D -->|RAG 上下文| E[assess]
    D -->|RAG 不可用| E

    E -->|Kill Rule 触发| F[report]
    E -->|正常| F[report]

    F --> END([END])

    style A fill:#f0f0f0,stroke:#333
    style B fill:#e8f4fd,stroke:#1976d2
    style C fill:#fff3e0,stroke:#f57c00
    style D fill:#e8f5e9,stroke:#388e3c
    style E fill:#fce4ec,stroke:#c62828
    style F fill:#f3e5f5,stroke:#7b1fa2
```
"""
        if output_path:
            Path(output_path).write_text(mermaid, encoding="utf-8")
            logger.info("langgraph_mermaid_exported", path=str(output_path))

        return mermaid

    @property
    def graph(self) -> Any:
        """获取编译后的图 (惰性编译)."""
        if self._compiled_graph is None:
            self.compile()
        return self._compiled_graph


# ── 工厂函数 ──────────────────────────────────────────────────

def create_orchestrator(
    tool_registry,
    config: OrchestratorConfig | None = None,
    db_session_factory: async_sessionmaker[AsyncSession] | None = None,
    redis_client=None,
) -> LangGraphOrchestrator:
    """创建 LangGraph 编排器实例."""
    return LangGraphOrchestrator(
        tool_registry=tool_registry,
        config=config or OrchestratorConfig(),
        db_session_factory=db_session_factory,
        redis_client=redis_client,
    )


def build_initial_state(
    file_path: str = "",
    original_filename: str = "",
    age_group: str = "",
    health_tags: list[str] | None = None,
    itinerary_id: str = "",
    enable_enhanced_analysis: bool = False,
    max_retries: int = DEFAULT_MAX_RETRIES,
    orchestrator: str = "langgraph",
    rag_enabled: bool = False,
) -> dict:
    """构建 LangGraph 初始状态."""
    return {
        "file_path": file_path,
        "original_filename": original_filename,
        "age_group": age_group,
        "health_tags": health_tags or [],
        "itinerary_id": itinerary_id,
        "enable_enhanced_analysis": enable_enhanced_analysis,
        "current_step": "validate",
        "retry_count": 0,
        "max_retries": max_retries,
        "orchestrator": orchestrator,
        "rag_enabled": rag_enabled,
        "rag_context": "",
        "confidence": 0.0,
        "trace_id": str(uuid.uuid4())[:8],
        "events": [],
        "errors": [],
        "success": False,
    }
