"""Add report artifacts

Revision ID: 006_report_artifacts
Revises: 005_remediation_records
Create Date: 2026-06-04
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy import inspect
from sqlalchemy.dialects import postgresql

revision: str = "006_report_artifacts"
down_revision: str | None = "005_remediation_records"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def _tables() -> set[str]:
    return set(inspect(op.get_bind()).get_table_names())


def upgrade() -> None:
    if "report_artifacts" in _tables():
        return

    op.create_table(
        "report_artifacts",
        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            primary_key=True,
            server_default=sa.text("gen_random_uuid()"),
        ),
        sa.Column("report_id", sa.String(128), nullable=False),
        sa.Column("tenant_id", sa.String(128), nullable=True),
        sa.Column("agency_id", sa.String(128), nullable=True),
        sa.Column("user_id", sa.String(128), nullable=False),
        sa.Column("artifact_type", sa.String(32), nullable=False),
        sa.Column("filename", sa.String(500), nullable=False),
        sa.Column("storage_provider", sa.String(32), nullable=False),
        sa.Column("bucket", sa.String(255), nullable=True),
        sa.Column("object_key", sa.Text, nullable=False),
        sa.Column("public_url", sa.Text, nullable=True),
        sa.Column("download_url", sa.Text, nullable=True),
        sa.Column("content_type", sa.String(255), nullable=False),
        sa.Column("size_bytes", sa.BigInteger, nullable=False, server_default="0"),
        sa.Column("checksum", sa.String(128), nullable=False),
        sa.Column("metadata_json", postgresql.JSONB, nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
        sa.CheckConstraint(
            "artifact_type in ('pptx', 'slide_png', 'pdf', 'preview', 'other')",
            name="ck_report_artifacts_artifact_type",
        ),
        sa.CheckConstraint(
            "storage_provider in ('local', 's3', 'minio')",
            name="ck_report_artifacts_storage_provider",
        ),
    )
    op.create_index("ix_report_artifacts_report_id", "report_artifacts", ["report_id"])
    op.create_index("ix_report_artifacts_tenant_id", "report_artifacts", ["tenant_id"])
    op.create_index("ix_report_artifacts_agency_id", "report_artifacts", ["agency_id"])
    op.create_index("ix_report_artifacts_user_id", "report_artifacts", ["user_id"])
    op.create_index("ix_report_artifacts_created_at", "report_artifacts", ["created_at"])
    op.create_index(
        "ix_report_artifacts_report_created",
        "report_artifacts",
        ["report_id", "created_at"],
    )
    op.create_index(
        "ix_report_artifacts_scope_report",
        "report_artifacts",
        ["tenant_id", "agency_id", "report_id"],
    )


def downgrade() -> None:
    if "report_artifacts" not in _tables():
        return
    op.drop_index("ix_report_artifacts_scope_report", table_name="report_artifacts")
    op.drop_index("ix_report_artifacts_report_created", table_name="report_artifacts")
    op.drop_index("ix_report_artifacts_created_at", table_name="report_artifacts")
    op.drop_index("ix_report_artifacts_user_id", table_name="report_artifacts")
    op.drop_index("ix_report_artifacts_agency_id", table_name="report_artifacts")
    op.drop_index("ix_report_artifacts_tenant_id", table_name="report_artifacts")
    op.drop_index("ix_report_artifacts_report_id", table_name="report_artifacts")
    op.drop_table("report_artifacts")
