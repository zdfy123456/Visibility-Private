"""Deploy API routes, DB persistence, and frontend hardening."""
import os, uuid as _uuid

SCRIPT_DIR = os.path.dirname(__file__)
BACKEND = os.path.join(SCRIPT_DIR, "..", "backend")
FRONTEND = os.path.join(SCRIPT_DIR, "..", "frontend")

files = {}

# ---- api/upload.py ----
files[os.path.join(BACKEND, "app", "api", "upload.py")] = """'''Upload API — file upload + itinerary CRUD.'''
import json, os, tempfile, uuid
from fastapi import APIRouter, Depends, File, Form, UploadFile
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import desc
from app.db.database import get_db
from app.db import crud
from app.models.itinerary import Itinerary
from app.schemas.common import APIResponse
from app.schemas.itinerary import ItineraryResponse
from app.services.document_parser import DocumentParserTool
from app.config import settings

router = APIRouter(prefix="/api", tags=["upload"])


@router.post("/upload")
async def upload_file(
    file: UploadFile = File(...),
    age_group: str = Form(default=""),
    health_tags: str = Form(default="[]"),
    db: AsyncSession = Depends(get_db),
):
    try:
        health_list = json.loads(health_tags) if health_tags else []
    except json.JSONDecodeError:
        health_list = []

    suffix = os.path.splitext(file.filename or "")[1].lower()
    if suffix not in (".docx", ".pdf"):
        return APIResponse(success=False, error=f"不支持的文件类型: {suffix}")

    content = await file.read()
    if len(content) > settings.MAX_FILE_SIZE_MB * 1024 * 1024:
        return APIResponse(success=False, error=f"文件大小超过限制")

    with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp:
        tmp.write(content)
        tmp_path = tmp.name

    try:
        parser = DocumentParserTool()
        pr = await parser.execute(file_path=tmp_path)
        if not pr.success:
            return APIResponse(success=False, error=pr.error)

        itinerary = Itinerary(
            original_filename=file.filename,
            raw_text=pr.data["raw_text"],
            age_group=age_group or None,
            health_tags=health_list,
            status="uploaded",
        )
        itinerary = await crud.create(db, itinerary)
        return APIResponse(success=True, data={
            "itinerary_id": str(itinerary.id), "status": itinerary.status})
    finally:
        if os.path.exists(tmp_path):
            os.unlink(tmp_path)


@router.get("/itineraries")
async def list_itineraries(page: int = 1, limit: int = 20, db: AsyncSession = Depends(get_db)):
    items, total = await crud.list_all(
        db, Itinerary, page=page, limit=limit,
        order_by=desc(Itinerary.created_at))
    return APIResponse(success=True, data={
        "items": [ItineraryResponse.model_validate(i).model_dump(mode="json") for i in items],
        "meta": {"page": page, "limit": limit, "total": total}})


@router.get("/itineraries/{itinerary_id}")
async def get_itinerary(itinerary_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    item = await crud.get_by_id(db, Itinerary, itinerary_id)
    if not item:
        return APIResponse(success=False, error="行程不存在")
    return APIResponse(success=True, data=ItineraryResponse.model_validate(item).model_dump(mode="json"))


@router.delete("/itineraries/{itinerary_id}")
async def delete_itinerary(itinerary_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    ok = await crud.delete(db, Itinerary, itinerary_id)
    if not ok:
        return APIResponse(success=False, error="行程不存在")
    return APIResponse(success=True, data={"deleted": True})
"""

