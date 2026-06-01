"""HTTP 集成测试 — 错误处理一致性."""

import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_error_response_envelope(async_client: AsyncClient, mock_crud):
    """所有错误响应遵循统一信封格式."""
    resp = await async_client.get("/api/itineraries/00000000-0000-0000-0000-000000000000")
    assert resp.status_code == 404
    body = resp.json()
    assert "success" in body
    assert body["success"] is False
    assert "code" in body
    assert "message" in body
    assert body["data"] is None
    assert body["meta"] is not None


@pytest.mark.asyncio
async def test_assess_not_found(async_client: AsyncClient, mock_crud):
    """评估不存在的行程返回 404."""
    resp = await async_client.post(
        "/api/risk-analysis/00000000-0000-0000-0000-000000000000"
    )
    assert resp.status_code == 404
    body = resp.json()
    assert body["success"] is False
    assert body["code"] == "NOT_FOUND"


@pytest.mark.asyncio
async def test_report_not_found(async_client: AsyncClient, mock_crud):
    """报告不存在的行程返回 404."""
    resp = await async_client.get(
        "/api/report/generate/00000000-0000-0000-0000-000000000000"
    )
    assert resp.status_code == 404
    body = resp.json()
    assert body["success"] is False
    assert body["code"] == "NOT_FOUND"


@pytest.mark.asyncio
async def test_live_checkin_not_found(async_client: AsyncClient, mock_crud):
    """行中打卡不存在的行程返回 404 — 验证 ErrorCode 修复生效."""
    resp = await async_client.post(
        "/api/live/checkin",
        json={
            "itinerary_id": "00000000-0000-0000-0000-000000000000",
            "day": 1,
            "lat": 26.88,
            "lon": 100.23,
            "activity": "观光",
            "health_status": "正常",
            "notes": "",
        },
    )
    assert resp.status_code == 404
    body = resp.json()
    assert body["success"] is False
    assert body["code"] == "NOT_FOUND"
    # 验证不再是 FastAPI 原生格式 {"detail": "..."}
    assert "detail" not in body


@pytest.mark.asyncio
async def test_recommend_not_found(async_client: AsyncClient, mock_crud):
    """推荐不存在的行程返回 404."""
    resp = await async_client.post(
        "/api/agent/recommend",
        json={"itinerary_id": "00000000-0000-0000-0000-000000000000"},
    )
    assert resp.status_code == 404
    body = resp.json()
    assert body["success"] is False
    assert body["code"] == "NOT_FOUND"
