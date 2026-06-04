"""行程 SQLAlchemy 模型 — 健康数据列使用 AES-256-GCM 透明加密."""

import json
import uuid
from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import DateTime, String, func
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.encryption import decrypt, encrypt
from app.db.database import Base
from app.db.encrypted_types import EncryptedText

if TYPE_CHECKING:
    from app.models.remediation import RemediationRecord
    from app.models.report import RiskReport


class Itinerary(Base):
    __tablename__ = "itineraries"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    agency_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), nullable=True)
    user_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False, index=True)
    title: Mapped[str | None] = mapped_column(String(500))
    original_filename: Mapped[str | None] = mapped_column(String(500))
    raw_text: Mapped[str | None] = mapped_column(EncryptedText, comment="AES-256-GCM 加密存储")
    structured_data: Mapped[dict | None] = mapped_column(JSONB)
    status: Mapped[str] = mapped_column(String(20), default="uploaded")
    age_group: Mapped[str | None] = mapped_column(String(20))
    _health_tags_enc: Mapped[str | None] = mapped_column(
        "health_tags", EncryptedText, comment="AES-256-GCM 加密 JSON 列表"
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now(), onupdate=func.now()
    )

    risk_report: Mapped["RiskReport | None"] = relationship(
        "RiskReport", back_populates="itinerary", cascade="all, delete-orphan", uselist=False
    )
    remediation_records: Mapped[list["RemediationRecord"]] = relationship(
        "RemediationRecord", back_populates="itinerary", cascade="all, delete-orphan"
    )

    # ---- health_tags 应用层透明加解密 ----
    @property
    def health_tags(self) -> list[str] | None:
        raw = self._health_tags_enc
        if raw is None:
            return None
        try:
            return json.loads(decrypt(raw))
        except Exception:
            # 明文回退 (历史数据 / 密钥未配置)
            try:
                return json.loads(raw)
            except Exception:
                return []

    @health_tags.setter
    def health_tags(self, value: list[str] | None) -> None:
        if value is None:
            self._health_tags_enc = None
        else:
            self._health_tags_enc = encrypt(json.dumps(value, ensure_ascii=False))
