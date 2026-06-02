"""自动检测 — FastAPI, SQLAlchemy, Redis, httpx, logging.

在 FastAPI lifespan startup 中调用 setup_instrumentation() 即可启用全栈
自动检测, 无需手动创建 Span.
"""

from __future__ import annotations

from app.core.logging import get_logger

logger = get_logger(__name__)

_INSTRUMENTED = False


def setup_instrumentation() -> None:
    """安装所有自动检测包 — 幂等, 可重复调用."""
    global _INSTRUMENTED
    if _INSTRUMENTED:
        return

    # FastAPI (ASGI) — 请求延迟/状态码/吞吐
    try:
        from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor
        FastAPIInstrumentor().instrument()
        logger.info("otel_instrumentation_fastapi_ok")
    except Exception as exc:
        logger.warning("otel_instrumentation_fastapi_failed", error=str(exc))

    # SQLAlchemy — 查询延迟/连接池
    try:
        from opentelemetry.instrumentation.sqlalchemy import SQLAlchemyInstrumentor

        from app.db.database import engine
        SQLAlchemyInstrumentor().instrument(engine=engine.sync_engine)
        logger.info("otel_instrumentation_sqlalchemy_ok")
    except Exception as exc:
        logger.warning("otel_instrumentation_sqlalchemy_failed", error=str(exc))

    # Redis — 命令延迟/命中率
    try:
        from opentelemetry.instrumentation.redis import RedisInstrumentor
        RedisInstrumentor().instrument()
        logger.info("otel_instrumentation_redis_ok")
    except Exception as exc:
        logger.warning("otel_instrumentation_redis_failed", error=str(exc))

    # httpx — 外部 API 调用延迟
    try:
        from opentelemetry.instrumentation.httpx import HTTPXClientInstrumentor
        HTTPXClientInstrumentor().instrument()
        logger.info("otel_instrumentation_httpx_ok")
    except Exception as exc:
        logger.warning("otel_instrumentation_httpx_failed", error=str(exc))

    # stdlib logging → OTel log bridge
    try:
        from opentelemetry.instrumentation.logging import LoggingInstrumentor
        LoggingInstrumentor().instrument()
        logger.info("otel_instrumentation_logging_ok")
    except Exception as exc:
        logger.warning("otel_instrumentation_logging_failed", error=str(exc))

    _INSTRUMENTED = True
