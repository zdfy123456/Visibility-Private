"""LangGraph 节点追踪 — 每个 StateGraph 节点自动创建一个 OTel Span.

用法 (在 langgraph_orchestrator.py 中):

    from app.observability.langgraph_tracer import LangGraphTracer

    tracer = LangGraphTracer()

    @tracer.trace("validate")
    async def node_validate(self, state: AgentState) -> dict:
        ...

Span 属性:
    - langgraph.node.name       节点名 (validate/parse/extract/assess/report)
    - langgraph.node.status     状态 (success/error/skipped)
    - langgraph.trace_id        业务 trace_id (AgentState 中的)
    - langgraph.node.duration_ms 节点耗时
    - langgraph.node.error      错误信息 (仅 error 状态)

Span 事件 (时间线标记):
    - node.begin         节点开始
    - node.end           节点结束
    - retry (仅 extract) 重试触发
"""

from __future__ import annotations

import time
from collections.abc import Callable
from contextlib import asynccontextmanager
from typing import Any

from opentelemetry.trace import SpanKind, Status, StatusCode, get_tracer

from app.core.logging import get_logger

logger = get_logger(__name__)

TRACER_NAME = "silver-travel-risk.langgraph"


class LangGraphTracer:
    """LangGraph 节点级 OTel 追踪器.

    每个 StateGraph 节点的执行创建一个 Span, 记录:
      - 节点名/状态/耗时
      - 步骤级事件 (begin/end/retry)
      - 错误信息(含 error_code)
    """

    def __init__(self) -> None:
        self._tracer = get_tracer(TRACER_NAME)

    @asynccontextmanager
    async def trace_node(
        self,
        node_name: str,
        trace_id: str = "",
        **attrs: Any,
    ):
        """异步上下文管理器 — 自动创建/结束 Span.

        用法:
            async with tracer.trace_node("extract", trace_id=tid) as span:
                result = await do_extraction(state)
                span.set_attribute("langgraph.node.confidence", result.confidence)
        """
        span = self._tracer.start_span(
            f"langgraph.{node_name}",
            kind=SpanKind.INTERNAL,
            attributes={
                "langgraph.node.name": node_name,
                "langgraph.trace_id": trace_id,
                **attrs,
            },
        )
        start = time.perf_counter()
        try:
            yield span
            span.set_attribute("langgraph.node.status", "success")
        except Exception as exc:
            span.set_status(Status(StatusCode.ERROR, str(exc)[:256]))
            span.set_attribute("langgraph.node.status", "error")
            span.set_attribute("langgraph.node.error", str(exc)[:256])
            span.record_exception(exc)
            raise
        finally:
            elapsed_ms = (time.perf_counter() - start) * 1000
            span.set_attribute("langgraph.node.duration_ms", round(elapsed_ms, 2))
            span.end()

    def trace_sync(self, node_name: str, trace_id: str = "", **attrs: Any):
        """同步上下文管理器 — 用于非 async 的追踪场景."""
        from contextlib import contextmanager

        @contextmanager
        def _trace():
            span = self._tracer.start_span(
                f"langgraph.{node_name}",
                kind=SpanKind.INTERNAL,
                attributes={
                    "langgraph.node.name": node_name,
                    "langgraph.trace_id": trace_id,
                    **attrs,
                },
            )
            start = time.perf_counter()
            try:
                yield span
                span.set_attribute("langgraph.node.status", "success")
            except Exception as exc:
                span.set_status(Status(StatusCode.ERROR, str(exc)[:256]))
                span.set_attribute("langgraph.node.status", "error")
                span.set_attribute("langgraph.node.error", str(exc)[:256])
                span.record_exception(exc)
                raise
            finally:
                elapsed_ms = (time.perf_counter() - start) * 1000
                span.set_attribute("langgraph.node.duration_ms", round(elapsed_ms, 2))
                span.end()

        return _trace()


def trace_node(
    node_name: str,
    tracer: LangGraphTracer | None = None,
) -> Callable:
    """装饰器 — 自动追踪 async 函数的执行.

    用法:
        @trace_node("validate")
        async def node_validate(self, state: AgentState) -> dict:
            ...
    """
    if tracer is None:
        tracer = LangGraphTracer()

    def decorator(func: Callable) -> Callable:
        async def wrapper(*args: Any, **kwargs: Any) -> Any:
            state = kwargs.get("state") or (args[1] if len(args) > 1 else {})
            trace_id = state.get("trace_id", "") if isinstance(state, dict) else ""

            async with tracer.trace_node(node_name, trace_id=trace_id) as span:
                result = await func(*args, **kwargs)

                if isinstance(result, dict):
                    if result.get("errors"):
                        span.set_attribute(
                            "langgraph.node.error_count",
                            len(result["errors"]),
                        )
                    if result.get("current_step"):
                        span.set_attribute(
                            "langgraph.node.next_step",
                            result["current_step"],
                        )

                return result

        return wrapper

    return decorator


# 全局 tracer 实例
langgraph_tracer = LangGraphTracer()
