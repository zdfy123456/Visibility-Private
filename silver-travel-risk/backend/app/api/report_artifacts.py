"""Report artifact persistence API."""

from __future__ import annotations

import uuid
from datetime import UTC, datetime
from typing import Any, Literal

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import desc, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.auth import get_current_user
from app.core.ownership import is_admin
from app.db.database import get_db
from app.models.report_artifact import ReportArtifact
from app.schemas.common import APIResponse

router = APIRouter(prefix="/api", tags=["report-artifacts"])

ArtifactType = Literal["pptx", "slide_png", "pdf", "preview", "other"]
StorageProvider = Literal["local", "s3", "minio"]


class ReportArtifactCreate(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    report_id: str = Field(alias="reportId", min_length=1, max_length=128)
    tenant_id: str | None = Field(default=None, alias="tenantId", max_length=128)
    agency_id: str | None = Field(default=None, alias="agencyId", max_length=128)
    user_id: str | None = Field(default=None, alias="userId", max_length=128)
    artifact_type: ArtifactType = Field(alias="artifactType")
    filename: str = Field(min_length=1, max_length=500)
    storage_provider: StorageProvider = Field(alias="storageProvider")
    bucket: str | None = Field(default=None, max_length=255)
    object_key: str = Field(alias="objectKey", min_length=1)
    public_url: str | None = Field(default=None, alias="publicUrl")
    download_url: str | None = Field(default=None, alias="downloadUrl")
    content_type: str = Field(alias="contentType", min_length=1, max_length=255)
    size_bytes: int = Field(alias="sizeBytes", ge=0)
    checksum: str = Field(min_length=1, max_length=128)
    metadata_json: dict[str, Any] | None = Field(default=None, alias="metadataJson")


def _artifact_to_dict(item: ReportArtifact) -> dict[str, Any]:
    metadata = item.metadata_json or {}
    generated_by = metadata.get("user") if isinstance(metadata.get("user"), dict) else {}
    return {
        "id": str(item.id),
        "reportId": item.report_id,
        "tenantId": item.tenant_id,
        "agencyId": item.agency_id,
        "userId": item.user_id,
        "artifactType": item.artifact_type,
        "filename": item.filename,
        "storageProvider": item.storage_provider,
        "bucket": item.bucket,
        "objectKey": item.object_key,
        "publicUrl": item.public_url,
        "downloadUrl": item.download_url,
        "contentType": item.content_type,
        "sizeBytes": item.size_bytes,
        "checksum": item.checksum,
        "metadataJson": metadata,
        "createdAt": item.created_at.isoformat() if item.created_at else None,
        "updatedAt": item.updated_at.isoformat() if item.updated_at else None,
        "deletedAt": item.deleted_at.isoformat() if item.deleted_at else None,
        "generatedBy": generated_by,
    }


def _scope_clause(user: dict):
    if is_admin(user):
        return None
    user_id = str(user.get("user_id") or "")
    agency_id = user.get("agency_id")
    clauses = [ReportArtifact.user_id == user_id]
    if agency_id:
        clauses.append(ReportArtifact.agency_id == str(agency_id))
    return or_(*clauses)


def _apply_scope(stmt, user: dict):
    clause = _scope_clause(user)
    if clause is not None:
        stmt = stmt.where(clause)
    return stmt


async def _get_scoped_artifact(
    artifact_id: uuid.UUID,
    db: AsyncSession,
    user: dict,
) -> ReportArtifact | None:
    stmt = select(ReportArtifact).where(
        ReportArtifact.id == artifact_id,
        ReportArtifact.deleted_at.is_(None),
    )
    stmt = _apply_scope(stmt, user)
    result = await db.execute(stmt)
    return result.scalar_one_or_none()


@router.post("/report-artifacts")
async def create_report_artifact(
    body: ReportArtifactCreate,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    """创建 report artifact metadata record."""
    auth_agency_id = user.get("agency_id")
    item = ReportArtifact(
        report_id=body.report_id,
        tenant_id=body.tenant_id,
        agency_id=str(auth_agency_id) if auth_agency_id else body.agency_id,
        user_id=str(user.get("user_id") or body.user_id or ""),
        artifact_type=body.artifact_type,
        filename=body.filename,
        storage_provider=body.storage_provider,
        bucket=body.bucket,
        object_key=body.object_key,
        public_url=body.public_url,
        download_url=body.download_url,
        content_type=body.content_type,
        size_bytes=body.size_bytes,
        checksum=body.checksum,
        metadata_json=body.metadata_json,
    )
    if not item.user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="缺少用户上下文")

    db.add(item)
    await db.commit()
    await db.refresh(item)
    return APIResponse(
        success=True, code="OK", message="Artifact metadata saved", data=_artifact_to_dict(item)
    )


@router.get("/reports/{report_id}/artifacts")
async def list_report_artifacts(
    report_id: str,
    tenant_id: str | None = Query(default=None, alias="tenantId"),
    agency_id: str | None = Query(default=None, alias="agencyId"),
    limit: int = Query(default=10, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    """按 reportId 查询当前用户可访问的 artifact，默认按 created_at desc."""
    stmt = select(ReportArtifact).where(
        ReportArtifact.report_id == report_id,
        ReportArtifact.deleted_at.is_(None),
    )
    if tenant_id:
        stmt = stmt.where(ReportArtifact.tenant_id == tenant_id)
    if agency_id:
        stmt = stmt.where(ReportArtifact.agency_id == agency_id)
    stmt = _apply_scope(stmt, user).order_by(desc(ReportArtifact.created_at)).limit(limit)

    result = await db.execute(stmt)
    artifacts = [_artifact_to_dict(item) for item in result.scalars().all()]
    return APIResponse(success=True, code="OK", data={"artifacts": artifacts})


@router.get("/report-artifacts/{artifact_id}/download")
async def get_report_artifact_download(
    artifact_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    """返回下载信息；不返回任何对象存储 credentials."""
    item = await _get_scoped_artifact(artifact_id, db, user)
    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Artifact not found")
    return APIResponse(
        success=True,
        code="OK",
        data={
            "id": str(item.id),
            "reportId": item.report_id,
            "storageProvider": item.storage_provider,
            "filename": item.filename,
            "contentType": item.content_type,
            "sizeBytes": item.size_bytes,
            "checksum": item.checksum,
            "downloadUrl": item.public_url or item.download_url,
            "objectKey": item.object_key,
            "expiresInSeconds": 900 if item.storage_provider in {"s3", "minio"} else None,
        },
    )


@router.delete("/report-artifacts/{artifact_id}")
async def delete_report_artifact(
    artifact_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    """软删除 artifact metadata record."""
    item = await _get_scoped_artifact(artifact_id, db, user)
    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Artifact not found")
    item.deleted_at = datetime.now(UTC)
    await db.commit()
    return APIResponse(
        success=True, code="OK", message="Artifact deleted", data={"id": str(item.id)}
    )
