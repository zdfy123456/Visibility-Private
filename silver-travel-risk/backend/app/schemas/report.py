"""风险报告 Pydantic Schema."""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel


class DimensionScores(BaseModel):
    physical: float = 0
    medical: float = 0
    dignity: float = 0
    liability: float = 0
    experience: float = 0


class KillRule(BaseModel):
    rule_id: str
    reason: str


class StackingRisk(BaseModel):
    conditions: list[str]
    bonus_score: float
    description: str


class FixSuggestion(BaseModel):
    target: str
    suggestion: str


class RiskReportResponse(BaseModel):
    id: UUID
    itinerary_id: UUID
    risk_level: str
    overall_score: float
    dimension_scores: DimensionScores | None
    triggered_kill_rules: list[KillRule] | None
    stacking_risks: list[StackingRisk] | None
    fix_suggestions: list[FixSuggestion] | None
    summary_text: str | None
    created_at: datetime

    model_config = {"from_attributes": True}
