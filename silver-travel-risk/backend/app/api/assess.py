"""Assess API - trigger and view risk assessments."""
import json, os, tempfile, uuid

from fastapi import APIRouter, Depends, File, Form, UploadFile
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.database import get_db
from app.db import crud
from app.models.itinerary import Itinerary
from app.models.report import RiskReport
from app.schemas.common import APIResponse
from app.services.document_parser import DocumentParserTool
from app.services.llm_extractor import LLMExtractorTool
from app.services.report_generator import ReportGeneratorTool
from app.engine.assessor import RiskAssessor
from app.engine.rule_loader import RuleLoader
from app.agent.safety import strip_pii
from app.agent.langgraph_workflow import create_assessment_workflow
from app.core.logging import get_logger
from app.config import settings

logger = get_logger(__name__)

router = APIRouter(prefix="/api", tags=["risk-analysis"])


class RiskAnalysisRequest(BaseModel):
    itinerary_id: str = Field(..., description="行程 UUID")
    enable_enhanced_analysis: bool = Field(default=False)


class RiskAnalysisResponse(BaseModel):
    itinerary_id: str
    risk_level: str
    overall_score: float
    dimension_scores: dict
    triggered_kill_rules: list[dict]
    stacking_risks: list[dict]
    fix_suggestions: list[dict]
    summary_text: str
    pipeline_trace: list[dict] = []


async def _run_pipeline(raw_text: str, health_tags: list, db: AsyncSession,
                        itinerary: Itinerary = None) -> dict:
    llm = LLMExtractorTool(api_key=settings.DASHSCOPE_API_KEY, model=settings.DASHSCOPE_MODEL)
    lr = await llm.execute(raw_text=raw_text, health_tags=health_tags)
    if not lr.success:
        return {"success": False, "error": f"LLM extraction failed: {lr.error}"}
    structured = lr.data
    if itinerary:
        itinerary.structured_data = structured
        itinerary.status = "processing"
        await db.commit()
    rule_loader = RuleLoader(rules_path="data/rules.yaml")
    assessor = RiskAssessor(rule_loader=rule_loader)
    risk = assessor.assess(structured_data=structured, health_tags=health_tags)
    risk_dict = risk if isinstance(risk, dict) else risk.data
    rpt_tool = ReportGeneratorTool()
    rr = await rpt_tool.execute(risk_result=risk_dict, structured_data=structured,
                                 itinerary_id=str(itinerary.id) if itinerary else "")
    rj = rr.data["report_json"]
    report = RiskReport(
        itinerary_id=itinerary.id if itinerary else None,
        risk_level=rj["risk_level"], overall_score=rj["overall_score"],
        dimension_scores=rj["dimension_scores"],
        triggered_kill_rules=rj.get("triggered_kill_rules", []),
        stacking_risks=rj.get("stacking_risks", []),
        fix_suggestions=rj.get("fix_suggestions", []),
        summary_text=rj.get("summary_text", ""))
    db.add(report)
    if itinerary:
        itinerary.status = "completed"
    await db.commit()
    return {"success": True, "data": {
        "itinerary_id": str(itinerary.id) if itinerary else "",
        "risk_level": rj["risk_level"], "overall_score": rj["overall_score"],
        "dimension_scores": rj["dimension_scores"],
        "triggered_kill_rules": rj.get("triggered_kill_rules", []),
        "stacking_risks": rj.get("stacking_risks", []),
        "fix_suggestions": rj.get("fix_suggestions", []),
        "summary_text": rj.get("summary_text", "")}}


@router.post("/risk-analysis/{itinerary_id}")
async def trigger_assessment(itinerary_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    item = await crud.get_by_id(db, Itinerary, itinerary_id)
    if not item:
        return APIResponse(success=False, error="Itinerary not found")
    if not item.raw_text:
        return APIResponse(success=False, error="Itinerary has no parsed content")
    result = await _run_pipeline(raw_text=item.raw_text, health_tags=item.health_tags or [], db=db, itinerary=item)
    if not result["success"]:
        return APIResponse(success=False, error=result["error"])
    return APIResponse(success=True, data=result["data"])


@router.post("/risk-analysis/upload-and-assess")
async def upload_and_assess(file: UploadFile = File(...), age_group: str = Form(default=""),
                             health_tags: str = Form(default="[]"), db: AsyncSession = Depends(get_db)):
    try:
        health_list = json.loads(health_tags) if health_tags else []
    except json.JSONDecodeError:
        health_list = []
    suffix = os.path.splitext(file.filename or "")[1].lower()
    if suffix not in (".docx", ".pdf"):
        return APIResponse(success=False, error=f"Unsupported file type: {suffix}")
    content = await file.read()
    if len(content) > settings.MAX_FILE_SIZE_MB * 1024 * 1024:
        return APIResponse(success=False, error="File too large")
    with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp:
        tmp.write(content); tmp_path = tmp.name
    try:
        parser = DocumentParserTool()
        pr = await parser.execute(file_path=tmp_path)
        if not pr.success:
            return APIResponse(success=False, error=pr.error)
        raw_text = strip_pii(pr.data["raw_text"])
        itinerary = Itinerary(original_filename=file.filename, raw_text=raw_text,
                               age_group=age_group or None, health_tags=health_list, status="uploaded")
        itinerary = await crud.create(db, itinerary)
        result = await _run_pipeline(raw_text=raw_text, health_tags=health_list, db=db, itinerary=itinerary)
        if not result["success"]:
            return APIResponse(success=False, error=result["error"])
        return APIResponse(success=True, data=result["data"])
    finally:
        if os.path.exists(tmp_path): os.unlink(tmp_path)


@router.get("/risk-analysis/{itinerary_id}")
async def get_assessment(itinerary_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    item = await crud.get_by_id(db, Itinerary, itinerary_id)
    if not item or not item.risk_report:
        return APIResponse(success=False, error="Assessment not found")
    r = item.risk_report
    return APIResponse(success=True, data={
        "itinerary_id": str(item.id), "risk_level": r.risk_level,
        "overall_score": r.overall_score, "dimension_scores": r.dimension_scores,
        "triggered_kill_rules": r.triggered_kill_rules or [],
        "stacking_risks": r.stacking_risks or [],
        "fix_suggestions": r.fix_suggestions or [],
        "summary_text": r.summary_text or ""})
