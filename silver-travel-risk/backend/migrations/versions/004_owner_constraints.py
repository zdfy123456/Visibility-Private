"""Add ownership columns to user-scoped data

Revision ID: 004_owner_constraints
Revises: 003_users
Create Date: 2026-05-26
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy import inspect
from sqlalchemy.dialects import postgresql

revision: str = "004_owner_constraints"
down_revision: Union[str, None] = "003_users"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

SYSTEM_OWNER = "00000000-0000-0000-0000-000000000000"


def _columns(table: str) -> set[str]:
    bind = op.get_bind()
    return {c["name"] for c in inspect(bind).get_columns(table)}


def _tables() -> set[str]:
    return set(inspect(op.get_bind()).get_table_names())


def _add_owner_columns(table: str) -> None:
    cols = _columns(table)
    if "user_id" not in cols:
        op.add_column(
            table,
            sa.Column(
                "user_id",
                postgresql.UUID(as_uuid=True),
                nullable=False,
                server_default=sa.text(f"'{SYSTEM_OWNER}'::uuid"),
            ),
        )
        op.create_index(f"ix_{table}_user_id", table, ["user_id"])
    if "agency_id" not in cols:
        op.add_column(table, sa.Column("agency_id", postgresql.UUID(as_uuid=True), nullable=True))
        op.create_index(f"ix_{table}_agency_id", table, ["agency_id"])


def upgrade() -> None:
    tables = _tables()
    if "users" in tables and "agency_id" not in _columns("users"):
        op.add_column("users", sa.Column("agency_id", postgresql.UUID(as_uuid=True), nullable=True))
        op.create_index("ix_users_agency_id", "users", ["agency_id"])

    if "itineraries" in tables:
        _add_owner_columns("itineraries")
    if "risk_reports" in tables:
        _add_owner_columns("risk_reports")

    if "live_snapshots" not in tables:
        op.create_table(
            "live_snapshots",
            sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
            sa.Column("snapshot_id", sa.String(12), nullable=False, unique=True),
            sa.Column("itinerary_id", sa.String(36), nullable=False),
            sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=False, server_default=sa.text(f"'{SYSTEM_OWNER}'::uuid")),
            sa.Column("agency_id", postgresql.UUID(as_uuid=True), nullable=True),
            sa.Column("day", sa.Integer, nullable=False),
            sa.Column("lat", sa.Float, nullable=False),
            sa.Column("lon", sa.Float, nullable=False),
            sa.Column("altitude", sa.Float, nullable=False, server_default="0"),
            sa.Column("activity", sa.String(512), nullable=False, server_default=""),
            sa.Column("health_status", sa.String(128), nullable=False, server_default="正常"),
            sa.Column("risk_level", sa.String(32), nullable=False),
            sa.Column("overall_score", sa.Float, nullable=False, server_default="0"),
            sa.Column("dimension_scores", sa.JSON, nullable=False, server_default=sa.text("'{}'::json")),
            sa.Column("triggered_kill_rules", sa.JSON, nullable=False, server_default=sa.text("'[]'::json")),
            sa.Column("triggered_stacking_risks", sa.JSON, nullable=False, server_default=sa.text("'[]'::json")),
            sa.Column("fix_suggestions", sa.JSON, nullable=False, server_default=sa.text("'[]'::json")),
            sa.Column("weather", sa.JSON, nullable=False, server_default=sa.text("'{}'::json")),
            sa.Column("nearest_hospital", sa.JSON, nullable=False, server_default=sa.text("'{}'::json")),
            sa.Column("notes", sa.Text, nullable=False, server_default=""),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        )
        op.create_index("ix_live_snapshots_snapshot_id", "live_snapshots", ["snapshot_id"], unique=True)
        op.create_index("ix_live_snapshots_itinerary_id", "live_snapshots", ["itinerary_id"])
        op.create_index("ix_live_snapshots_user_id", "live_snapshots", ["user_id"])
        op.create_index("ix_live_snapshots_agency_id", "live_snapshots", ["agency_id"])
        op.create_index("ix_live_snapshots_created_at", "live_snapshots", ["created_at"])
    else:
        _add_owner_columns("live_snapshots")


def downgrade() -> None:
    tables = _tables()
    for table in ("live_snapshots", "risk_reports", "itineraries"):
        if table in tables:
            cols = _columns(table)
            if "agency_id" in cols and table != "itineraries":
                op.drop_index(f"ix_{table}_agency_id", table_name=table)
                op.drop_column(table, "agency_id")
            if "user_id" in cols:
                op.drop_index(f"ix_{table}_user_id", table_name=table)
                op.drop_column(table, "user_id")
    if "users" in tables and "agency_id" in _columns("users"):
        op.drop_index("ix_users_agency_id", table_name="users")
        op.drop_column("users", "agency_id")
