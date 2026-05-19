"""MCP 工具调用追踪 — OTel Span 包装器.

包装 MCPRouter.call() 为每次 MCP 工具调用自动创建 Span + 记录指标.

用法:
    from app.observability.mcp_tracer import MCPTracer
    mcp_tracer = MCPTracer()

    # 在 router.call() 调用前/后手动创建 span
    async with mcp_tracer.trace_call(server_name, tool_name, arguments) as span:
        result = await router.call(server_name, tool_name, arguments)
        span.set_attribute("mcp.duration_ms", result.duration_ms)
"""

from __future__ import annotations

import time
from contextlib import asynccontextmanager
from typing import Any

from opentelemetry.trace import SpanKind, Status, StatusCode, get_tracer

from app.core.logging import get_logger
from app.observability.metrics import record_mcp_tool_call

logger = get_logger(__name__)


class MCPTracer:
    """MCP 工具调用 OTel 追踪器.

    每次 MCP tool 调用创建一个 Span:
      - mcp.server_name      MCP server 名称
      - mcp.tool_name        工具名称
      - mcp.arguments_json   序列化参数 (截断 500 字符)
      - mcp.cache_hit        是否命中缓存
      - mcp.fallback_used    是否使用了降级数据
      - mcp.retry_count      重试次数
      - mcp.duration_ms      总耗时
      - mcp.success          是否成功
      - mcp.error            错误信息
    """

    def __init__(self) -> None:
        self._tracer = get_tracer("silver-travel-risk.mcp")

    @asynccontextmanager
    async def trace_call(
        self,
        server_name: str,
        tool_name: str,
        arguments: dict[str, Any],
        **attrs: Any,
    ):
        args_str = str(arguments)[:500]
        span = self._tracer.start_span(
            f"mcp.{server_name}.{tool_name}",
            kind=SpanKind.CLIENT,
            attributes={
                "mcp.server_name": server_name,
                "mcp.tool_name": tool_name,
                "mcp.arguments_json": args_str,
                **attrs,
            },
        )
        start = time.perf_counter()
        try:
            yield span
        except Exception as exc:
            span.set_status(Status(StatusCode.ERROR, str(exc)[:256]))
            span.set_attribute("mcp.success", False)
            span.set_attribute("mcp.error", str(exc)[:256])
            span.record_exception(exc)
            raise
        finally:
            elapsed_ms = (time.perf_counter() - start) * 1000
            span.set_attribute("mcp.duration_ms", round(elapsed_ms, 2))
            span.end()

    async def call_and_trace(
        self,
        router_call,
        server_name: str,
        tool_name: str,
        arguments: dict[str, Any],
        **kwargs: Any,
    ) -> Any:
        """包装 MCPRouter.call() — 自动追踪 + 指标记录.

        Args:
            router_call: MCPRouter.call 方法 (bound method)
            server_name: MCP server 名
            tool_name: 工具名
            arguments: 调用参数
            **kwargs: 传给 router.call 的额外参数 (timeout, model, etc.)
        """
        async with self.trace_call(server_name, tool_name, arguments) as span:
            result = await router_call(
                server_name=server_name,
                tool_name=tool_name,
                arguments=arguments,
                **kwargs,
            )

            duration_s = result.duration_ms / 1000 if result.duration_ms else 0
            status = "success" if result.success else "error"
            error_code = (result.error or "UNKNOWN")[:32] if not result.success else ""

            record_mcp_tool_call(
                tool_name=f"{server_name}/{tool_name}",
                status=status,
                duration_s=duration_s,
                error_code=error_code,
            )

            span.set_attribute("mcp.success", result.success)
            span.set_attribute("mcp.duration_ms", result.duration_ms)
            if result.error:
                span.set_attribute("mcp.error", result.error[:256])
                span.set_status(Status(StatusCode.ERROR, result.error[:256]))

            return result


mcp_tracer = MCPTracer()
