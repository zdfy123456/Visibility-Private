"""RAG 知识库表 — 文档分块 + 向量存储 + 案例向量

Revision ID: 002_rag
Revises: 001_initial
Create Date: 2026-05-18
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision: str = "002_rag"
down_revision: Union[str, None] = "001_initial"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute("CREATE EXTENSION IF NOT EXISTS vector")

    op.create_table(
        "document_chunks",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True,
                  server_default=sa.text("gen_random_uuid()")),
        sa.Column("source_type", sa.String(50), nullable=False, index=True,
                  comment="rule | regulation | medical_guide | case_report"),
        sa.Column("source_id", sa.String(50), nullable=False, index=True,
                  comment="K001 / REG_003 / CASE_uuid"),
        sa.Column("source_version", sa.String(20), server_default="1.0"),
        sa.Column("chunk_index", sa.Integer, nullable=False, server_default="0"),
        sa.Column("chunk_text", sa.Text, nullable=False),
        sa.Column("token_count", sa.Integer, server_default="0"),
        sa.Column("dimension", sa.String(30), index=True),
        sa.Column("severity", sa.String(10)),
        sa.Column("meta", postgresql.JSONB, nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True),
                  server_default=sa.func.now()),
    )
    op.create_index("ix_chunks_source", "document_chunks", ["source_type", "source_id"])

    op.create_table(
        "rule_embeddings",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True,
                  server_default=sa.text("gen_random_uuid()")),
        sa.Column("chunk_id", postgresql.UUID(as_uuid=True),
                  sa.ForeignKey("document_chunks.id", ondelete="CASCADE"),
                  nullable=False, unique=True),
        sa.Column("model_name", sa.String(100), server_default="text-embedding-v3"),
        sa.Column("created_at", sa.DateTime(timezone=True),
                  server_default=sa.func.now()),
    )
    op.execute("ALTER TABLE rule_embeddings ADD COLUMN embedding vector(1536)")
    op.execute("""
        CREATE INDEX ix_embeddings_hnsw ON rule_embeddings
        USING hnsw (embedding vector_cosine_ops)
        WITH (m = 16, ef_construction = 200)
    """)

    op.create_table(
        "case_embeddings",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True,
                  server_default=sa.text("gen_random_uuid()")),
        sa.Column("report_id", postgresql.UUID(as_uuid=True),
                  sa.ForeignKey("risk_reports.id", ondelete="CASCADE"),
                  nullable=False, index=True),
        sa.Column("case_summary", sa.Text, nullable=True),
        sa.Column("risk_level", sa.String(20)),
        sa.Column("overall_score", sa.Float),
        sa.Column("dimension_scores", postgresql.JSONB, nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True),
                  server_default=sa.func.now()),
    )
    op.execute("ALTER TABLE case_embeddings ADD COLUMN embedding vector(1536)")
    op.execute("""
        CREATE INDEX ix_case_embeddings_hnsw ON case_embeddings
        USING hnsw (embedding vector_cosine_ops)
        WITH (m = 16, ef_construction = 200)
    """)


def downgrade() -> None:
    op.drop_table("case_embeddings")
    op.drop_table("rule_embeddings")
    op.drop_table("document_chunks")
