"""初始迁移 — 创建 itineraries 和 risk_reports 表.

Revision ID: 001
Revises: None
Create Date: 2026-05-11
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision: str = "001"
down_revision: str | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "itineraries",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True,
                  server_default=sa.text("gen_random_uuid()")),
        sa.Column("agency_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("title", sa.String(500)),
        sa.Column("original_filename", sa.String(500)),
        sa.Column("raw_text", sa.Text),
        sa.Column("structured_data", postgresql.JSONB),
        sa.Column("status", sa.String(20), default="uploaded"),
        sa.Column("age_group", sa.String(20)),
        sa.Column("health_tags", postgresql.JSONB, default=[]),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )

    op.create_table(
        "risk_reports",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True,
                  server_default=sa.text("gen_random_uuid()")),
        sa.Column("itinerary_id", postgresql.UUID(as_uuid=True),
                  sa.ForeignKey("itineraries.id", ondelete="CASCADE"), nullable=False),
        sa.Column("risk_level", sa.String(20)),
        sa.Column("overall_score", sa.Float),
        sa.Column("dimension_scores", postgresql.JSONB),
        sa.Column("triggered_kill_rules", postgresql.JSONB),
        sa.Column("triggered_dimension_rules", postgresql.JSONB),
        sa.Column("stacking_risks", postgresql.JSONB),
        sa.Column("unsellable_segments", postgresql.JSONB),
        sa.Column("worst_case_warnings", postgresql.JSONB),
        sa.Column("fix_suggestions", postgresql.JSONB),
        sa.Column("summary_text", sa.Text),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )


def downgrade() -> None:
    op.drop_table("risk_reports")
    op.drop_table("itineraries")
