"""报告 API — 查看 JSON/HTML 报告.

GET /api/report/{itinerary_id}        — 获取 JSON 格式报告.
GET /api/report/{itinerary_id}/html   — 获取 HTML 格式报告.
"""

from uuid import UUID

from fastapi import APIRouter, Depends, Request
from fastapi.responses import HTMLResponse
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.database import get_db
from app.schemas.common import APIResponse

router = APIRouter(prefix="/api", tags=["report"])


@router.get("/report/{itinerary_id}")
async def get_report_json(
    itinerary_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    """获取 JSON 格式风险评估报告.

    Args:
        itinerary_id: 行程 UUID

    Returns:
        APIResponse with data containing:
        - risk_level, overall_score
        - dimension_scores (5 维)
        - triggered_kill_rules (否决规则)
        - stacking_risks (叠加风险)
        - fix_suggestions (改进建议)
    """
    raise NotImplementedError


@router.get("/report/{itinerary_id}/html", response_class=HTMLResponse)
async def get_report_html(
    itinerary_id: UUID,
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    """获取 HTML 格式风险评估报告 (人类阅读).

    Args:
        itinerary_id: 行程 UUID

    Returns:
        HTMLResponse with rendered risk report page
    """
    raise NotImplementedError
