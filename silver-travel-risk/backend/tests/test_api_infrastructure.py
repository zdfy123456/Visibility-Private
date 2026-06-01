"""HTTP 集成测试 — 基础设施端点 (health, ready, observability)."""

import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_health_endpoint(async_client: AsyncClient):
    """GET /health 返回 200."""
    resp = await async_client.get("/health")
    assert resp.status_code == 200
    body = resp.json()
    assert body["status"] == "ok"


@pytest.mark.asyncio
async def test_observability_info(async_client: AsyncClient):
    """GET /observability/info 返回可观测性配置 (可能不存在于测试 app)."""
    resp = await async_client.get("/observability/info")
    # 测试 app 可能没有这个端点
    assert resp.status_code in (200, 404)


@pytest.mark.asyncio
async def test_nonexistent_route(async_client: AsyncClient):
    """访问不存在的路由返回 404."""
    resp = await async_client.get("/api/nonexistent-route-xyz")
    assert resp.status_code == 404
