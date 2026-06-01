"""HTTP 集成测试 — 上传 API 路由."""

import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_upload_unsupported_type(async_client: AsyncClient):
    """上传不支持的文件类型返回 400 (FILE_TYPE_UNSUPPORTED)."""
    resp = await async_client.post(
        "/api/upload",
        files={"file": ("test.txt", b"hello world", "text/plain")},
        data={"age_group": "66-70"},
    )
    assert resp.status_code == 400
    body = resp.json()
    assert body["success"] is False
    assert body["code"] == "FILE_TYPE_UNSUPPORTED"


@pytest.mark.asyncio
async def test_upload_empty_file(async_client: AsyncClient):
    """上传空文件返回错误."""
    resp = await async_client.post(
        "/api/upload",
        files={"file": ("empty.docx", b"", "application/vnd.openxmlformats-officedocument.wordprocessingml.document")},
        data={"age_group": "66-70"},
    )
    assert resp.status_code in (400, 422)


@pytest.mark.asyncio
async def test_itineraries_list_empty(async_client: AsyncClient, mock_crud):
    """无数据时 itineraries 返回空列表."""
    resp = await async_client.get("/api/itineraries?page=1&limit=20")
    assert resp.status_code == 200
    body = resp.json()
    assert body["success"] is True


@pytest.mark.asyncio
async def test_itinerary_not_found(async_client: AsyncClient, mock_crud):
    """查询不存在的行程返回 404 (NOT_FOUND)."""
    resp = await async_client.get("/api/itineraries/00000000-0000-0000-0000-000000000000")
    assert resp.status_code == 404
    body = resp.json()
    assert body["success"] is False
    assert body["code"] == "NOT_FOUND"


@pytest.mark.asyncio
async def test_delete_itinerary_not_found(async_client: AsyncClient, mock_crud):
    """删除不存在的行程返回 404."""
    resp = await async_client.delete("/api/itineraries/00000000-0000-0000-0000-000000000001")
    assert resp.status_code == 404
    body = resp.json()
    assert body["success"] is False
    assert body["code"] == "NOT_FOUND"
