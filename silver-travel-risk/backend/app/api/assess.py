"""评估 API — 触发风险评估与查看结果.

POST /api/assess/{itinerary_id}      — 对指定行程执行风险评估.
POST /api/assess/upload-and-assess   — 上传并评估一步完成.
GET  /api/assess/{itinerary_id}      — 获取评估结果.
"""

from uuid import UUID

from fastapi import APIRouter, Depends, File, Form, UploadFile
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.database import get_db
from app.schemas.common import APIResponse

router = APIRouter(prefix="/api", tags=["assess"])


@router.post("/assess/{itinerary_id}")
async def trigger_assessment(
    itinerary_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    """对指定行程执行风险评估.

    调用 RiskAssessor.assess() → ReportGeneratorTool.execute()
    → 写入 risk_reports 表.

    Args:
        itinerary_id: 行程 UUID (需已完成 LLM 提取)

    Returns:
        APIResponse with data containing RiskReport
    """
    raise NotImplementedError


@router.post("/assess/upload-and-assess")
async def upload_and_assess(
    file: UploadFile = File(...),
    age_group: str = Form(default=""),
    health_tags: str = Form(default="[]"),
    db: AsyncSession = Depends(get_db),
):
    """上传行程文件并一步完成评估.

    组合 upload_file + trigger_assessment 流程。

    Args:
        file: 行程文件 (.docx 或 .pdf)
        age_group: 客群年龄段
        health_tags: JSON 格式的慢病标签列表

    Returns:
        APIResponse with data containing itinerary_id + RiskReport
    """
    raise NotImplementedError


@router.get("/assess/{itinerary_id}")
async def get_assessment(
    itinerary_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    """获取已有评估结果.

    Args:
        itinerary_id: 行程 UUID

    Returns:
        APIResponse with data containing RiskReport
    """
    raise NotImplementedError
