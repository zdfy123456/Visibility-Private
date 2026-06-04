"""Report artifact API 单元测试。"""

from datetime import UTC, datetime
from uuid import uuid4

import pytest

from app.api.report_artifacts import (
    ReportArtifactCreate,
    _scope_clause,
    create_report_artifact,
    get_report_artifact_download,
    list_report_artifacts,
)
from app.models.report_artifact import ReportArtifact


class FakeScalarResult:
    def __init__(self, items):
        self.items = items

    def all(self):
        return self.items


class FakeResult:
    def __init__(self, items):
        self.items = items

    def scalar_one_or_none(self):
        return self.items[0] if self.items else None

    def scalars(self):
        return FakeScalarResult(self.items)


class FakeSession:
    def __init__(self, items=None):
        self.items = items or []
        self.added = None
        self.committed = False
        self.last_statement = None

    def add(self, item):
        self.added = item

    async def commit(self):
        self.committed = True

    async def refresh(self, item):
        item.id = item.id or uuid4()
        item.created_at = item.created_at or datetime.now(UTC)
        item.updated_at = item.updated_at or item.created_at

    async def execute(self, statement):
        self.last_statement = statement
        return FakeResult(self.items)


def _user(role="user", agency_id="agency-1"):
    return {
        "user_id": "user-1",
        "email": "advisor@example.com",
        "role": role,
        "agency_id": agency_id,
    }


def _artifact(**overrides):
    now = datetime(2026, 6, 4, 10, 0, tzinfo=UTC)
    data = {
        "id": uuid4(),
        "report_id": "report-1",
        "tenant_id": "tenant-1",
        "agency_id": "agency-1",
        "user_id": "user-1",
        "artifact_type": "pptx",
        "filename": "board.pptx",
        "storage_provider": "local",
        "bucket": "local-artifacts",
        "object_key": "pptx/2026-06-04/board.pptx",
        "public_url": None,
        "download_url": "/api/report/artifacts/pptx/2026-06-04/board.pptx",
        "content_type": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        "size_bytes": 4,
        "checksum": "checksum-1",
        "metadata_json": {"user": {"userId": "user-1", "agencyId": "agency-1"}},
        "created_at": now,
        "updated_at": now,
        "deleted_at": None,
    }
    data.update(overrides)
    return ReportArtifact(**data)


@pytest.mark.asyncio
async def test_create_report_artifact_forces_authenticated_owner_scope():
    db = FakeSession()
    body = ReportArtifactCreate.model_validate(
        {
            "reportId": "report-1",
            "tenantId": "tenant-1",
            "agencyId": "agency-from-body",
            "userId": "spoofed-user",
            "artifactType": "pptx",
            "filename": "board.pptx",
            "storageProvider": "local",
            "bucket": "local-artifacts",
            "objectKey": "pptx/2026-06-04/board.pptx",
            "downloadUrl": "/api/report/artifacts/pptx/2026-06-04/board.pptx",
            "contentType": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
            "sizeBytes": 4,
            "checksum": "checksum-1",
            "metadataJson": {"source": "test"},
        }
    )

    response = await create_report_artifact(body, db, _user())

    assert response.success is True
    assert db.added.user_id == "user-1"
    assert db.added.agency_id == "agency-1"
    assert response.data["reportId"] == "report-1"
    assert response.data["downloadUrl"].startswith("/api/report/artifacts/")


@pytest.mark.asyncio
async def test_list_report_artifacts_requires_report_id_and_scope_filter():
    item = _artifact()
    db = FakeSession([item])

    response = await list_report_artifacts("report-1", "tenant-1", "agency-1", 10, db, _user())

    assert response.success is True
    assert response.data["artifacts"][0]["id"] == str(item.id)
    compiled = str(db.last_statement.compile(compile_kwargs={"literal_binds": True}))
    assert "report_artifacts.report_id = 'report-1'" in compiled
    assert "report_artifacts.tenant_id = 'tenant-1'" in compiled
    assert "report_artifacts.agency_id = 'agency-1'" in compiled
    assert "report_artifacts.user_id = 'user-1'" in compiled


@pytest.mark.asyncio
async def test_download_info_is_scoped_and_does_not_expose_credentials():
    item = _artifact(storage_provider="minio", public_url="https://cdn.example.test/board.pptx")
    db = FakeSession([item])

    response = await get_report_artifact_download(item.id, db, _user())

    assert response.success is True
    assert response.data["downloadUrl"] == "https://cdn.example.test/board.pptx"
    assert response.data["expiresInSeconds"] == 900
    assert "secret" not in str(response.data).lower()


def test_scope_clause_allows_admin_without_user_filter():
    assert _scope_clause(_user(role="admin")) is None
