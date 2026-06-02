"""Initial schema — itineraries + risk_reports (AES-256-GCM 加密)

Revision ID: 001_initial
Revises: None
Create Date: 2026-05-14
"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "001_initial"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "itineraries",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True,
                  server_default=sa.text("gen_random_uuid()")),
        sa.Column("agency_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("title", sa.String(500)),
        sa.Column("original_filename", sa.String(500)),
        sa.Column("raw_text", sa.Text, nullable=True,
                  comment="AES-256-GCM 加密存储"),
        sa.Column("structured_data", postgresql.JSONB, nullable=True),
        sa.Column("status", sa.String(20), nullable=False, server_default="uploaded"),
        sa.Column("age_group", sa.String(20)),
        sa.Column("health_tags", sa.Text, nullable=True,
                  comment="AES-256-GCM 加密 JSON 列表"),
        sa.Column("created_at", sa.DateTime(timezone=True),
                  server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True),
                  server_default=sa.func.now()),
    )

    op.create_table(
        "risk_reports",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True,
                  server_default=sa.text("gen_random_uuid()")),
        sa.Column("itinerary_id", postgresql.UUID(as_uuid=True),
                  sa.ForeignKey("itineraries.id", ondelete="CASCADE"),
                  nullable=False),
        sa.Column("risk_level", sa.String(20)),
        sa.Column("overall_score", sa.Float),
        sa.Column("dimension_scores", postgresql.JSONB, nullable=True),
        sa.Column("triggered_kill_rules", postgresql.JSONB, nullable=True),
        sa.Column("triggered_dimension_rules", postgresql.JSONB, nullable=True),
        sa.Column("stacking_risks", postgresql.JSONB, nullable=True),
        sa.Column("unsellable_segments", postgresql.JSONB, nullable=True),
        sa.Column("worst_case_warnings", postgresql.JSONB, nullable=True),
        sa.Column("fix_suggestions", postgresql.JSONB, nullable=True),
        sa.Column("summary_text", sa.Text),
        sa.Column("created_at", sa.DateTime(timezone=True),
                  server_default=sa.func.now()),
    )


def downgrade() -> None:
    op.drop_table("risk_reports")
    op.drop_table("itineraries")
