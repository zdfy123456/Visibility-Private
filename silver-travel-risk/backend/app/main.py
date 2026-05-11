"""银发行程风险裁判系统 — FastAPI 入口."""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import upload_router, assess_router, report_router
from app.config import settings
from app.db.database import engine


@asynccontextmanager
async def lifespan(app: FastAPI):
    yield
    await engine.dispose()


app = FastAPI(
    title="银发行程风险裁判系统",
    description="Silver Travel Risk Assessment API",
    version="0.1.0",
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


@app.get("/api/health")
async def health_check():
    return {"status": "ok"}
