"""Upload size and magic-byte validation."""

from __future__ import annotations

from fastapi import UploadFile

from app.core.error_codes import ErrorCode
from app.core.errors import AppError

CHUNK_SIZE = 1024 * 1024
DOC_MAGIC = b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1"


async def read_limited_upload(file: UploadFile, max_mb: int) -> bytes:
    max_bytes = max_mb * 1024 * 1024
    chunks: list[bytes] = []
    total = 0
    while True:
        chunk = await file.read(CHUNK_SIZE)
        if not chunk:
            break
        total += len(chunk)
        if total > max_bytes:
            raise AppError(ErrorCode.FILE_TOO_LARGE, detail=f"文件大小超出上限 {max_mb}MB")
        chunks.append(chunk)
    return b"".join(chunks)


def validate_magic_bytes(filename: str, content: bytes) -> None:
    lower = filename.lower()
    if lower.endswith(".pdf"):
        if not content.startswith(b"%PDF-"):
            raise AppError(ErrorCode.FILE_TYPE_UNSUPPORTED, detail="PDF 文件头不匹配")
        return
    if lower.endswith(".docx"):
        if not content.startswith(b"PK\x03\x04"):
            raise AppError(ErrorCode.FILE_TYPE_UNSUPPORTED, detail="DOCX 文件头不匹配")
        return
    if lower.endswith(".doc"):
        if not content.startswith(DOC_MAGIC):
            raise AppError(ErrorCode.FILE_TYPE_UNSUPPORTED, detail="DOC 文件头不匹配")
        return
    if lower.endswith(".txt"):
        if b"\x00" in content[:4096]:
            raise AppError(ErrorCode.FILE_TYPE_UNSUPPORTED, detail="TXT 文件内容疑似二进制")
