"""Report API."""
import uuid

from fastapi import APIRouter, Depends, Request
from fastapi.responses import HTMLResponse, PlainTextResponse
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.error_codes import ErrorCode
from app.core.errors import AppError
from app.db import crud
from app.db.database import get_db
from app.models.itinerary import Itinerary
from app.schemas.common import APIResponse
from app.services.report_generator import ReportGeneratorTool

router = APIRouter(prefix="/api", tags=["report"])


class ReportResponse(BaseModel):
    itinerary_id: str
    trip_name: str
    total_days: int
    risk_level: str
    overall_score: float
    dimension_scores: dict
    triggered_kill_rules: list[dict]
    stacking_risks: list[dict]
    fix_suggestions: list[dict]
    worst_case_warnings: list[dict]
    unsellable_segments: list[dict]
    summary_text: str
    format: str
    generated_at: str


DL = {"physical":"体力风险","medical":"医疗风险","dignity":"尊严风险","liability":"责任风险","experience":"体验风险"}


@router.get("/report/generate/{itinerary_id}")
async def get_report_generate(
    itinerary_id: uuid.UUID,
    format: str = "json",
    db: AsyncSession = Depends(get_db),
):
    """生成风险评估报告 — 支持 json / html / markdown 三种格式."""
    item = await crud.get_by_id(db, Itinerary, itinerary_id)
    if not item or not item.risk_report:
        raise AppError(ErrorCode.NOT_FOUND,
                       detail=f"Report not found for itinerary {itinerary_id}")

    r = item.risk_report
    sd = item.structured_data or {}

    risk_result = {
        "risk_level": r.risk_level,
        "overall_score": r.overall_score,
        "dimension_scores": r.dimension_scores or {},
        "triggered_kill_rules": r.triggered_kill_rules or [],
        "stacking_risks": r.stacking_risks or [],
        "fix_suggestions": r.fix_suggestions or [],
        "worst_case_warnings": r.worst_case_warnings or [],
        "unsellable_segments": r.unsellable_segments or [],
    }

    if format == "html":
        rt = ReportGeneratorTool()
        res = await rt.execute(risk_result=risk_result, structured_data=sd,
                               itinerary_id=str(item.id),
                               original_filename=item.original_filename or "")
        return HTMLResponse(res.data["report_html"])

    if format == "markdown":
        rt = ReportGeneratorTool()
        res = await rt.execute(risk_result=risk_result, structured_data=sd,
                               itinerary_id=str(item.id),
                               original_filename=item.original_filename or "")
        md = res.data.get("report_markdown", "# Report Not Available")
        return PlainTextResponse(md, media_type="text/markdown; charset=utf-8")

    return APIResponse(success=True, code="OK", data=ReportResponse(
        itinerary_id=str(item.id),
        trip_name=sd.get("trip_name", item.original_filename or ""),
        total_days=sd.get("total_days", 0),
        risk_level=r.risk_level,
        overall_score=r.overall_score,
        dimension_scores=r.dimension_scores or {},
        triggered_kill_rules=r.triggered_kill_rules or [],
        stacking_risks=r.stacking_risks or [],
        fix_suggestions=r.fix_suggestions or [],
        worst_case_warnings=r.worst_case_warnings or [],
        unsellable_segments=r.unsellable_segments or [],
        summary_text=r.summary_text or "",
        format=format,
        generated_at=r.created_at.isoformat() if r.created_at else "",
    ).model_dump(mode="json"))


# Legacy route kept for backward compatibility
@router.get("/report/{itinerary_id}")
async def get_report_json_legacy(itinerary_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    item = await crud.get_by_id(db, Itinerary, itinerary_id)
    if not item or not item.risk_report:
        raise AppError(ErrorCode.NOT_FOUND,
                       detail=f"Report not found for itinerary {itinerary_id}")
    r = item.risk_report; sd = item.structured_data or {}
    return APIResponse(success=True, code="OK", data={
        "itinerary_id": str(item.id), "trip_name": sd.get("trip_name", item.original_filename or ""),
        "total_days": sd.get("total_days", 0), "risk_level": r.risk_level,
        "overall_score": r.overall_score, "dimension_scores": r.dimension_scores or {},
        "triggered_kill_rules": r.triggered_kill_rules or [], "stacking_risks": r.stacking_risks or [],
        "fix_suggestions": r.fix_suggestions or [], "worst_case_warnings": r.worst_case_warnings or [],
        "unsellable_segments": r.unsellable_segments or [], "summary_text": r.summary_text or "",
        "generated_at": r.created_at.isoformat() if r.created_at else ""})


@router.get("/report/{itinerary_id}/html", response_class=HTMLResponse)
async def get_report_html(itinerary_id: uuid.UUID, request: Request, db: AsyncSession = Depends(get_db)):
    item = await crud.get_by_id(db, Itinerary, itinerary_id)
    if not item or not item.risk_report:
        return HTMLResponse("<h1>Not Found</h1>", status_code=404)
    r = item.risk_report; level = r.risk_level or ""; score = r.overall_score or 0
    dims = r.dimension_scores or {}; kills = r.triggered_kill_rules or []; fixes = r.fix_suggestions or []
    trip = (item.structured_data or {}).get("trip_name", item.original_filename or "")
    bars = ""
    for k in ["physical","medical","dignity","liability","experience"]:
        val = int(dims.get(k, 0)); c = "#16a34a" if val < 20 else ("#d97706" if val < 50 else "#dc2626")
        bars += f'<div style="margin-bottom:8px"><div style="display:flex;justify-content:space-between"><span>{DL[k]}</span><span>{val}/100</span></div><div style="background:#e5e7eb;border-radius:4px;height:8px"><div style="width:{val}%;background:{c};border-radius:4px;height:8px"></div></div></div>'
    kh = ""
    if kills: kh = '<h2 style="color:#dc2626">一票否决规则</h2><ul>' + "".join(f"<li><strong>{k.get('rule_id','')}</strong>: {k.get('reason','')}</li>" for k in kills) + "</ul>"
    fh = ""
    if fixes: fh = '<h2>改进建议</h2><ul>' + "".join(f"<li>{f.get('suggestion','')}</li>" for f in fixes) + "</ul>"
    return HTMLResponse(f'<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><title>Report - {trip}</title></head><body style="font-family:-apple-system,sans-serif;max-width:800px;margin:40px auto;padding:0 20px"><h1>银发行程风险评估报告</h1><p><strong>行程：</strong>{trip}</p><h2>评估结果</h2><p><strong>风险等级：</strong><span style="font-size:24px">{level}</span></p><p><strong>总分：</strong>{score}/100</p>{bars}{kh}{fh}<h2>风险摘要</h2><p>{r.summary_text or ""}</p><hr><p style="color:#9ca3af">银发行程风险裁判系统 - AI 辅助评估，仅供参考</p></body></html>')
