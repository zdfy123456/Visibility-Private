"""银发行程风险裁判系统 — OpenTelemetry 可观测体系.

四层追踪覆盖:
  1. FastAPI ASGI → 自动检测 (请求延迟/状态码/吞吐)
  2. LangGraph 节点 → 手动 Span (validate→parse→extract→assess→report)
  3. MCP 工具调用 → 手动 Span (工具名/耗时/错误/参数)
  4. Redis/PG → 自动检测 (连接池/查询延迟/命中率)

指标暴露:
  - Prometheus /metrics 端点 (HTTP + 业务指标)
  - OTLP → Jaeger (分布式追踪)
  - 结构化日志 → Loki (通过 docker log driver + Promtail)
"""

from app.observability.otel import init_observability, shutdown_observability
from app.observability.instrumentation import setup_instrumentation
from app.observability.metrics import (
    AGENT_EXECUTIONS,
    AGENT_DURATION,
    AGENT_ERRORS,
    KILL_RULE_TRIGGERS,
    LLM_CALLS,
    LLM_TOKENS,
    LLM_DURATION,
    MCP_TOOL_CALLS,
    MCP_TOOL_DURATION,
    MCP_TOOL_ERRORS,
    RAG_SEARCHES,
    RAG_DURATION,
    RISK_LEVEL_DISTRIBUTION,
    ASSESSMENT_DURATION,
    record_agent_execution,
    record_llm_call,
    record_mcp_tool_call,
    record_rag_search,
    record_risk_assessment,
)
from app.observability.langgraph_tracer import LangGraphTracer, trace_node
from app.observability.mcp_tracer import MCPTracer, mcp_tracer

__all__ = [
    "init_observability",
    "shutdown_observability",
    "setup_instrumentation",
    # Metrics constants
    "AGENT_EXECUTIONS",
    "AGENT_DURATION",
    "AGENT_ERRORS",
    "KILL_RULE_TRIGGERS",
    "LLM_CALLS",
    "LLM_TOKENS",
    "LLM_DURATION",
    "MCP_TOOL_CALLS",
    "MCP_TOOL_DURATION",
    "MCP_TOOL_ERRORS",
    "RAG_SEARCHES",
    "RAG_DURATION",
    "RISK_LEVEL_DISTRIBUTION",
    "ASSESSMENT_DURATION",
    # Metric recorders
    "record_agent_execution",
    "record_llm_call",
    "record_mcp_tool_call",
    "record_rag_search",
    "record_risk_assessment",
    # LangGraph tracer
    "LangGraphTracer",
    "trace_node",
    # MCP tracer
    "MCPTracer",
    "mcp_tracer",
]
