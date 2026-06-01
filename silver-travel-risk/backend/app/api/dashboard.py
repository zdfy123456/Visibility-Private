"""Dashboard API."""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.application.dashboard import build_dashboard_summary
from app.core.auth import get_current_user
from app.db.database import get_db
from app.schemas.common import APIResponse

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("/summary")
async def get_dashboard_summary(
    limit: int = 6,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    data = await build_dashboard_summary(db, user, limit=min(max(limit, 1), 12))
    return APIResponse(success=True, code="OK", data=data)
