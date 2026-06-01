"""Integration tests — POST /api/upload-input."""

from __future__ import annotations

import io

import pytest
from httpx import ASGITransport, AsyncClient

from app.core.auth import get_current_user
from app.main import app


@pytest.fixture
async def async_client():
    app.dependency_overrides[get_current_user] = lambda: {
        "user_id": "11111111-1111-1111-1111-111111111111",
        "email": "tester@example.com",
        "role": "user",
        "agency_id": None,
    }
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        yield client
    app.dependency_overrides.pop(get_current_user, None)


@pytest.mark.asyncio
async def test_upload_input_text_json(async_client: AsyncClient):
    """JSON body 纯文本模式 — 返回解析后文本."""
    resp = await async_client.post(
        "/api/upload-input",
        json={"input_text": "第1天: 北京出发, 乘高铁前往上海, 入住酒店"},
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["success"] is True
    assert body["data"]["input_text"] == "第1天: 北京出发, 乘高铁前往上海, 入住酒店"
    assert body["data"]["file_name"] is None
    assert body["data"]["source"] == "text"
    assert body["data"]["text_length"] > 0


@pytest.mark.asyncio
async def test_upload_input_text_empty(async_client: AsyncClient):
    """空文本或无有效输入 — 返回 422."""
    resp = await async_client.post(
        "/api/upload-input",
        json={"input_text": ""},
    )
    assert resp.status_code == 422


@pytest.mark.asyncio
async def test_upload_input_no_content(async_client: AsyncClient):
    """既无文本也无文件 — 返回 422."""
    resp = await async_client.post("/api/upload-input", json={})
    assert resp.status_code == 422


@pytest.mark.asyncio
async def test_upload_input_docx(async_client: AsyncClient):
    """上传有效 .docx 文件 — 返回解析后文本."""
    # 创建一个最小 valid .docx (ZIP 包含必要 XML)
    import zipfile

    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as zf:
        zf.writestr(
            "[Content_Types].xml",
            b'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            b'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
            b'<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
            b'<Default Extension="xml" ContentType="application/xml"/>'
            b'<Override PartName="/word/document.xml"'
            b' ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
            b"</Types>",
        )
        zf.writestr(
            "_rels/.rels",
            b'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            b'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            b'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
            b"</Relationships>",
        )
        zf.writestr(
            "word/document.xml",
            b'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            b'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
            b"<w:body>"
            b"<w:p><w:r><w:t>Day 1: Arrival in Beijing</w:t></w:r></w:p>"
            b"<w:p><w:r><w:t>Day 2: Great Wall visit</w:t></w:r></w:p>"
            b"</w:body>"
            b"</w:document>",
        )

    resp = await async_client.post(
        "/api/upload-input",
        files={"file": ("itinerary.docx", buf.getvalue(),
              "application/vnd.openxmlformats-officedocument.wordprocessingml.document")},
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["success"] is True
    assert "Day 1" in body["data"]["input_text"]
    assert "Day 2" in body["data"]["input_text"]
    assert body["data"]["file_name"] == "itinerary.docx"
    assert body["data"]["source"] == "file"


@pytest.mark.asyncio
async def test_upload_input_invalid_file_type(async_client: AsyncClient):
    """上传不支持的文件类型 — 返回 400."""
    resp = await async_client.post(
        "/api/upload-input",
        files={"file": ("image.png", b"fake png data", "image/png")},
    )
    assert resp.status_code == 400
    body = resp.json()
    assert body["success"] is False
    assert body["code"] == "FILE_TYPE_UNSUPPORTED"


@pytest.mark.asyncio
async def test_upload_input_file_too_large(async_client: AsyncClient):
    """上传超大文件 — 返回 413."""
    big_data = b"x" * (6 * 1024 * 1024)  # 6MB > 5MB limit
    resp = await async_client.post(
        "/api/upload-input",
        files={"file": ("big.docx", big_data,
              "application/vnd.openxmlformats-officedocument.wordprocessingml.document")},
    )
    assert resp.status_code == 413
    body = resp.json()
    assert body["success"] is False
    assert body["code"] == "FILE_TOO_LARGE"


@pytest.mark.asyncio
async def test_upload_input_empty_docx(async_client: AsyncClient):
    """上传空 .docx — 返回文件解析错误."""
    import zipfile

    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as zf:
        zf.writestr(
            "[Content_Types].xml",
            b'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            b'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
            b'<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
            b'<Default Extension="xml" ContentType="application/xml"/>'
            b'<Override PartName="/word/document.xml"'
            b' ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
            b"</Types>",
        )
        zf.writestr(
            "_rels/.rels",
            b'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            b'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            b'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
            b"</Relationships>",
        )
        zf.writestr(
            "word/document.xml",
            b'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            b'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
            b"<w:body>"
            b"</w:body>"
            b"</w:document>",
        )

    resp = await async_client.post(
        "/api/upload-input",
        files={"file": ("empty.docx", buf.getvalue(),
              "application/vnd.openxmlformats-officedocument.wordprocessingml.document")},
    )
    assert resp.status_code == 422
    body = resp.json()
    assert body["success"] is False


@pytest.mark.asyncio
async def test_upload_input_file_with_override_name(async_client: AsyncClient):
    """通过 file_name_override 指定文件名."""
    import zipfile

    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as zf:
        zf.writestr(
            "[Content_Types].xml",
            b'<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
            b'<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
            b'<Default Extension="xml" ContentType="application/xml"/>'
            b'<Override PartName="/word/document.xml"'
            b' ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
            b"</Types>",
        )
        zf.writestr(
            "_rels/.rels",
            b'<?xml version="1.0"?>'
            b'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            b'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
            b"</Relationships>",
        )
        zf.writestr(
            "word/document.xml",
            b'<?xml version="1.0"?>'
            b'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
            b"<w:body><w:p><w:r><w:t>Hello</w:t></w:r></w:p></w:body>"
            b"</w:document>",
        )

    resp = await async_client.post(
        "/api/upload-input",
        files={"file": ("original.docx", buf.getvalue(),
              "application/vnd.openxmlformats-officedocument.wordprocessingml.document")},
        data={"file_name_override": "custom_name.docx"},
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["data"]["file_name"] == "custom_name.docx"
