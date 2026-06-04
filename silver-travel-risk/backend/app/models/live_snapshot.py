"""行中快照 SQLAlchemy 模型 — 持久化 RiskSnapshot 到 PostgreSQL."""

import uuid
from datetime import datetime

from sqlalchemy import JSON, DateTime, Float, Integer, String, Text, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class LiveSnapshot(Base):
    """行中风险评估快照 — 每次 checkin 或 snapshot 调用产生一条记录.

    替代 MVP 阶段的进程内 `_snapshots: dict[str, list[RiskSnapshot]]`.
    支持跨 worker 共享 (PostgreSQL) + Redis 读缓存 (TTL 30 天).
    """

    __tablename__ = "live_snapshots"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    snapshot_id: Mapped[str] = mapped_column(
        String(12), unique=True, nullable=False, index=True
    )
    itinerary_id: Mapped[str] = mapped_column(
        String(36), nullable=False, index=True
    )
    user_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False, index=True)
    agency_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), nullable=True, index=True)
    day: Mapped[int] = mapped_column(Integer, nullable=False)
    lat: Mapped[float] = mapped_column(Float, nullable=False)
    lon: Mapped[float] = mapped_column(Float, nullable=False)
    altitude: Mapped[float] = mapped_column(Float, default=0.0)
    activity: Mapped[str] = mapped_column(String(512), default="")
    health_status: Mapped[str] = mapped_column(String(128), default="正常")
    risk_level: Mapped[str] = mapped_column(String(32), nullable=False)
    overall_score: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    dimension_scores: Mapped[dict] = mapped_column(JSON, nullable=False, default=dict)
    triggered_kill_rules: Mapped[list] = mapped_column(JSON, nullable=False, default=list)
    triggered_stacking_risks: Mapped[list] = mapped_column(JSON, nullable=False, default=list)
    fix_suggestions: Mapped[list] = mapped_column(JSON, nullable=False, default=list)
    weather: Mapped[dict] = mapped_column(JSON, nullable=False, default=dict)
    nearest_hospital: Mapped[dict] = mapped_column(JSON, nullable=False, default=dict)
    notes: Mapped[str] = mapped_column(Text, default="")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now(), index=True
    )

    def to_dict(self) -> dict:
        return {
            "snapshot_id": self.snapshot_id,
            "itinerary_id": self.itinerary_id,
            "user_id": str(self.user_id),
            "agency_id": str(self.agency_id) if self.agency_id else None,
            "day": self.day,
            "lat": self.lat,
            "lon": self.lon,
            "altitude": self.altitude,
            "activity": self.activity,
            "health_status": self.health_status,
            "risk_level": self.risk_level,
            "overall_score": self.overall_score,
            "dimension_scores": self.dimension_scores,
            "triggered_kill_rules": self.triggered_kill_rules,
            "triggered_stacking_risks": self.triggered_stacking_risks,
            "fix_suggestions": self.fix_suggestions,
            "weather": self.weather,
            "nearest_hospital": self.nearest_hospital,
            "notes": self.notes,
            "created_at": self.created_at.isoformat() if self.created_at else "",
        }