# ---- api/assess.py ----
files[os.path.join(BACKEND, "app", "api", "assess.py")] = """'''Assess API — trigger & view assessments.'''
import json, os, tempfile, uuid
from fastapi import APIRouter, Depends, File, Form, UploadFile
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
from app.agent.safety import strip_pii
from app.config import settings

router = APIRouter(prefix="/api", tags=["assess"])


async def _run_pipeline(raw_text: str, health_tags: list, db: AsyncSession,
                        itinerary: Itinerary | None = None) -> dict:
    """Run the full assessment pipeline. Returns dict with success/error/data."""
    # Step 2: LLM extraction
    llm = LLMExtractorTool(
        api_key=settings.DASHSCOPE_API_KEY,
        model=settings.DASHSCOPE_MODEL,
    )
    lr = await llm.execute(raw_text=raw_text, health_tags=health_tags)
    if not lr.success:
        return {"success": False, "error": f"LLM extraction failed: {lr.error}"}

    structured = lr.data
    if itinerary:
        itinerary.structured_data = structured
        itinerary.status = "processing"
        await db.commit()

    # Step 3: Risk assessment
    assessor = RiskAssessor()
    risk = assessor.assess(structured_data=structured, health_tags=health_tags)
    risk_dict = risk if isinstance(risk, dict) else risk.data

    # Step 4: Report generation
    rpt_tool = ReportGeneratorTool()
    rr = await rpt_tool.execute(
        risk_result=risk_dict,
        structured_data=structured,
        itinerary_id=str(itinerary.id) if itinerary else "",
    )

    # Save to DB
    rj = rr.data["report_json"]
    report = RiskReport(
        itinerary_id=itinerary.id if itinerary else None,
        risk_level=rj["risk_level"],
        overall_score=rj["overall_score"],
        dimension_scores=rj["dimension_scores"],
        triggered_kill_rules=rj.get("triggered_kill_rules", []),
        stacking_risks=rj.get("stacking_risks", []),
        fix_suggestions=rj.get("fix_suggestions", []),
        summary_text=rj.get("summary_text", ""),
    )
    db.add(report)
    if itinerary:
        itinerary.status = "completed"
    await db.commit()

    return {"success": True, "data": {
        "itinerary_id": str(itinerary.id) if itinerary else "",
        "risk_level": rj["risk_level"],
        "overall_score": rj["overall_score"],
        "dimension_scores": rj["dimension_scores"],
        "triggered_kill_rules": rj.get("triggered_kill_rules", []),
        "stacking_risks": rj.get("stacking_risks", []),
        "fix_suggestions": rj.get("fix_suggestions", []),
        "summary_text": rj.get("summary_text", ""),
    }}


@router.post("/assess/{itinerary_id}")
async def trigger_assessment(itinerary_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    item = await crud.get_by_id(db, Itinerary, itinerary_id)
    if not item:
        return APIResponse(success=False, error="行程不存在")
    if not item.raw_text:
        return APIResponse(success=False, error="行程尚未完成文档解析")

    result = await _run_pipeline(
        raw_text=item.raw_text,
        health_tags=item.health_tags or [],
        db=db, itinerary=item,
    )
    if not result["success"]:
        return APIResponse(success=False, error=result["error"])
    return APIResponse(success=True, data=result["data"])


@router.post("/assess/upload-and-assess")
async def upload_and_assess(
    file: UploadFile = File(...),
    age_group: str = Form(default=""),
    health_tags: str = Form(default="[]"),
    db: AsyncSession = Depends(get_db),
):
    try:
        health_list = json.loads(health_tags) if health_tags else []
    except json.JSONDecodeError:
        health_list = []

    suffix = os.path.splitext(file.filename or "")[1].lower()
    if suffix not in (".docx", ".pdf"):
        return APIResponse(success=False, error=f"不支持的文件类型: {suffix}")
    content = await file.read()
    if len(content) > settings.MAX_FILE_SIZE_MB * 1024 * 1024:
        return APIResponse(success=False, error="文件大小超过限制")

    with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp:
        tmp.write(content)
        tmp_path = tmp.name
    try:
        parser = DocumentParserTool()
        pr = await parser.execute(file_path=tmp_path)
        if not pr.success:
            return APIResponse(success=False, error=pr.error)
        raw_text = strip_pii(pr.data["raw_text"])

        itinerary = Itinerary(
            original_filename=file.filename,
            raw_text=raw_text,
            age_group=age_group or None,
            health_tags=health_list,
            status="uploaded",
        )
        itinerary = await crud.create(db, itinerary)

        result = await _run_pipeline(
            raw_text=raw_text, health_tags=health_list,
            db=db, itinerary=itinerary)
        if not result["success"]:
            return APIResponse(success=False, error=result["error"])
        return APIResponse(success=True, data=result["data"])
    finally:
        if os.path.exists(tmp_path):
            os.unlink(tmp_path)


@router.get("/assess/{itinerary_id}")
async def get_assessment(itinerary_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    item = await crud.get_by_id(db, Itinerary, itinerary_id)
    if not item or not item.risk_report:
        return APIResponse(success=False, error="评估结果不存在")
    r = item.risk_report
    return APIResponse(success=True, data={
        "itinerary_id": str(item.id),
        "risk_level": r.risk_level,
        "overall_score": r.overall_score,
        "dimension_scores": r.dimension_scores,
        "triggered_kill_rules": r.triggered_kill_rules or [],
        "stacking_risks": r.stacking_risks or [],
        "fix_suggestions": r.fix_suggestions or [],
        "summary_text": r.summary_text or "",
    })
"""

