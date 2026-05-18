"""银发行程风险裁判系统 — FastAPI 入口."""

from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api import assess_router, recommend_router, report_router, upload_router
from app.config import settings
from app.core.error_codes import ErrorCode
from app.core.errors import AppError
from app.core.logging import get_logger, setup_logging
from app.db.database import engine

logger = get_logger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    setup_logging(app)
    logger.info("app_startup", env=settings.DASHSCOPE_MODEL)
    yield
    await engine.dispose()
    logger.info("app_shutdown")


app = FastAPI(
    title="银发行程风险裁判系统",
    description="Silver Travel Risk Assessment API — OCR, Rule Engine, LangGraph Agent",
    version="0.2.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 注册 API 路由
app.include_router(upload_router)
app.include_router(assess_router)
app.include_router(report_router)
app.include_router(recommend_router)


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
            "meta": exc.to_dict(),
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
                "detail": str(exc),
                "category": code.category,
                "type": type(exc).__name__,
            },
        },
    )
