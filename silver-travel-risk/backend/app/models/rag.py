"""RAG 知识库 SQLAlchemy 模型 — 文档分块、向量存储、案例检索."""

import uuid
from datetime import datetime

from pgvector.sqlalchemy import Vector
from sqlalchemy import DateTime, Float, ForeignKey, Index, Integer, String, Text, func
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.database import Base

EMBEDDING_DIM = 1024


class DocumentChunk(Base):
    """规则/法规分块 — 文本 + 元数据."""

    __tablename__ = "document_chunks"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    source_type: Mapped[str] = mapped_column(
        String(50), nullable=False, index=True,
        comment="rule | regulation | medical_guide | case_report"
    )
    source_id: Mapped[str] = mapped_column(
        String(50), nullable=False, index=True, comment="K001 / REG_003 / CASE_uuid"
    )
    source_version: Mapped[str] = mapped_column(
        String(20), nullable=False, default="1.0", comment="rules.yaml 版本或文档日期"
    )

    chunk_index: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    chunk_text: Mapped[str] = mapped_column(Text, nullable=False)
    token_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)

    dimension: Mapped[str | None] = mapped_column(
        String(30), index=True,
        comment="physical | medical | dignity | liability | experience | kill | none"
    )
    severity: Mapped[str | None] = mapped_column(
        String(10), comment="high | medium | low"
    )

    meta: Mapped[dict | None] = mapped_column(JSONB, comment="扩展元数据")

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    embedding: Mapped["RuleEmbedding"] = relationship(
        "RuleEmbedding", back_populates="chunk", uselist=False, cascade="all, delete-orphan"
    )

    __table_args__ = (
        Index("ix_chunks_source", "source_type", "source_id"),
        Index("ix_chunks_dimension", "dimension"),
    )


class RuleEmbedding(Base):
    """规则分块的向量嵌入 — pgvector HNSW 索引."""

    __tablename__ = "rule_embeddings"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    chunk_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("document_chunks.id", ondelete="CASCADE"),
        nullable=False, unique=True
    )
    embedding: Mapped[list[float]] = mapped_column(
        Vector(EMBEDDING_DIM), nullable=False
    )
    model_name: Mapped[str] = mapped_column(
        String(100), nullable=False, default="text-embedding-v3"
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    chunk: Mapped["DocumentChunk"] = relationship(
        "DocumentChunk", back_populates="embedding"
    )

    __table_args__ = (
        Index(
            "ix_embeddings_hnsw",
            "embedding",
            postgresql_using="hnsw",
            postgresql_with={"m": 16, "ef_construction": 200},
            postgresql_ops={"embedding": "vector_cosine_ops"},
        ),
    )


class CaseEmbedding(Base):
    """历史评估案例向量 — 用于相似案例检索."""

    __tablename__ = "case_embeddings"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    report_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("risk_reports.id", ondelete="CASCADE"),
        nullable=False, index=True
    )
    embedding: Mapped[list[float]] = mapped_column(
        Vector(EMBEDDING_DIM), nullable=False
    )
    case_summary: Mapped[str | None] = mapped_column(Text)
    risk_level: Mapped[str | None] = mapped_column(String(20))
    overall_score: Mapped[float | None] = mapped_column(Float)
    dimension_scores: Mapped[dict | None] = mapped_column(JSONB)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    __table_args__ = (
        Index(
            "ix_case_embeddings_hnsw",
            "embedding",
            postgresql_using="hnsw",
            postgresql_with={"m": 16, "ef_construction": 200},
            postgresql_ops={"embedding": "vector_cosine_ops"},
        ),
    )
