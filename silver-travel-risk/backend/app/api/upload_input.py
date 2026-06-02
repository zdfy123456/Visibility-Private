"""Upload Input API — 纯文本 & Word 文件上传.

POST /api/upload-input
  - application/json: { "input_text": "..." }
  - multipart/form-data: file + optional file_name_override
"""

from __future__ import annotations

import os
import tempfile
from typing import Any

from fastapi import APIRouter, Depends, Request, UploadFile

from app.core.auth import get_current_user
from app.core.error_codes import ErrorCode
from app.core.errors import AppError
from app.core.file_validation import read_limited_upload, validate_magic_bytes
from app.core.logging import get_logger
from app.schemas.common import APIResponse
from app.schemas.input_schema import UploadInputRequest, UploadInputResponse
from app.services.word_parser import MAX_FILE_SIZE_MB, WordParserTool

router = APIRouter(prefix="/api", tags=["upload-input"])
logger = get_logger(__name__)

WORD_EXTENSIONS = {".docx", ".doc"}


def _validate_word_file(filename: str | None, content: bytes) -> None:
    if not filename:
        raise AppError(ErrorCode.FILE_TYPE_UNSUPPORTED, detail="未提供文件名")

    suffix = os.path.splitext(filename)[1].lower()
    if suffix not in WORD_EXTENSIONS:
        raise AppError(
            ErrorCode.FILE_TYPE_UNSUPPORTED,
            detail=f"不支持的文件类型: {suffix}，仅支持 .docx / .doc",
        )

    validate_magic_bytes(filename, content)


async def _parse_word_file(filename: str, content: bytes) -> dict[str, Any]:
    suffix = os.path.splitext(filename)[1].lower()
    tmp = tempfile.NamedTemporaryFile(suffix=suffix, delete=False)
    try:
        tmp.write(content)
        tmp.flush()
        tmp_path = tmp.name
    finally:
        tmp.close()

    try:
        result = await WordParserTool().execute(file_path=tmp_path)
        if not result.success:
            raise AppError(
                ErrorCode.FILE_PARSE_FAILED,
                detail=result.error or "文件解析失败",
            )
        return result.data
    finally:
        if os.path.exists(tmp_path):
            os.unlink(tmp_path)


@router.post("/upload-input")
async def upload_input(request: Request, user: dict = Depends(get_current_user)):
    """上传行程输入 (纯文本或 Word 文件).

    两种调用方式:
      1. JSON body:  {"input_text": "行程文本..."}   → Content-Type: application/json
      2. multipart:   file=@行程.docx                 → Content-Type: multipart/form-data

    返回统一的 { input_text, file_name, text_length, source } 结构。
    """
    content_type: str = request.headers.get("content-type", "")

    # ── 路径 1: JSON 纯文本 ──
    if "application/json" in content_type:
        try:
            payload = await request.json()
            body = UploadInputRequest.model_validate(payload)
        except Exception as e:
            raise AppError(
                ErrorCode.VALIDATION_ERROR,
                detail="请提供有效的 JSON 请求体: { \"input_text\": \"...\" }",
            ) from e
        if not body.input_text.strip():
            raise AppError(
                ErrorCode.VALIDATION_ERROR,
                detail="input_text 不能为空",
            )
        text = body.input_text.strip()
        logger.info("upload_input_text", text_length=len(text))
        return APIResponse(
            success=True,
            code="OK",
            message="文本接收成功",
            data=UploadInputResponse(
                input_text=text,
                file_name=None,
                text_length=len(text),
                source="text",
            ).model_dump(mode="json"),
        )

    # ── 路径 2: multipart 文件上传 ──
    if "multipart/form-data" in content_type:
        form = await request.form()
        file_field = form.get("file")
        if file_field is None or not hasattr(file_field, "filename"):
            raise AppError(
                ErrorCode.VALIDATION_ERROR,
                detail="请上传 Word 文件 (.docx / .doc)",
            )
        file: UploadFile = file_field  # type: ignore[assignment]
        override = form.get("file_name_override")
        filename: str = str(override) if override else (file.filename or "")
        content = await read_limited_upload(file, MAX_FILE_SIZE_MB)

        _validate_word_file(filename, content)
        parse_data = await _parse_word_file(filename, content)
        parsed_text = str(parse_data["raw_text"])

        logger.info("upload_input_file", filename=filename, text_length=len(parsed_text))
        return APIResponse(
            success=True,
            code="OK",
            message="文件解析成功",
            data=UploadInputResponse(
                input_text=parsed_text,
                file_name=filename,
                text_length=len(parsed_text),
                source="file",
            ).model_dump(mode="json"),
        )

    # ── 无有效输入 ──
    raise AppError(
        ErrorCode.VALIDATION_ERROR,
        detail="请使用 JSON 格式提供文本内容 (input_text) 或使用 multipart 上传 Word 文件 (.docx / .doc)",
    )
