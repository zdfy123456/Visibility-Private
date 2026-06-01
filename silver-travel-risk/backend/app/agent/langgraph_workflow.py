"""LangGraph 风险评估工作流 — 4 节点 StateGraph 编排.

⚠ DEPRECATED: 此模块已被 LangGraphOrchestrator (langgraph_orchestrator.py) 取代。
   新代码请使用 LangGraphOrchestrator (6 节点 + 条件边 + 事件驱动)。
   保留仅用于 test_langgraph_workflow.py 和向后兼容, 将在 V3 移除.
"""

# ⚠ 已弃用 — 请使用 LangGraphOrchestrator
# 原功能: 替代 app/api/assess.py 中的内联 _run_pipeline()
#   - 可视化状态流转
#   - 条件边 + early-exit
#   - 结构化日志追踪
#   - 可测试的独立编译单元

from typing import Any, TypedDict

from langgraph.graph import StateGraph, END

from app.core.logging import get_logger

logger = get_logger(__name__)


class TravelAssessState(TypedDict, total=False):
    """LangGraph 工作流共享状态."""

    file_path: str
    original_filename: str
    age_group: str
    health_tags: list[str]
    itinerary_id: str
    enable_enhanced_analysis: bool
    raw_text: str
    structured_data: dict
    risk_result: dict
    report: dict
    error: str
    step: str


def create_assessment_workflow(tool_registry, redis_client=None):
    """创建并编译 LangGraph 风险评估工作流."""

    workflow = StateGraph(TravelAssessState)

    # ---- 节点 ----

    async def parse_document(state: TravelAssessState) -> dict:
        logger.info("langgraph_parse_document_begin", step="parse_document")
        tool = tool_registry.get("document_parser")
        if tool is None:
            return {"error": "document_parser 未注册", "step": "parse_document"}

        from app.agent.safety import strip_pii

        result = await tool.execute(file_path=state.get("file_path", ""))
        if not result.success:
            return {"error": f"文档解析失败: {result.error}", "step": "parse_document"}

        raw_text = strip_pii(result.data.get("raw_text", ""))
        logger.info("langgraph_parse_document_done",
                    text_length=len(raw_text),
                    ocr_used=result.metadata.get("ocr_used", False))
        return {"raw_text": raw_text, "step": "parse_document"}

    async def extract_structured(state: TravelAssessState) -> dict:
        logger.info("langgraph_extract_begin", step="extract_structured")
        tool = tool_registry.get("llm_extractor")
        if tool is None:
            return {"error": "llm_extractor 未注册", "step": "extract_structured"}

        result = await tool.execute(
            raw_text=state.get("raw_text", ""),
            health_tags=state.get("health_tags", []),
        )
        if not result.success:
            return {"error": f"LLM 提取失败: {result.error}", "step": "extract_structured"}

        return {"structured_data": result.data, "step": "extract_structured"}

    async def run_risk_engine(state: TravelAssessState) -> dict:
        logger.info("langgraph_risk_engine_begin", step="run_risk_engine")
        tool = tool_registry.get("risk_engine")
        if tool is None:
            return {"error": "risk_engine 未注册", "step": "run_risk_engine"}

        result = await tool.execute(
            structured_data=state.get("structured_data", {}),
            age_group=state.get("age_group", ""),
            health_tags=state.get("health_tags", []),
            enable_enhanced_analysis=state.get("enable_enhanced_analysis", False),
        )
        if not result.success:
            return {"error": f"风险评估失败: {result.error}", "step": "run_risk_engine"}

        return {"risk_result": result.data, "step": "run_risk_engine"}

    async def generate_report(state: TravelAssessState) -> dict:
        logger.info("langgraph_report_begin", step="generate_report")
        tool = tool_registry.get("report_generator")
        if tool is None:
            return {"error": "report_generator 未注册", "step": "generate_report"}

        result = await tool.execute(
            risk_result=state.get("risk_result", {}),
            structured_data=state.get("structured_data", {}),
            itinerary_id=state.get("itinerary_id", ""),
            original_filename=state.get("original_filename", ""),
        )
        if not result.success:
            return {"error": f"报告生成失败: {result.error}", "step": "generate_report"}

        return {"report": result.data, "step": "generate_report"}

    async def handle_error(state: TravelAssessState) -> dict:
        logger.error("langgraph_pipeline_error",
                     step=state.get("step", "unknown"),
                     error=state.get("error", "unknown"))
        return {"step": "error"}

    # ---- 注册 ----
    workflow.add_node("parse_document", parse_document)
    workflow.add_node("extract_structured", extract_structured)
    workflow.add_node("run_risk_engine", run_risk_engine)
    workflow.add_node("generate_report", generate_report)
    workflow.add_node("handle_error", handle_error)

    # ---- 条件边 ----
    def _next(state: TravelAssessState, on_success: str) -> str:
        return "handle_error" if state.get("error") else on_success

    workflow.set_entry_point("parse_document")
    workflow.add_conditional_edges("parse_document",
                                   lambda s: _next(s, "extract_structured"))
    workflow.add_conditional_edges("extract_structured",
                                   lambda s: _next(s, "run_risk_engine"))
    workflow.add_conditional_edges("run_risk_engine",
                                   lambda s: _next(s, "generate_report"))
    workflow.add_conditional_edges("generate_report",
                                   lambda s: _next(s, END))
    workflow.add_edge("handle_error", END)

    return workflow.compile()
