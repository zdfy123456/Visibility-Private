"""银发行程风险裁判系统 — FastAPI 入口."""

from contextlib import asynccontextmanager
from typing import Any, cast

from fastapi import Depends, FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from prometheus_fastapi_instrumentator import Instrumentator
from redis.asyncio import Redis
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware
from sqlalchemy import text

from app.api import (
    admin_router,
    assess_router,
    auth_router,
    dashboard_router,
    feature_flags_router,
    live_router,
    recommend_router,
    report_artifacts_router,
    report_router,
    upload_input_router,
    upload_router,
)
from app.cache.bootstrap import close_cache, get_cache, init_cache
from app.cache.manager import CacheManager
from app.config import settings
from app.core.auth import require_role
from app.core.error_codes import ErrorCode
from app.core.errors import AppError
from app.core.ip_whitelist import setup_ip_whitelist
from app.core.logging import get_logger, setup_logging, setup_middleware
from app.core.rate_limit import limiter
from app.db.database import async_session, engine
from app.events.bootstrap import init_events, shutdown_events
from app.events.router import ws_router
from app.observability import init_observability, setup_instrumentation, shutdown_observability

logger = get_logger(__name__)

# 全局 Redis 客户端 (在 lifespan 中初始化)
redis_client: Redis | None = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    global redis_client
    setup_logging(debug=settings.DEBUG)

    # ── OpenTelemetry + Prometheus instrumentation ──
    init_observability()
    setup_instrumentation()

    # 初始化 Redis
    active_redis = Redis.from_url(settings.REDIS_URL, decode_responses=False)
    redis_client = active_redis
    await active_redis.ping()

    # 初始化事件驱动基础设施
    await init_events(active_redis)

    # 初始化 L1/L2/L3 缓存体系
    await init_cache(redis=active_redis, session_factory=async_session)
    logger.info("cache_initialized", tiers="L1(memory)+L2(redis)+L3(postgres)")

    logger.info("app_startup", env=settings.DASHSCOPE_MODEL,
                redis_url=settings.REDIS_URL, events="enabled",
                observability="opentelemetry+prometheus", cache="l1+l2+l3")
    yield

    await shutdown_events()
    shutdown_observability()
    await close_cache()
    if redis_client:
        await redis_client.close()
    await engine.dispose()
    logger.info("app_shutdown")


app = FastAPI(
    title="银发行程风险裁判系统",
    description="Silver Travel Risk Assessment API — OCR, Rule Engine, LangGraph Agent",
    version="0.2.0",
    lifespan=lifespan,
    docs_url=None if settings.is_production else "/docs",
    redoc_url=None if settings.is_production else "/redoc",
    openapi_url=None if settings.is_production else "/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

setup_ip_whitelist(app)

setup_middleware(app)
app.add_middleware(SlowAPIMiddleware)

# Prometheus /metrics 仅在非生产环境由应用直接暴露；生产环境通过内网采集面单独接入。
if not settings.is_production:
    Instrumentator().instrument(app).expose(app, endpoint="/metrics", include_in_schema=False)

# ── 速率限制 (Redis-backed, 分布式) ──────────────────────────
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, cast(Any, _rate_limit_exceeded_handler))

# 注册 API 路由
app.include_router(admin_router)
app.include_router(feature_flags_router)
app.include_router(auth_router)
app.include_router(dashboard_router)
app.include_router(upload_router)
app.include_router(upload_input_router)
app.include_router(assess_router)
app.include_router(live_router)
app.include_router(report_artifacts_router)
app.include_router(report_router)
app.include_router(recommend_router)

# 注册事件驱动路由 (WebSocket + 管理 API)
app.include_router(ws_router)

# ── 可观测性端点 ──


@app.get("/health", tags=["observability"])
async def health_check():
    """健康检查 — Kubernetes liveness probe."""
    return {"status": "ok", "service": "silver-travel-risk"}