# ---- api/report.py ----
files[os.path.join(BACKEND, "app", "api", "report.py")] = """'''Report API — JSON and HTML reports.'''
import uuid
from fastapi import APIRouter, Depends, Request
from fastapi.responses import HTMLResponse
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.database import get_db
from app.db import crud
from app.models.itinerary import Itinerary
from app.schemas.common import APIResponse

router = APIRouter(prefix="/api", tags=["report"])


@router.get("/report/{itinerary_id}")
async def get_report_json(itinerary_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    item = await crud.get_by_id(db, Itinerary, itinerary_id)
    if not item or not item.risk_report:
        return APIResponse(success=False, error="报告不存在，请先完成评估")
    r = item.risk_report
    sd = item.structured_data or {}
    return APIResponse(success=True, data={
        "itinerary_id": str(item.id),
        "trip_name": sd.get("trip_name", item.original_filename or ""),
        "total_days": sd.get("total_days", 0),
        "risk_level": r.risk_level,
        "overall_score": r.overall_score,
        "dimension_scores": r.dimension_scores or {},
        "triggered_kill_rules": r.triggered_kill_rules or [],
        "stacking_risks": r.stacking_risks or [],
        "fix_suggestions": r.fix_suggestions or [],
        "worst_case_warnings": r.worst_case_warnings or [],
        "unsellable_segments": r.unsellable_segments or [],
        "summary_text": r.summary_text or "",
        "generated_at": r.created_at.isoformat() if r.created_at else "",
    })


@router.get("/report/{itinerary_id}/html", response_class=HTMLResponse)
async def get_report_html(itinerary_id: uuid.UUID, request: Request, db: AsyncSession = Depends(get_db)):
    item = await crud.get_by_id(db, Itinerary, itinerary_id)
    if not item or not item.risk_report:
        return HTMLResponse("<h1>报告不存在</h1>", status_code=404)

    r = item.risk_report
    level = r.risk_level or ""
    score = r.overall_score or 0
    dims = r.dimension_scores or {}
    kills = r.triggered_kill_rules or []
    fixes = r.fix_suggestions or []
    trip = (item.structured_data or {}).get("trip_name", item.original_filename or "")

    labels = {"physical":"体力风险","medical":"医疗风险","dignity":"尊严风险","liability":"责任风险","experience":"体验风险"}
    bars = ""
    for k, v in labels.items():
        val = int(dims.get(k, 0))
        c = "#16a34a" if val < 20 else ("#d97706" if val < 50 else "#dc2626")
        bars += f'<div style="margin-bottom:8px"><div style="display:flex;justify-content:space-between"><span>{v}</span><span>{val}/100</span></div><div style="background:#e5e7eb;border-radius:4px;height:8px"><div style="width:{val}%;background:{c};border-radius:4px;height:8px"></div></div></div>'

    kill_h = ""
    if kills:
        kill_h = '<h2 style="color:#dc2626">一票否决规则</h2><ul>' + "".join(f"<li><strong>{k.get('rule_id','')}</strong>: {k.get('reason','')}</li>" for k in kills) + "</ul>"

    fix_h = ""
    if fixes:
        fix_h = "<h2>改进建议</h2><ul>" + "".join(f"<li>{f.get('suggestion','')}</li>" for f in fixes) + "</ul>"

    html = f'<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><title>风险评估报告 - {trip}</title></head><body style="font-family:-apple-system,sans-serif;max-width:800px;margin:40px auto;padding:0 20px"><h1>银发行程风险评估报告</h1><p><strong>行程名称：</strong>{trip}</p><h2>评估结果</h2><p><strong>风险等级：</strong><span style="font-size:24px">{level}</span></p><p><strong>总分：</strong>{score}/100</p>{bars}{kill_h}{fix_h}<h2>风险摘要</h2><p>{r.summary_text or ""}</p><hr><p style="color:#9ca3af">银发行程风险裁判系统 - AI 辅助评估，仅供参考</p></body></html>'
    return HTMLResponse(html)
"""

