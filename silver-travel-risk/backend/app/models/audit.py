"""PII 审计日志 SQLAlchemy 模型 — 记录每次脱敏操作的细节."""

import uuid
from datetime import datetime

from sqlalchemy import JSON, DateTime, Integer, String, Text, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class PIIAuditLog(Base):
    """PII 脱敏操作审计日志 — 记录每次 strip_pii 调用的结构化信息."""

    __tablename__ = "pii_audit_logs"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    itinerary_id: Mapped[str | None] = mapped_column(String(36), nullable=True, index=True)
    user_id: Mapped[str | None] = mapped_column(String(36), nullable=True)
    user_email: Mapped[str | None] = mapped_column(String(255), nullable=True)
    source_text_length: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    cleaned_text_length: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    patterns_triggered: Mapped[dict] = mapped_column(JSON, nullable=False, default=dict)
    total_replacements: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    replacement_detail: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    client_ip: Mapped[str | None] = mapped_column(String(45), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