@app.get("/ready", tags=["observability"])
async def readiness_check():
    """就绪检查 — Kubernetes readiness probe (含依赖检查)."""
    checks = {}
    if redis_client:
        try:
            await redis_client.ping()
            checks["redis"] = "ok"
        except Exception:
            checks["redis"] = "error"
    else:
        checks["redis"] = "not_configured"

    try:
        async with engine.connect() as conn:
            await conn.execute(text("SELECT 1"))
        checks["postgres"] = "ok"
    except Exception:
        checks["postgres"] = "error"

    all_ok = all(v == "ok" for v in checks.values())
    return {
        "status": "ready" if all_ok else "degraded",
        "checks": checks,
    }


@app.get("/observability/info", tags=["observability"])
async def observability_info(user: dict = Depends(require_role("admin"))):
    """可观测性配置信息 — 返回当前追踪/指标导出状态."""
    import os
    return {
        "traces": {
            "exporter": "otlp-grpc",
            "endpoint": os.getenv("OTEL_EXPORTER_OTLP_ENDPOINT", "http://localhost:4317"),
            "sampling_ratio": os.getenv("OTEL_SAMPLING_RATIO", "1.0"),
        },
        "metrics": {
            "endpoints": ["/metrics"],
            "exporter": "otlp-grpc + prometheus",
        },
        "logs": {
            "format": "json" if not settings.DEBUG else "console",
            "trace_correlation": True,
        },
        "dashboards": {
            "grafana": "http://localhost:3000",
            "jaeger": "http://localhost:16686",
        },
    }

# 暴露 Redis 客户端为依赖
async def get_redis() -> Redis:
    if redis_client is None:
        raise RuntimeError("Redis 未初始化")
    return redis_client


# 暴露 CacheManager 为依赖
def get_cache_manager() -> CacheManager:
    return get_cache()


# ── 缓存管理端点 ──────────────────────────────────────────


@app.get("/cache/stats", tags=["cache"])
async def cache_stats(user: dict = Depends(require_role("admin"))):
    """缓存统计 — 各层条目数 + 健康状况."""
    manager = get_cache()
    stats = await manager.stats()
    health = await manager.health()
    return {"stats": stats, "health": health}


@app.post("/cache/invalidate/{namespace}", tags=["cache"])
async def cache_invalidate(namespace: str, user: dict = Depends(require_role("admin"))):
    """按命名空间清空缓存.

    命名空间: llm:extraction | rag:retrieval | report:html | mcp:response
    """
    manager = get_cache()
    result = await manager.invalidate_namespace(namespace)
    logger.info("cache_invalidated", namespace=namespace, removed=result)
    return {"namespace": namespace, "removed": result}


@app.post("/cache/purge", tags=["cache"])
async def cache_purge_expired(user: dict = Depends(require_role("admin"))):
    """清理 L3 过期条目."""
    manager = get_cache()
    result = await manager.purge_expired()
    return result


# ── 全局异常处理器 ──


@app.exception_handler(AppError)
async def app_error_handler(request: Request, exc: AppError):
    """AppError → 统一 JSON 错误响应。

    根据 ErrorCode.http_status 返回对应 HTTP 状态码。
    在 DEBUG 模式下捕获 traceback 供前端调试。
    """
    if settings.DEBUG:
        exc.capture_traceback()

    logger.error(
        "app_error",
        code=exc.code.value,
        category=exc.code.category,
        detail=exc.detail,
        trace_id=exc.trace_id,
        path=str(request.url),
    )

    return JSONResponse(
        status_code=exc.code.http_status,
        content={
            "success": False,
            "code": exc.code.value,
            "message": exc.code.default_message,
            "data": None,
            "meta": exc.to_dict() if settings.DEBUG else {
                "code": exc.code.value,
                "category": exc.code.category,
                "message": exc.code.default_message,
                "trace_id": exc.trace_id,
            },
        },
    )


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """全局兜底 — 未捕获异常自动映射 ErrorCode + 500 响应。"""
    code = ErrorCode.from_exception(exc)
    logger.error(
        "unhandled_exception",
        resolved_code=code.value,
        error=str(exc),
        path=str(request.url),
    )

    return JSONResponse(
        status_code=code.http_status,
        content={
            "success": False,
            "code": code.value,
            "message": code.default_message,
            "data": None,
            "meta": {
                "category": code.category,
                **({"detail": str(exc), "type": type(exc).__name__} if settings.DEBUG else {}),
            },
        },
    )
