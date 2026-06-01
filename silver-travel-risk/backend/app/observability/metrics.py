"""业务指标 — Prometheus Histogram/Counter/Gauge.

暴露路径: /metrics (由 main.py 注册)

指标清单:
  HTTP (auto):
    - http_server_duration_seconds (histogram)
    - http_server_request_size_bytes (histogram)
    - http_server_requests_total (counter)

  Agent:
    - agent_executions_total (counter, labels: orchestrator, outcome)
    - agent_duration_seconds (histogram, labels: orchestrator)
    - agent_errors_total (counter, labels: step, error_code)

  规则引擎:
    - kill_rule_triggers_total (counter, labels: rule_id)
    - risk_level_distribution (counter, labels: risk_level)

  LLM:
    - llm_calls_total (counter, labels: model, provider)
    - llm_tokens_total (counter, labels: type[input/output])
    - llm_duration_seconds (histogram, labels: model)

  MCP Tools:
    - mcp_tool_calls_total (counter, labels: tool_name, status)
    - mcp_tool_duration_seconds (histogram, labels: tool_name)
    - mcp_tool_errors_total (counter, labels: tool_name, error_code)

  RAG:
    - rag_searches_total (counter)
    - rag_duration_seconds (histogram)

  Assessment:
    - assessment_duration_seconds (histogram)
"""

from __future__ import annotations

import time
from contextlib import contextmanager
from typing import Any

from app.observability.otel import get_meter

meter = get_meter("silver-travel-risk")

# ── Agent ─────────────────────────────────────────────────

AGENT_EXECUTIONS = meter.create_counter(
    "agent_executions_total",
    description="Agent 评估总次数",
    unit="1",
)

AGENT_DURATION = meter.create_histogram(
    "agent_duration_seconds",
    description="Agent 全链路耗时",
    unit="s",
)

AGENT_ERRORS = meter.create_counter(
    "agent_errors_total",
    description="Agent 步骤级错误数",
    unit="1",
)

KILL_RULE_TRIGGERS = meter.create_counter(
    "kill_rule_triggers_total",
    description="Kill Rule 触发次数",
    unit="1",
)

RISK_LEVEL_DISTRIBUTION = meter.create_counter(
    "risk_level_distribution_total",
    description="风险等级分布",
    unit="1",
)

ASSESSMENT_DURATION = meter.create_histogram(
    "assessment_duration_seconds",
    description="风险评估阶段耗时",
    unit="s",
)

# ── LLM ───────────────────────────────────────────────────

LLM_CALLS = meter.create_counter(
    "llm_calls_total",
    description="LLM API 调用次数",
    unit="1",
)

LLM_TOKENS = meter.create_counter(
    "llm_tokens_total",
    description="LLM Token 消耗 (input + output)",
    unit="1",
)

LLM_DURATION = meter.create_histogram(
    "llm_duration_seconds",
    description="LLM 调用延迟",
    unit="s",
)

# ── MCP Tools ────────────────────────────────────────────

MCP_TOOL_CALLS = meter.create_counter(
    "mcp_tool_calls_total",
    description="MCP 工具调用次数",
    unit="1",
)

MCP_TOOL_DURATION = meter.create_histogram(
    "mcp_tool_duration_seconds",
    description="MCP 工具调用延迟",
    unit="s",
)

MCP_TOOL_ERRORS = meter.create_counter(
    "mcp_tool_errors_total",
    description="MCP 工具调用错误数",
    unit="1",
)

# ── DashScope 用量 (Phase C 灰度) ─────────────────────

DASHSCOPE_COST_CNY = meter.create_counter(
    "dashscope_cost_total_cny",
    description="DashScope API 累计消费 (CNY)",
    unit="CNY",
)

DASHSCOPE_BUDGET_REMAINING = meter.create_gauge(
    "dashscope_monthly_budget_remaining_cny",
    description="DashScope 月度预算剩余 (CNY)",
    unit="CNY",
)

# ── RAG ───────────────────────────────────────────────────

RAG_SEARCHES = meter.create_counter(
    "rag_searches_total",
    description="RAG 检索次数",
    unit="1",
)

RAG_DURATION = meter.create_histogram(
    "rag_duration_seconds",
    description="RAG 检索延迟",
    unit="s",
)


# ── 便捷记录函数 ──────────────────────────────────────────


def record_agent_execution(
    orchestrator: str = "langgraph",
    outcome: str = "success",
    duration_s: float = 0.0,
    node_count: int = 0,
) -> None:
    AGENT_EXECUTIONS.add(1, {"orchestrator": orchestrator, "outcome": outcome})
    AGENT_DURATION.record(duration_s, {"orchestrator": orchestrator, "nodes": str(node_count)})


def record_agent_error(step: str, error_code: str = "UNKNOWN") -> None:
    AGENT_ERRORS.add(1, {"step": step, "error_code": error_code})


def record_kill_rule(rule_id: str) -> None:
    KILL_RULE_TRIGGERS.add(1, {"rule_id": rule_id})


def record_risk_level(risk_level: str) -> None:
    RISK_LEVEL_DISTRIBUTION.add(1, {"risk_level": risk_level})


def record_llm_call(
    model: str = "qwen-max",
    provider: str = "dashscope",
    input_tokens: int = 0,
    output_tokens: int = 0,
    duration_s: float = 0.0,
) -> None:
    LLM_CALLS.add(1, {"model": model, "provider": provider})
    if input_tokens:
        LLM_TOKENS.add(input_tokens, {"type": "input", "model": model})
    if output_tokens:
        LLM_TOKENS.add(output_tokens, {"type": "output", "model": model})
    LLM_DURATION.record(duration_s, {"model": model})


def record_mcp_tool_call(
    tool_name: str,
    status: str = "success",
    duration_s: float = 0.0,
    error_code: str = "",
) -> None:
    MCP_TOOL_CALLS.add(1, {"tool_name": tool_name, "status": status})
    MCP_TOOL_DURATION.record(duration_s, {"tool_name": tool_name})
    if status == "error" and error_code:
        MCP_TOOL_ERRORS.add(1, {"tool_name": tool_name, "error_code": error_code})


def record_rag_search(duration_s: float = 0.0, result_count: int = 0) -> None:
    RAG_SEARCHES.add(1, {"result_count": str(result_count)})
    RAG_DURATION.record(duration_s, {})


def record_risk_assessment(duration_s: float = 0.0, risk_level: str = "未知") -> None:
    ASSESSMENT_DURATION.record(duration_s, {"risk_level": risk_level})
    RISK_LEVEL_DISTRIBUTION.add(1, {"risk_level": risk_level})


# ── 上下文管理器 ──────────────────────────────────────────


@contextmanager
def traced_block(name: str, **attrs: Any):
    """轻量级计时块 — 记录 duration_seconds 到 meter."""
    start = time.perf_counter()
    try:
        yield
    finally:
        elapsed = time.perf_counter() - start
        meter.create_histogram(
            f"{name}_duration_seconds",
            description=f"{name} 耗时",
            unit="s",
        ).record(elapsed, attrs if attrs else {})