# ---- frontend api.ts ----
files[os.path.join(FRONTEND, "src", "lib", "api.ts")] = """/** API client with error handling and full typing. */
export interface APIResponse<T = unknown> {
  success: boolean;
  data: T | null;
  error: string | null;
  meta: Record<string, unknown> | null;
}

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function request<T>(url: string, options?: RequestInit): Promise<APIResponse<T>> {
  try {
    const res = await fetch(`${BASE_URL}${url}`, { ...options });
    if (!res.ok) {
      return { success: false, data: null, error: `HTTP ${res.status}`, meta: null };
    }
    return await res.json();
  } catch (e) {
    return { success: false, data: null, error: e instanceof Error ? e.message : "Network error", meta: null };
  }
}

export async function uploadFile(file: File, ageGroup: string, healthTags: string[]): Promise<APIResponse<{ itinerary_id: string }>> {
  const form = new FormData();
  form.append("file", file);
  form.append("age_group", ageGroup);
  form.append("health_tags", JSON.stringify(healthTags));
  return request("/api/upload", { method: "POST", body: form });
}

export async function assessItinerary(itineraryId: string): Promise<APIResponse<Record<string, unknown>>> {
  return request(`/api/assess/${itineraryId}`, { method: "POST" });
}

export async function uploadAndAssess(file: File, ageGroup: string, healthTags: string[]): Promise<APIResponse<Record<string, unknown>>> {
  const form = new FormData();
  form.append("file", file);
  form.append("age_group", ageGroup);
  form.append("health_tags", JSON.stringify(healthTags));
  return request("/api/assess/upload-and-assess", { method: "POST", body: form });
}

export async function getReport(itineraryId: string): Promise<APIResponse<Record<string, unknown>>> {
  return request(`/api/report/${itineraryId}`);
}

export async function listItineraries(page = 1, limit = 20): Promise<APIResponse<{ items: unknown[]; meta: { page: number; limit: number; total: number } }>> {
  return request(`/api/itineraries?page=${page}&limit=${limit}`);
}

export async function deleteItinerary(itineraryId: string): Promise<APIResponse<{ deleted: boolean }>> {
  return request(`/api/itineraries/${itineraryId}`, { method: "DELETE" });
}
"""

# ---- Write all files ----
for path, content in files.items():
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        f.write(content)
    print(f"OK: {os.path.relpath(path, SCRIPT_DIR)}")

print(f"DONE: {len(files)} files deployed")
