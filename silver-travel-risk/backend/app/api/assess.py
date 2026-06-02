"""Assess API - trigger and view risk assessments.

错误处理: 所有业务错误通过 raise AppError(ErrorCode.X) 抛出,
由 main.py 的 app_error_handler 统一转换为 JSON 响应。

编排器选择:
  - orchestrator=langgraph → LangGraphOrchestrator (StateGraph, 6 节点 + 条件边)
  - orchestrator=legacy    → application assessment service 原始顺序执行
  通过 agent_config.yaml 的 orchestrator.engine 或环境变量 ORCHESTRATOR 控制.
"""
import json
import os
import tempfile
import uuid
from typing import cast

from fastapi import APIRouter, Depends, File, Form, UploadFile
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.agent.safety import strip_pii_with_audit
from app.application.assessment.events import log_pii_audit as _log_pii_audit
from app.application.assessment.service import select_assessment_pipeline
from app.config import settings
from app.core.auth import get_current_user
from app.core.error_codes import ErrorCode
from app.core.errors import AppError
from app.core.file_validation import read_limited_upload, validate_magic_bytes
from app.core.logging import get_logger
from app.core.ownership import assign_owner, get_owned_by_id
from app.db import crud
from app.db.database import get_db
from app.models.itinerary import Itinerary
from app.schemas.common import APIResponse
from app.services.document_parser import DocumentParserTool

logger = get_logger(__name__)

router = APIRouter(prefix="/api", tags=["risk-analysis"])


@router.post("/risk-analysis/upload-and-assess")
async def upload_and_assess(file: UploadFile = File(...), age_group: str = Form(default=""),
                             health_tags: str = Form(default="[]"), db: AsyncSession = Depends(get_db),
                             user: dict = Depends(get_current_user)):
    try:
        health_list = json.loads(health_tags) if health_tags else []
    except json.JSONDecodeError:
        health_list = []

    suffix = os.path.splitext(file.filename or "")[1].lower()
    if suffix not in (".docx", ".pdf", ".txt"):
        raise AppError(ErrorCode.FILE_TYPE_UNSUPPORTED, detail=f"不支持的文件类型: {suffix}")

    content = await read_limited_upload(file, settings.MAX_FILE_SIZE_MB)
    validate_magic_bytes(file.filename or "", content)

    tmp_path = ""
    # 纯文本文件直接读取, 不走文档解析器
    if suffix == ".txt":
        raw_text = content.decode("utf-8", errors="replace").strip()
        if not raw_text:
            raise AppError(ErrorCode.FILE_EMPTY, detail="文本内容为空")
        raw_text, pii_audit = strip_pii_with_audit(
            raw_text,
            user_id=user.get("user_id", ""),
            user_email=user.get("email", ""),
        )
    else:
        with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp:
            tmp.write(content)
            tmp_path = tmp.name
        try:
            parser = DocumentParserTool()
            pr = await parser.execute(file_path=tmp_path)
            if not pr.success:
                raise AppError(ErrorCode.FILE_PARSE_FAILED, detail=pr.error or "文档解析失败")
            raw_text, pii_audit = strip_pii_with_audit(
                pr.data["raw_text"],
                user_id=user.get("user_id", ""),
                user_email=user.get("email", ""),
            )
        except AppError:
            raise
        except Exception as e:
            raise AppError(ErrorCode.FILE_PARSE_FAILED, detail=str(e), cause=e) from e

    # ── 共享: PII 审计 / 行程持久化 / 流水线 ──
    if pii_audit.total_replacements > 0:
        logger.info("pii_stripped_upload",
                     filename=file.filename,
                     replacements=pii_audit.total_replacements,
                     patterns=pii_audit.patterns_triggered)

    itinerary = Itinerary(original_filename=file.filename, raw_text=raw_text,
                           age_group=age_group or None, health_tags=health_list, status="uploaded")
    assign_owner(itinerary, user)
    itinerary = cast(Itinerary, await crud.create(db, itinerary))

    config, pipeline_fn = select_assessment_pipeline()
    logger.info("upload_assess_pipeline_start",
                itinerary_id=str(itinerary.id),
                orchestrator=config.orchestrator)

    try:
        result = await pipeline_fn(
            raw_text=raw_text,
            health_tags=health_list,
            db=db,
            itinerary=itinerary,
            original_filename=file.filename or "",
            user=user,
        )
        return APIResponse(success=True, code="OK", message="评估完成", data=result["data"])
    except AppError:
        raise
    except Exception as e:
        raise AppError(ErrorCode.RISK_ASSESSMENT_FAILED, detail=str(e), cause=e) from e
    finally:
        if tmp_path and os.path.exists(tmp_path):
            os.unlink(tmp_path)


@router.post("/risk-analysis/{itinerary_id}")
async def trigger_assessment(itinerary_id: uuid.UUID, db: AsyncSession = Depends(get_db), user: dict = Depends(get_current_user)):
    item = await get_owned_by_id(db, Itinerary, itinerary_id, user)
    if not item:
        raise AppError(ErrorCode.NOT_FOUND, detail=f"Itinerary {itinerary_id} not found")
    if not item.raw_text:
        raise AppError(ErrorCode.FILE_EMPTY, detail="Itinerary has no parsed content — upload first")

    raw_text, pii_audit = strip_pii_with_audit(
        item.raw_text or "",
        itinerary_id=str(itinerary_id),
        user_id=user.get("user_id", ""),
        user_email=user.get("email", ""),
    )
    if pii_audit.total_replacements > 0:
        await _log_pii_audit(db, pii_audit)
        logger.info("pii_stripped",
                     itinerary_id=str(itinerary_id),
                     replacements=pii_audit.total_replacements,
                     patterns=pii_audit.patterns_triggered)
    config, pipeline_fn = select_assessment_pipeline()
    logger.info("assess_pipeline_start",
                itinerary_id=str(itinerary_id),
                orchestrator=config.orchestrator)

    try:
        result = await pipeline_fn(
            raw_text=raw_text,
            health_tags=item.health_tags or [],
            db=db,
            itinerary=item,
            original_filename=item.original_filename or "",
            user=user,
        )
    except AppError:
        raise
    except Exception as e:
        raise AppError(ErrorCode.RISK_ASSESSMENT_FAILED, detail=str(e), cause=e) from e

    return APIResponse(success=True, code="OK", message="评估完成", data=result["data"])


@router.get("/risk-analysis/{itinerary_id}")
async def get_assessment(itinerary_id: uuid.UUID, db: AsyncSession = Depends(get_db), user: dict = Depends(get_current_user)):
    from app.models.itinerary import Itinerary
    result = await db.execute(
        select(Itinerary).options(selectinload(Itinerary.risk_report)).where(Itinerary.id == itinerary_id)
    )
    item = result.scalar_one_or_none()
    if item and user.get("role") != "admin" and str(item.user_id) != user.get("user_id") and (
        not user.get("agency_id") or str(item.agency_id) != user.get("agency_id")
    ):
        item = None
    if not item or not item.risk_report:
        raise AppError(ErrorCode.NOT_FOUND,
                       detail=f"Assessment not found for itinerary {itinerary_id}")

    r = item.risk_report
    return APIResponse(success=True, code="OK", data={
        "itinerary_id": str(item.id), "risk_level": r.risk_level,
        "overall_score": r.overall_score, "dimension_scores": r.dimension_scores,
        "triggered_kill_rules": r.triggered_kill_rules or [],
        "stacking_risks": r.stacking_risks or [],
        "fix_suggestions": r.fix_suggestions or [],
        "summary_text": r.summary_text or ""})
