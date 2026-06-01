"""Add remediation records

Revision ID: 005_remediation_records
Revises: 004_owner_constraints
Create Date: 2026-05-28
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy import inspect
from sqlalchemy.dialects import postgresql

revision: str = "005_remediation_records"
down_revision: str | None = "004_owner_constraints"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def _tables() -> set[str]:
    return set(inspect(op.get_bind()).get_table_names())


def upgrade() -> None:
    if "remediation_records" in _tables():
        return
    op.create_table(
        "remediation_records",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("itinerary_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("itineraries.id", ondelete="CASCADE"), nullable=False),
        sa.Column("report_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("risk_reports.id", ondelete="SET NULL"), nullable=True),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("agency_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("title", sa.String(300), nullable=False),
        sa.Column("status", sa.String(32), nullable=False, server_default="open"),
        sa.Column("retest_status", sa.String(32), nullable=False, server_default="not_required"),
        sa.Column("evidence_url", sa.Text, nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column("closed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("retested_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index("ix_remediation_records_itinerary_id", "remediation_records", ["itinerary_id"])
    op.create_index("ix_remediation_records_report_id", "remediation_records", ["report_id"])
    op.create_index("ix_remediation_records_user_id", "remediation_records", ["user_id"])
    op.create_index("ix_remediation_records_agency_id", "remediation_records", ["agency_id"])
    op.create_index("ix_remediation_records_status", "remediation_records", ["status"])
    op.create_index("ix_remediation_records_retest_status", "remediation_records", ["retest_status"])


def downgrade() -> None:
    if "remediation_records" not in _tables():
        return
    op.drop_index("ix_remediation_records_retest_status", table_name="remediation_records")
    op.drop_index("ix_remediation_records_status", table_name="remediation_records")
    op.drop_index("ix_remediation_records_agency_id", table_name="remediation_records")
    op.drop_index("ix_remediation_records_user_id", table_name="remediation_records")
    op.drop_index("ix_remediation_records_report_id", table_name="remediation_records")
    op.drop_index("ix_remediation_records_itinerary_id", table_name="remediation_records")
    op.drop_table("remediation_records")
