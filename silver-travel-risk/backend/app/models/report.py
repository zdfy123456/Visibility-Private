"""风险报告 SQLAlchemy 模型."""

import uuid
from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import DateTime, Float, ForeignKey, String, Text, func
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.database import Base

if TYPE_CHECKING:
    from app.models.itinerary import Itinerary


class RiskReport(Base):
    __tablename__ = "risk_reports"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    itinerary_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("itineraries.id", ondelete="CASCADE"), nullable=False
    )
    user_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False, index=True)
    agency_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), nullable=True, index=True)
    risk_level: Mapped[str | None] = mapped_column(String(20))
    overall_score: Mapped[float | None] = mapped_column(Float)
    dimension_scores: Mapped[dict | None] = mapped_column(JSONB)
    triggered_kill_rules: Mapped[dict | None] = mapped_column(JSONB)
    triggered_dimension_rules: Mapped[dict | None] = mapped_column(JSONB)
    stacking_risks: Mapped[dict | None] = mapped_column(JSONB)
    unsellable_segments: Mapped[dict | None] = mapped_column(JSONB)
    worst_case_warnings: Mapped[dict | None] = mapped_column(JSONB)
    fix_suggestions: Mapped[dict | None] = mapped_column(JSONB)
    summary_text: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    itinerary: Mapped["Itinerary"] = relationship(
        "Itinerary", back_populates="risk_report"
    )
