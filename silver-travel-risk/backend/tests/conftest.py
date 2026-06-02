"""pytest 全局配置和共享 fixtures."""

from contextlib import asynccontextmanager
from pathlib import Path
from unittest.mock import AsyncMock

import pytest
import pytest_asyncio
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from httpx import ASGITransport, AsyncClient


@pytest_asyncio.fixture
async def test_app():
    """FastAPI 测试应用 — 通过 dependency_overrides 注入 mock DB."""
    from sqlalchemy.ext.asyncio import AsyncSession

    from app.db.database import get_db
    from app.core.auth import get_current_user

    mock_db = AsyncMock(spec=AsyncSession)

    async def override_get_db():
        yield mock_db

    @asynccontextmanager
    async def test_lifespan(app: FastAPI):
        yield

    test_app = FastAPI(lifespan=test_lifespan)
    test_app.dependency_overrides[get_db] = override_get_db
    test_app.dependency_overrides[get_current_user] = lambda: {
        "user_id": "11111111-1111-1111-1111-111111111111",
        "email": "tester@example.com",
        "role": "user",
        "agency_id": None,
    }

    test_app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    from app.api import (
        assess_router,
        auth_router,
        live_router,
        recommend_router,
        report_router,
        upload_router,
    )
    test_app.include_router(auth_router)
    test_app.include_router(upload_router)
    test_app.include_router(assess_router)
    test_app.include_router(live_router)
    test_app.include_router(report_router)
    test_app.include_router(recommend_router)

    from fastapi import Request
    from fastapi.responses import JSONResponse

    from app.core.error_codes import ErrorCode
    from app.core.errors import AppError

    @test_app.exception_handler(AppError)
    async def test_app_error_handler(request: Request, exc: AppError):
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

    @test_app.exception_handler(Exception)
    async def test_global_handler(request: Request, exc: Exception):
        code = ErrorCode.from_exception(exc)
        return JSONResponse(
            status_code=code.http_status,
            content={
                "success": False,
                "code": code.value,
                "message": code.default_message,
                "data": None,
                "meta": {"detail": str(exc), "category": code.category},
            },
        )

    @test_app.get("/health")
    async def health():
        return {"status": "ok", "service": "test"}

    return test_app


@pytest_asyncio.fixture
async def async_client(test_app):
    """httpx AsyncClient — 对 test_app 发起真实 HTTP 请求."""
    transport = ASGITransport(app=test_app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        yield client


@pytest_asyncio.fixture
def mock_crud(monkeypatch):
    """Mock crud 模块中所有数据访问函数，使其返回 None (404 路径)."""
    import app.api.assess as assess_mod
    import app.api.live as live_mod
    import app.api.recommend as recommend_mod
    import app.api.report as report_mod
    import app.api.upload as upload_mod

    async def _none(*a, **kw):
        return None

    async def _list(*a, **kw):
        return ([], 0)

    # upload 模块
    monkeypatch.setattr(upload_mod.crud, "get_by_id", _none)
    monkeypatch.setattr(upload_mod.crud, "list_all", _list)
    monkeypatch.setattr(upload_mod, "get_owned_by_id", _none)
    # assess 模块
    monkeypatch.setattr(assess_mod.crud, "get_by_id", _none)
    monkeypatch.setattr(assess_mod, "get_owned_by_id", _none)
    # live 模块
    if hasattr(live_mod, "crud"):
        monkeypatch.setattr(live_mod.crud, "get_by_id", _none)
    monkeypatch.setattr(live_mod, "get_owned_by_id", _none)
    # report 模块
    if hasattr(report_mod, "crud"):
        monkeypatch.setattr(report_mod.crud, "get_by_id", _none)
    monkeypatch.setattr(report_mod, "get_owned_by_id", _none)
    # recommend 模块
    monkeypatch.setattr(recommend_mod.crud, "get_by_id", _none)
    monkeypatch.setattr(recommend_mod, "get_owned_by_id", _none)


# ── 原有 fixtures ──────────────────────────────────────────────────

@pytest.fixture
def sample_structured_data():
    return {
        "trip_name": "云南丽江五日游",
        "total_days": 5,
        "max_altitude": 2400,
        "max_daily_walking_meters": 3500,
        "max_consecutive_active_days": 3,
        "avg_free_time_hours": 2.5,
        "daily_avg_sites": 3,
        "earliest_departure_time": "07:30",
        "has_rest_day": True,
        "nearest_hospital_km": 5,
        "medical_access_guaranteed": True,
        "has_emergency_procedure": True,
        "has_forced_shopping": False,
        "room_sharing_forced": False,
        "has_senior_meal_option": True,
        "insurance_included": True,
        "has_24h_service": True,
    }


@pytest.fixture
def rules_path():
    return Path(__file__).parent.parent / "data" / "rules.yaml"


@pytest.fixture
def sample_rules_yaml():
    return """kill_rules:
  - id: K001
    condition: { field: max_altitude, op: gt, value: 3500 }
    reason: "海拔超过3500米，高原反应风险极高"
  - id: K002
    condition: { field: has_forced_shopping, op: eq, value: true }
    reason: "含强制购物安排"

dimension_rules:
  physical:
    - id: P001
      condition: { field: max_daily_walking_meters, op: gt, value: 3000 }
      score: 15
      chronic_bonus: { 关节炎: 5 }
  medical:
    - id: M001
      condition: { field: nearest_hospital_km, op: gt, value: 10 }
      score: 15
      chronic_bonus: { 心脏病: 10 }

stacking_rules:
  - id: S001
    conditions:
      - { field: max_altitude, op: gt, value: 2500 }
      - { field: max_daily_walking_meters, op: gt, value: 5000 }
    bonus_score: 20
    description: "高原+长步行"

fix_suggestions:
  physical:
    - { suggestion: "减少单日最大步行距离至 3000m 以内", expected_score_reduction: 10 }
"""


@pytest.fixture
def mock_embedder():
    """返回固定向量的 Mock Embedder."""
    class MockEmbedder:
        model_name = "mock"
        dimensions = 10

        async def embed(self, texts):
            import hashlib
            vectors = []
            for t in texts:
                h = hashlib.md5(t.encode()).digest()
                vec = [(b / 255.0) for b in h[:10]]
                s = sum(v * v for v in vec) ** 0.5
                vectors.append([v / s for v in vec] if s > 0 else [0.0] * 10)
            return vectors

        async def embed_single(self, text):
            return (await self.embed([text]))[0]

    return MockEmbedder()
