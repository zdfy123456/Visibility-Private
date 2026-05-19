"""AgentState — LangGraph StateGraph 共享状态定义.

所有节点通过此 TypedDict 共享数据，LangGraph 自动合并各节点返回的
部分更新 (partial updates).
"""

import operator
from typing import Annotated, Any, TypedDict


def _append_list(left: list, right: list) -> list:
    """Reducer: 合并两个列表 (不是 LangChain Message, 无需特殊处理)."""
    return (left or []) + (right or [])


class AgentState(TypedDict, total=False):
    """LangGraph 工作流全局状态.

    每个节点返回 dict[str, Any] 会被 LangGraph 自动合并到 State 中.
    Annotated[list, _append_list] 字段以追加方式合并 (custom reducer,
    不依赖 langgraph.graph.message.add_messages).
    """

    # ---- 输入 ----
    file_path: str
    original_filename: str
    age_group: str
    health_tags: list[str]
    itinerary_id: str
    enable_enhanced_analysis: bool

    # ---- 工作流控制 ----
    current_step: str           # validate | parse | extract | assess | rag_enhance | report
    retry_count: int            # 当前步骤重试次数
    max_retries: int            # 最大重试次数 (来自 agent_config.yaml)
    orchestrator: str           # "langgraph" | "legacy"

    # ---- 中间数据 ----
    raw_text: str               # 文档解析后的纯文本
    structured_data: dict       # LLM 提取的结构化行程数据
    extracted_data: dict        # 同 structured_data (别名, 兼容旧代码)
    confidence: float           # LLM 提取置信度 (0.0-1.0)
    extraction_error: str       # LLM 提取的详细错误信息

    # ---- RAG 增强 ----
    rag_context: str            # RAG 检索结果拼接的 LLM 上下文文本
    rag_enabled: bool           # RAG 是否可用 (有 embedding 数据)
    rag_result: dict            # RAGRetrievalResult 的不完整序列化

    # ---- 风险评估 ----
    risk_result: dict           # RiskAssessor.assess() 的输出
    report: dict                # ReportGenerator 的输出

    # ---- 追踪 ----
    events: Annotated[list[dict], _append_list]   # 节点事件流 (reducer: append)
    errors: Annotated[list[dict], _append_list]   # 错误事件流 (reducer: append)
    trace_id: str               # 单次评估的追踪 ID

    # ---- 最终输出 (兼容 TravelAssessResult) ----
    success: bool
    risk_level: str
    overall_score: float
    dimension_scores: dict
    triggered_kill_rules: list[dict]
    stacking_risks: list[dict]
    fix_suggestions: list[dict]
    worst_case_warnings: list[dict]
    unsellable_segments: list[dict]
    summary_text: str
    report_json: dict
    report_html: str
    pipeline_trace: list[dict]
