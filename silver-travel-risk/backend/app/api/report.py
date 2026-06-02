"""Report API."""
import uuid

from fastapi import APIRouter, Depends, Request
from fastapi.responses import HTMLResponse, PlainTextResponse, Response
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.auth import get_current_user
from app.core.error_codes import ErrorCode
from app.core.errors import AppError
from app.core.ownership import get_owned_by_id, is_admin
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
    generated_at: str
    format: str = "json"
    report_title: str | None = None
    framework_name: str | None = None
    sri: dict | None = None

def _owns_itinerary(item: Itinerary, user: dict) -> bool:
    return bool(
        is_admin(user)
        or str(item.user_id) == user.get("user_id")
        or (user.get("agency_id") and str(item.agency_id) == user.get("agency_id"))
    )


def _risk_result_from_report(item: Itinerary) -> dict:
    r = item.risk_report
    if r is None:
        raise AppError(ErrorCode.NOT_FOUND, detail=f"Report not found for itinerary {item.id}")
    return {
        "risk_level": r.risk_level,
        "overall_score": r.overall_score,
        "dimension_scores": r.dimension_scores or {},
        "triggered_kill_rules": r.triggered_kill_rules or [],
        "stacking_risks": r.stacking_risks or [],
        "fix_suggestions": r.fix_suggestions or [],
        "worst_case_warnings": r.worst_case_warnings or [],
        "unsellable_segments": r.unsellable_segments or [],
    }


async def _render_generated_report(item: Itinerary, formats: list[str] | None = None) -> dict:
    rt = ReportGeneratorTool()
    res = await rt.execute(
        risk_result=_risk_result_from_report(item),
        structured_data=item.structured_data or {},
        itinerary_id=str(item.id),
        original_filename=item.original_filename or "",
        formats=formats,
    )
    if not res.success:
        raise AppError(ErrorCode.INTERNAL_ERROR, detail=res.error or "Report generation failed")
    return res.data


@router.get("/report/generate/{itinerary_id}")
async def get_report_generate(
    itinerary_id: uuid.UUID,
    format: str = "json",
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    """生成风险评估报告 — 支持 json / html / markdown / pdf 四种格式."""
    from app.models.itinerary import Itinerary
    item = await get_owned_by_id(db, Itinerary, itinerary_id, user)
    if item:
        await db.refresh(item, ["risk_report"])
    if not item or not item.risk_report:
        raise AppError(ErrorCode.NOT_FOUND,
                       detail=f"Report not found for itinerary {itinerary_id}")

    formats = ["json", format] if format in {"html", "markdown", "pdf"} else ["json"]
    generated = await _render_generated_report(item, formats=formats)
    report_json = generated["report_json"]

    if format == "html":
        html_response = HTMLResponse(generated["report_html"])
        html_response.headers["Content-Security-Policy"] = "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'"
        html_response.headers["X-Content-Type-Options"] = "nosniff"
        return html_response

    if format == "markdown":
        md = generated.get("report_markdown", "# Report Not Available")
        return PlainTextResponse(md, media_type="text/markdown; charset=utf-8")

    if format == "pdf":
        pdf_response = Response(generated["report_pdf"], media_type="application/pdf")
        pdf_response.headers["Content-Disposition"] = f'attachment; filename="report-{item.id}.pdf"'
        pdf_response.headers["X-Content-Type-Options"] = "nosniff"
        return pdf_response

    return APIResponse(success=True, code="OK", data=report_json)


@router.get("/report/{itinerary_id}")
async def get_report_json(
    itinerary_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    from app.models.itinerary import Itinerary
    result = await db.execute(
        select(Itinerary).options(selectinload(Itinerary.risk_report)).where(Itinerary.id == itinerary_id)
    )
    item = result.scalar_one_or_none()
    if item and not _owns_itinerary(item, user):
        item = None
    if not item or not item.risk_report:
        raise AppError(ErrorCode.NOT_FOUND,
                       detail=f"Report not found for itinerary {itinerary_id}")
    generated = await _render_generated_report(item, formats=["json"])
    report_json = generated["report_json"]
    return APIResponse(success=True, code="OK", data=report_json)


@router.get("/report/{itinerary_id}/html", response_class=HTMLResponse)
async def get_report_html(
    itinerary_id: uuid.UUID,
    request: Request,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    from app.models.itinerary import Itinerary
    result = await db.execute(
        select(Itinerary).options(selectinload(Itinerary.risk_report)).where(Itinerary.id == itinerary_id)
    )
    item = result.scalar_one_or_none()
    if item and not _owns_itinerary(item, user):
        item = None
    if not item or not item.risk_report:
        return HTMLResponse("<h1>Not Found</h1>", status_code=404)
    generated = await _render_generated_report(item, formats=["json", "html"])
    response = HTMLResponse(generated["report_html"])
    response.headers["Content-Security-Policy"] = "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'"
    response.headers["X-Content-Type-Options"] = "nosniff"
    return response


@router.get("/report/{itinerary_id}/pdf")
async def get_report_pdf(
    itinerary_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    from app.models.itinerary import Itinerary
    result = await db.execute(
        select(Itinerary).options(selectinload(Itinerary.risk_report)).where(Itinerary.id == itinerary_id)
    )
    item = result.scalar_one_or_none()
    if item and not _owns_itinerary(item, user):
        item = None
    if not item or not item.risk_report:
        raise AppError(ErrorCode.NOT_FOUND,
                       detail=f"Report not found for itinerary {itinerary_id}")

    res = await _render_generated_report(item, formats=["json", "pdf"])
    response = Response(res["report_pdf"], media_type="application/pdf")
    response.headers["Content-Disposition"] = f'attachment; filename="report-{item.id}.pdf"'
    response.headers["X-Content-Type-Options"] = "nosniff"
    return response
