"""上传 API — 文件上传与 LLM 结构化提取.

POST /api/upload — 上传行程文件 (.docx/.pdf) + 客群标签，触发后台 LLM 提取.
GET  /api/itineraries — 行程列表 (分页).
GET  /api/itineraries/{id} — 行程详情.
DELETE /api/itineraries/{id} — 删除行程 (级联删除).
"""

from uuid import UUID

from fastapi import APIRouter, Depends, File, Form, UploadFile
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.database import get_db
from app.schemas.common import APIResponse

router = APIRouter(prefix="/api", tags=["upload"])


@router.post("/upload")
async def upload_file(
    file: UploadFile = File(...),
    age_group: str = Form(default=""),
    health_tags: str = Form(default="[]"),
    db: AsyncSession = Depends(get_db),
):
    """上传行程文件 (.docx/.pdf) 并触发后台 LLM 提取.

    Args:
        file: 行程文件 (.docx 或 .pdf)
        age_group: 客群年龄段 (如 "60-70", "70-80", "80+")
        health_tags: JSON 格式的慢病标签列表 (如 '["关节炎","高血压"]')

    Returns:
        APIResponse with data.itinerary_id on success
    """
    raise NotImplementedError


@router.get("/itineraries")
async def list_itineraries(
    page: int = 1,
    limit: int = 20,
    db: AsyncSession = Depends(get_db),
):
    """获取行程列表 (分页).

    Args:
        page: 页码 (从 1 开始)
        limit: 每页数量 (默认 20)

    Returns:
        APIResponse with data.items + meta {page, limit, total}
    """
    raise NotImplementedError


@router.get("/itineraries/{itinerary_id}")
async def get_itinerary(
    itinerary_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    """获取单个行程详情.

    Args:
        itinerary_id: 行程 UUID

    Returns:
        APIResponse with data containing itinerary details
    """
    raise NotImplementedError


@router.delete("/itineraries/{itinerary_id}")
async def delete_itinerary(
    itinerary_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    """删除行程及其关联报告 (级联删除).

    Args:
        itinerary_id: 行程 UUID

    Returns:
        APIResponse with success status
    """
    raise NotImplementedError
