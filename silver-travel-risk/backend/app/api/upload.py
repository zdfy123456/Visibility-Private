"""Upload API."""
import json
import os
import tempfile
import uuid

from fastapi import APIRouter, Depends, File, Form, UploadFile
from pydantic import BaseModel, Field
from sqlalchemy import desc
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.core.error_codes import ErrorCode
from app.core.errors import AppError
from app.core.logging import get_logger
from app.db import crud
from app.db.database import get_db
from app.models.itinerary import Itinerary
from app.schemas.common import APIResponse
from app.schemas.itinerary import ItineraryResponse
from app.services.document_parser import DocumentParserTool

router = APIRouter(prefix="/api", tags=["upload"])
logger = get_logger(__name__)


class UploadResponse(BaseModel):
    itinerary_id: str = Field(..., description="行程 UUID")
    status: str
    original_filename: str
    text_length: int = 0
    ocr_used: bool = False


@router.post("/upload")
async def upload_file(
    file: UploadFile = File(...),
    age_group: str = Form(default=""),
    health_tags: str = Form(default="[]"),
    ocr_enabled: bool = Form(default=True),
    db: AsyncSession = Depends(get_db),
):
    try:
        health_list = json.loads(health_tags) if health_tags else []
    except json.JSONDecodeError:
        health_list = []

    suffix = os.path.splitext(file.filename or "")[1].lower()
    if suffix not in (".docx", ".pdf"):
        raise AppError(ErrorCode.FILE_TYPE_UNSUPPORTED,
                       detail=f"不支持的文件类型: {suffix}")

    content_b = await file.read()
    if len(content_b) > settings.MAX_FILE_SIZE_MB * 1024 * 1024:
        raise AppError(ErrorCode.FILE_TOO_LARGE,
                       detail=f"文件大小超出上限 {settings.MAX_FILE_SIZE_MB}MB")

    tmp = tempfile.NamedTemporaryFile(suffix=suffix, delete=False)
    tmp.write(content_b)
    tmp.flush()
    tmp_path = tmp.name
    tmp.close()
    try:
        pr = await DocumentParserTool().execute(file_path=tmp_path, use_ocr=ocr_enabled)
        if not pr.success:
            raise AppError(ErrorCode.FILE_PARSE_FAILED, detail=pr.error or "未知解析错误")
        it = Itinerary(
            original_filename=file.filename,
            raw_text=pr.data["raw_text"],
            age_group=age_group or None,
            health_tags=health_list,
            status="uploaded")
        it = await crud.create(db, it)
        logger.info("upload_success",
                    itinerary_id=str(it.id),
                    filename=file.filename,
                    text_length=len(pr.data["raw_text"]),
                    ocr_used=pr.metadata.get("ocr_used", False))
        return APIResponse(success=True, code="OK", message="上传成功", data=UploadResponse(
            itinerary_id=str(it.id),
            status=it.status,
            original_filename=file.filename or "",
            text_length=len(pr.data["raw_text"]),
            ocr_used=pr.metadata.get("ocr_used", False),
        ).model_dump(mode="json"))
    finally:
        if os.path.exists(tmp_path):
            os.unlink(tmp_path)


@router.get("/itineraries")
async def list_itineraries(page: int = 1, limit: int = 20, db: AsyncSession = Depends(get_db)):
    items, total = await crud.list_all(db, Itinerary, page=page, limit=limit, order_by=desc(Itinerary.created_at))
    return APIResponse(success=True, code="OK", data={
        "items": [ItineraryResponse.model_validate(i).model_dump(mode="json") for i in items],
        "meta": {"page": page, "limit": limit, "total": total},
    })


@router.get("/itineraries/{itinerary_id}")
async def get_itinerary(itinerary_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    item = await crud.get_by_id(db, Itinerary, itinerary_id)
    if not item:
        raise AppError(ErrorCode.NOT_FOUND, detail=f"Itinerary {itinerary_id} not found")
    return APIResponse(success=True, code="OK", data=ItineraryResponse.model_validate(item).model_dump(mode="json"))


@router.delete("/itineraries/{itinerary_id}")
async def delete_itinerary(itinerary_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    ok = await crud.delete(db, Itinerary, itinerary_id)
    if not ok:
        raise AppError(ErrorCode.NOT_FOUND, detail=f"Itinerary {itinerary_id} not found")
    return APIResponse(success=True, code="OK", data={"deleted": True})
