"""AI Agent 推荐 API."""
import uuid

from fastapi import APIRouter, Depends
from openai import AsyncOpenAI
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession

from app.agent.recommend_agent import RecommendAgent
from app.config import settings
from app.core.auth import get_current_user
from app.core.error_codes import ErrorCode
from app.core.errors import AppError
from app.core.ownership import get_owned_by_id
from app.db import crud
from app.db.database import get_db
from app.models.itinerary import Itinerary
from app.schemas.common import APIResponse

router = APIRouter(prefix="/api/agent", tags=["agent"])


class RecommendRequest(BaseModel):
    itinerary_id: str = Field(..., description="行程 UUID")
    use_llm: bool = Field(default=True, description="是否使用 LLM")


class RecommendItem(BaseModel):
    target: str
    suggestion: str
    expected_score_reduction: int


class RecommendResponse(BaseModel):
    itinerary_id: str
    recommendations: list[RecommendItem]
    confidence: float
    source: str


@router.post("/recommend")
async def agent_recommend(
    body: RecommendRequest,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    item = await get_owned_by_id(db, Itinerary, uuid.UUID(body.itinerary_id), user)
    if not item:
        raise AppError(ErrorCode.NOT_FOUND,
                       detail=f"Itinerary {body.itinerary_id} not found")
    if not item.risk_report:
        raise AppError(ErrorCode.NOT_FOUND,
                       detail="Assessment not found. Run risk-analysis first")

    r = item.risk_report
    risk_result = {
        "risk_level": r.risk_level,
        "overall_score": r.overall_score,
        "dimension_scores": r.dimension_scores or {},
        "triggered_kill_rules": r.triggered_kill_rules or [],
        "stacking_risks": r.stacking_risks or [],
        "fix_suggestions": r.fix_suggestions or [],
    }

    llm_client = None
    if body.use_llm and settings.DASHSCOPE_API_KEY:
        llm_client = AsyncOpenAI(
            api_key=settings.DASHSCOPE_API_KEY,
            base_url=settings.LLM_BASE_URL,
        )

    agent = RecommendAgent(llm_client=llm_client, model=settings.DASHSCOPE_MODEL)
    result = await agent.execute(
        risk_result=risk_result,
        structured_data=item.structured_data or {},
        use_llm=body.use_llm,
    )
    if not result.success:
        raise AppError(ErrorCode.RISK_ASSESSMENT_FAILED,
                       detail=result.error or "推荐生成失败")

    recs = [
        RecommendItem(
            target=r.get("target", ""),
            suggestion=r.get("suggestion", ""),
            expected_score_reduction=r.get("expected_score_reduction", 0),
        )
        for r in result.data["recommendations"]
    ]
    return APIResponse(success=True, code="OK", data=RecommendResponse(
        itinerary_id=body.itinerary_id,
        recommendations=recs,
        confidence=result.data["confidence"],
        source=result.data["source"],
    ).model_dump(mode="json"))
