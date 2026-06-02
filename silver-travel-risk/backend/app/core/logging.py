"""结构化日志 — structlog JSON 格式输出 (含 OTel Trace 关联)."""

import uuid
from collections.abc import Mapping, MutableMapping
from typing import Any

import structlog
from fastapi import FastAPI, Request
from starlette.middleware.base import BaseHTTPMiddleware


def _otel_trace_context(
    _: Any, __: str, event_dict: MutableMapping[str, Any]
) -> Mapping[str, Any]:
    """注入当前 OTel trace_id + span_id 到 structlog 事件中."""
    try:
        from opentelemetry import trace
        span_context = trace.get_current_span().get_span_context()
        if span_context.is_valid:
            event_dict["otel_trace_id"] = format(span_context.trace_id, "032x")
            event_dict["otel_span_id"] = format(span_context.span_id, "016x")
    except Exception:
        pass
    return event_dict


class RequestIDMiddleware(BaseHTTPMiddleware):
    """为每个请求注入唯一 request_id + OTel Trace Context."""

    async def dispatch(self, request: Request, call_next):
        req_id = request.headers.get("X-Request-ID", str(uuid.uuid4())[:8])
        request.state.request_id = req_id
        structlog.contextvars.bind_contextvars(request_id=req_id)
        response = await call_next(request)
        response.headers["X-Request-ID"] = req_id
        return response


def setup_logging(debug: bool = False) -> None:
    """配置 structlog + OTel Trace 注入."""

    structlog.configure(
        processors=[
            structlog.contextvars.merge_contextvars,
            structlog.processors.add_log_level,
            structlog.processors.TimeStamper(fmt="iso"),
            _otel_trace_context,
            structlog.dev.ConsoleRenderer()
            if debug
            else structlog.processors.JSONRenderer(),
        ],
        wrapper_class=structlog.make_filtering_bound_logger(20),  # INFO
        context_class=dict,
        logger_factory=structlog.PrintLoggerFactory(),
        cache_logger_on_first_use=True,
    )


def setup_middleware(app: FastAPI) -> None:
    """注入 RequestIDMiddleware (必须在 app start 前调用)."""
    app.add_middleware(RequestIDMiddleware)


def get_logger(name: str | None = None) -> structlog.BoundLogger:
    """获取结构化日志实例."""
    return structlog.get_logger(name or __name__)
