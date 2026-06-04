"""Align SQLAlchemy models with migration state

Revision ID: 007_align_model_schema
Revises: 006_report_artifacts
Create Date: 2026-06-04
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy import inspect
from sqlalchemy.dialects import postgresql

revision: str = "007_align_model_schema"
down_revision: str | None = "006_report_artifacts"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def _tables() -> set[str]:
    return set(inspect(op.get_bind()).get_table_names())


def _columns(table: str) -> set[str]:
    return {col["name"] for col in inspect(op.get_bind()).get_columns(table)}


def _indexes(table: str) -> set[str]:
    return {idx["name"] for idx in inspect(op.get_bind()).get_indexes(table)}


def _unique_constraints(table: str) -> set[str]:
    return {constraint["name"] for constraint in inspect(op.get_bind()).get_unique_constraints(table)}


def _create_index_if_missing(name: str, table: str, columns: list[str], *, unique: bool = False) -> None:
    if name not in _indexes(table):
        op.create_index(name, table, columns, unique=unique)


def _drop_index_if_exists(name: str, table: str) -> None:
    if name in _indexes(table):
        op.drop_index(name, table_name=table)


def _alter_not_null(table: str, column: str, column_type: sa.types.TypeEngine) -> None:
    if table in _tables() and column in _columns(table):
        op.alter_column(table, column, existing_type=column_type, nullable=False)


def _alter_nullable(table: str, column: str, column_type: sa.types.TypeEngine) -> None:
    if table in _tables() and column in _columns(table):
        op.alter_column(table, column, existing_type=column_type, nullable=True)


def upgrade() -> None:
    tables = _tables()

    if "pii_audit_logs" not in tables:
        op.create_table(
            "pii_audit_logs",
            sa.Column(
                "id",
                postgresql.UUID(as_uuid=True),
                primary_key=True,
                server_default=sa.text("gen_random_uuid()"),
            ),
            sa.Column("itinerary_id", sa.String(36), nullable=True),
            sa.Column("user_id", sa.String(36), nullable=True),
            sa.Column("user_email", sa.String(255), nullable=True),
            sa.Column("source_text_length", sa.Integer, nullable=False, server_default="0"),
            sa.Column("cleaned_text_length", sa.Integer, nullable=False, server_default="0"),
            sa.Column("patterns_triggered", sa.JSON, nullable=False, server_default=sa.text("'{}'::json")),
            sa.Column("total_replacements", sa.Integer, nullable=False, server_default="0"),
            sa.Column("replacement_detail", sa.JSON, nullable=True),
            sa.Column("client_ip", sa.String(45), nullable=True),
            sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        )
    if "pii_audit_logs" in _tables():
        _create_index_if_missing("ix_pii_audit_logs_itinerary_id", "pii_audit_logs", ["itinerary_id"])

    if "rule_embeddings" in _tables():
        _drop_index_if_exists("ix_embeddings_hnsw", "rule_embeddings")
        op.execute("ALTER TABLE rule_embeddings ALTER COLUMN embedding TYPE vector(1024)")
        op.alter_column("rule_embeddings", "embedding", nullable=False)
        op.alter_column(
            "rule_embeddings",
            "model_name",
            existing_type=sa.String(100),
            nullable=False,
            existing_server_default=sa.text("'text-embedding-v3'::character varying"),
        )
        op.alter_column(
            "rule_embeddings",
            "created_at",
            existing_type=sa.DateTime(timezone=True),
            nullable=False,
            existing_server_default=sa.func.now(),
        )
        op.execute(
            """
            CREATE INDEX IF NOT EXISTS ix_embeddings_hnsw ON rule_embeddings
            USING hnsw (embedding vector_cosine_ops)
            WITH (m = 16, ef_construction = 200)
            """
        )

    if "case_embeddings" in _tables():
        _drop_index_if_exists("ix_case_embeddings_hnsw", "case_embeddings")
        op.execute("ALTER TABLE case_embeddings ALTER COLUMN embedding TYPE vector(1024)")
        op.alter_column("case_embeddings", "embedding", nullable=False)
        op.alter_column(
            "case_embeddings",
            "created_at",
            existing_type=sa.DateTime(timezone=True),
            nullable=False,
            existing_server_default=sa.func.now(),
        )
        op.execute(
            """
            CREATE INDEX IF NOT EXISTS ix_case_embeddings_hnsw ON case_embeddings
            USING hnsw (embedding vector_cosine_ops)
            WITH (m = 16, ef_construction = 200)
            """
        )

    if "document_chunks" in _tables():
        op.alter_column(
            "document_chunks",
            "source_version",
            existing_type=sa.String(20),
            nullable=False,
            existing_server_default=sa.text("'1.0'::character varying"),
            comment="rules.yaml 版本或文档日期",
        )
        op.alter_column(
            "document_chunks",
            "token_count",
            existing_type=sa.Integer,
            nullable=False,
            existing_server_default=sa.text("0"),
        )
        op.alter_column(
            "document_chunks",
            "dimension",
            existing_type=sa.String(30),
            comment="physical | medical | dignity | liability | experience | kill | none",
        )
        op.alter_column(
            "document_chunks",
            "severity",
            existing_type=sa.String(10),
            comment="high | medium | low",
        )
        op.alter_column("document_chunks", "meta", existing_type=postgresql.JSONB, comment="扩展元数据")
        op.alter_column(
            "document_chunks",
            "created_at",
            existing_type=sa.DateTime(timezone=True),
            nullable=False,
            existing_server_default=sa.func.now(),
        )
        _create_index_if_missing("ix_chunks_dimension", "document_chunks", ["dimension"])

    _alter_not_null("itineraries", "created_at", sa.DateTime(timezone=True))
    _alter_not_null("itineraries", "updated_at", sa.DateTime(timezone=True))
    _alter_not_null("risk_reports", "created_at", sa.DateTime(timezone=True))
    _alter_not_null("users", "created_at", sa.DateTime(timezone=True))
    _alter_not_null("live_snapshots", "created_at", sa.DateTime(timezone=True))
    _alter_not_null("remediation_records", "created_at", sa.DateTime(timezone=True))
    _alter_not_null("report_artifacts", "created_at", sa.DateTime(timezone=True))
    _alter_not_null("report_artifacts", "updated_at", sa.DateTime(timezone=True))

    if "live_snapshots" in _tables() and "live_snapshots_snapshot_id_key" in _unique_constraints("live_snapshots"):
        op.drop_constraint("live_snapshots_snapshot_id_key", "live_snapshots", type_="unique")


def downgrade() -> None:
    if "live_snapshots" in _tables() and "live_snapshots_snapshot_id_key" not in _unique_constraints("live_snapshots"):
        op.create_unique_constraint("live_snapshots_snapshot_id_key", "live_snapshots", ["snapshot_id"])

    _alter_nullable("report_artifacts", "updated_at", sa.DateTime(timezone=True))
    _alter_nullable("report_artifacts", "created_at", sa.DateTime(timezone=True))
    _alter_nullable("remediation_records", "created_at", sa.DateTime(timezone=True))
    _alter_nullable("live_snapshots", "created_at", sa.DateTime(timezone=True))
    _alter_nullable("users", "created_at", sa.DateTime(timezone=True))
    _alter_nullable("risk_reports", "created_at", sa.DateTime(timezone=True))
    _alter_nullable("itineraries", "updated_at", sa.DateTime(timezone=True))
    _alter_nullable("itineraries", "created_at", sa.DateTime(timezone=True))

    if "document_chunks" in _tables():
        _drop_index_if_exists("ix_chunks_dimension", "document_chunks")
        op.alter_column("document_chunks", "created_at", existing_type=sa.DateTime(timezone=True), nullable=True)
        op.alter_column("document_chunks", "meta", existing_type=postgresql.JSONB, comment=None)
        op.alter_column("document_chunks", "severity", existing_type=sa.String(10), comment=None)
        op.alter_column("document_chunks", "dimension", existing_type=sa.String(30), comment=None)
        op.alter_column("document_chunks", "token_count", existing_type=sa.Integer, nullable=True)
        op.alter_column(
            "document_chunks",
            "source_version",
            existing_type=sa.String(20),
            nullable=True,
            comment=None,
        )

    if "case_embeddings" in _tables():
        _drop_index_if_exists("ix_case_embeddings_hnsw", "case_embeddings")
        op.alter_column("case_embeddings", "created_at", existing_type=sa.DateTime(timezone=True), nullable=True)
        op.alter_column("case_embeddings", "embedding", nullable=True)
        op.execute("ALTER TABLE case_embeddings ALTER COLUMN embedding TYPE vector(1536)")
        op.execute(
            """
            CREATE INDEX IF NOT EXISTS ix_case_embeddings_hnsw ON case_embeddings
            USING hnsw (embedding vector_cosine_ops)
            WITH (m = 16, ef_construction = 200)
            """
        )

    if "rule_embeddings" in _tables():
        _drop_index_if_exists("ix_embeddings_hnsw", "rule_embeddings")
        op.alter_column("rule_embeddings", "created_at", existing_type=sa.DateTime(timezone=True), nullable=True)
        op.alter_column("rule_embeddings", "model_name", existing_type=sa.String(100), nullable=True)
        op.alter_column("rule_embeddings", "embedding", nullable=True)
        op.execute("ALTER TABLE rule_embeddings ALTER COLUMN embedding TYPE vector(1536)")
        op.execute(
            """
            CREATE INDEX IF NOT EXISTS ix_embeddings_hnsw ON rule_embeddings
            USING hnsw (embedding vector_cosine_ops)
            WITH (m = 16, ef_construction = 200)
            """
        )

    if "pii_audit_logs" in _tables():
        _drop_index_if_exists("ix_pii_audit_logs_itinerary_id", "pii_audit_logs")
        op.drop_table("pii_audit_logs")
