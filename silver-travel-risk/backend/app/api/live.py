"""Live API — 行中动态风险评估 + 实时推送.

POST /api/live/checkin        — 提交当前位置/状态, 返回动态风险评分
GET  /api/live/status/{id}    — 查询行中评估历史
POST /api/live/snapshot       — 创建当前阶段风险快照

核心流程:
  1. 接收 LiveCheckin (坐标/活动/乘员状态)
  2. 调用 MCP 工具: get_altitude → get_weather_history → find_nearest_hospital
  3. 结合原始行程规则评估 → 生成 RiskSnapshot
  4. 发射 live.checkin + live.alert 事件
  5. 持久化快照到 DB
"""

from __future__ import annotations

import asyncio
import time
import uuid
from datetime import UTC, datetime
from pathlib import Path as FSPath
from typing import Any

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.logging import get_logger
from app.db import crud
from app.db.database import get_db
from app.engine.assessor import RiskAssessor
from app.engine.dimension_scorer import DIMENSION_WEIGHTS
from app.engine.rule_loader import RuleLoader
from app.events.bootstrap import get_publisher
from app.events.schemas import (
    EventType,
    LiveAlertPayload,
    LiveCheckinPayload,
    LiveSnapshotPayload,
    event_to_envelope,
)
from app.models.itinerary import Itinerary
from app.schemas.common import APIResponse

logger = get_logger(__name__)

router = APIRouter(prefix="/api/live", tags=["live-assessment"])

# ── 规则引擎 (全局单例, 仅加载一次) ─────────────────────────────
_RULES_PATH = FSPath(__file__).parent.parent.parent / "data" / "rules.yaml"
_rule_loader = RuleLoader(rules_path=_RULES_PATH)
_assessor = RiskAssessor(rule_loader=_rule_loader)


# ═════════════════════════════════════════════════════════════
# Schema
# ═════════════════════════════════════════════════════════════

class LiveCheckin(BaseModel):
    """行中打卡请求."""
    itinerary_id: str = Field(..., description="行程 UUID")
    day: int = Field(..., ge=1, description="当前第几天 (1-indexed)")
    lat: float = Field(..., ge=-90, le=90, description="当前纬度")
    lon: float = Field(..., ge=-180, le=180, description="当前经度")
    activity: str = Field(default="", description="当前活动描述")
    health_status: str = Field(default="正常", description="乘员健康状态")
    notes: str = Field(default="", description="备注 (疲劳/不适/天气突变等)")


class LiveCheckinResult(BaseModel):
    """行中打卡返回."""
    snapshot_id: str
    itinerary_id: str
    timestamp: str
    day: int
    location: dict[str, float]            # {lat, lon, altitude}
    activity: str
    dynamic_risk_level: str               # 可售 / 风险可控 / 高风险 / 不可售
    dynamic_overall_score: float          # 0-100
    dimension_scores: dict[str, float]    # 5维动态评分
    triggered_kill_rules: list[dict[str, Any]]
    triggered_stacking_risks: list[dict[str, Any]]
    realtime_data: dict[str, Any]         # MCP 实时数据
    fix_suggestions: list[dict[str, Any]]
    alert_triggered: bool = False
    alert_message: str = ""


class RiskSnapshot(BaseModel):
    """风险快照 — 持久化到 DB."""
    snapshot_id: str
    itinerary_id: str
    day: int
    lat: float
    lon: float
    altitude: float
    activity: str
    health_status: str
    risk_level: str
    overall_score: float
    dimension_scores: dict[str, float]
    triggered_kill_rules: list[dict[str, Any]]
    triggered_stacking_risks: list[dict[str, Any]]
    fix_suggestions: list[dict[str, Any]]
    weather: dict[str, Any]
    nearest_hospital: dict[str, Any]
    notes: str
    created_at: str


# ── 内存快照存储 (MVP: 进程内, V2 可迁移到 Redis) ───────────────
_snapshots: dict[str, list[RiskSnapshot]] = {}


# ═════════════════════════════════════════════════════════════
# 辅助: MCP 工具调用
# ═════════════════════════════════════════════════════════════

async def _fetch_realtime_context(
    lat: float, lon: float, day: int, month: int | None = None
) -> dict[str, Any]:
    """调用 MCP 工具获取实时上下文 (带超时保护 + 独立失败降级)."""
    result: dict[str, Any] = {
        "altitude": {"elevation_meters": 0, "source": "fallback"},
        "weather": {"temperature": 20, "humidity": 60, "condition": "未知", "source": "fallback"},
        "hospital": {"hospitals": [], "source": "fallback"},
    }

    async def _safe_fetch(name: str, coro):
        try:
            r = await asyncio.wait_for(coro, timeout=5.0)
            if r and isinstance(r, dict):
                return r
        except Exception:
            pass
        return None

    # 海拔
    try:
        from app.mcp.tools.altitude import get_altitude
        alt = await _safe_fetch("altitude", get_altitude(lat=lat, lon=lon))
        if alt:
            result["altitude"] = {**alt, "source": "mcp"}
    except Exception:
        pass

    # 天气
    try:
        from app.mcp.tools.weather import get_weather_history
        w = await _safe_fetch(
            "weather",
            get_weather_history(lat=lat, lon=lon, month=month or datetime.now().month),
        )
        if w:
            result["weather"] = {**w, "source": "mcp"}
    except Exception:
        pass

    # 医院
    try:
        from app.mcp.tools.hospital import find_nearest_hospital
        h = await _safe_fetch(
            "hospital",
            find_nearest_hospital(lat=lat, lon=lon, radius_km=50),
        )
        if h:
            result["hospital"] = {**h, "source": "mcp"}
    except Exception:
        pass

    return result


# ═════════════════════════════════════════════════════════════
# 核心: 动态风险评估
# ═════════════════════════════════════════════════════════════

def _assess_dynamic_risk(
    static_risk: dict[str, Any],
    realtime_ctx: dict[str, Any],
    checkin: LiveCheckin,
) -> dict[str, Any]:
    """基于静态评估 + 实时上下文 → 动态风险评分.

    调整规则:
    - 海拔 > 3500m → physical +15
    - 海拔 > 4500m → 可能触发 kill_rule "超高海拔"
    - 气温 < 0°C → physical +5
    - 气温 > 35°C → physical +5
    - 风速 > 20 m/s → physical +10
    - 最近医院 > 30km → medical +15
    - 健康状态 != "正常" → medical +10
    - 活动含 "登山/滑雪/徒步/漂流" → physical +5
    """
    scores = dict(static_risk.get("dimension_scores", {
        "physical": 50, "medical": 50, "dignity": 50,
        "liability": 50, "experience": 50,
    }))
    extra_rules: list[dict[str, Any]] = []
    extra_stacking: list[dict[str, Any]] = []
    suggestions: list[dict[str, Any]] = []
    alert_msg = ""

    alt = realtime_ctx.get("altitude", {}).get("elevation_meters", 0)
    weather = realtime_ctx.get("weather", {})
    hospital = realtime_ctx.get("hospital", {})
    hospitals = hospital.get("hospitals", [])
    nearest_dist = hospitals[0].get("distance_km", 999) if hospitals else 999

    temp = weather.get("temperature", 20)
    wind = weather.get("wind_speed_ms", weather.get("wind", 0))

    # ── 海拔调整 ──
    if alt > 4500:
        extra_rules.append({
            "rule_id": "live-altitude-extreme",
            "rule_name": "超高海拔 (行中)",
            "reason": f"当前位置海拔 {alt}m > 4500m, 极高高原反应风险",
            "severity": "critical",
            "dimension": "physical",
        })
        scores["physical"] = min(100, scores["physical"] + 25)
        alert_msg = f"当前位置海拔 {alt}m, 极高风险!"
    elif alt > 3500:
        scores["physical"] = min(100, scores["physical"] + 15)
        suggestions.append({
            "target": "physical",
            "suggestion": f"当前海拔 {alt}m, 建议减缓节奏, 关注高反症状",
        })
    elif alt > 2500:
        scores["physical"] = min(100, scores["physical"] + 5)

    # ── 天气调整 ──
    if isinstance(wind, (int, float)) and wind > 20:
        scores["physical"] = min(100, scores["physical"] + 10)
        suggestions.append({
            "target": "physical",
            "suggestion": f"当前风速 {wind} m/s, 户外活动风险增加",
        })
    if isinstance(temp, (int, float)):
        if temp < 0:
            scores["physical"] = min(100, scores["physical"] + 5)
            suggestions.append({
                "target": "physical",
                "suggestion": f"当前气温 {temp}°C, 注意保暖防冻",
            })
        elif temp > 35:
            scores["physical"] = min(100, scores["physical"] + 5)
            suggestions.append({
                "target": "physical",
                "suggestion": f"当前气温 {temp}°C, 注意防暑补水",
            })

    # ── 医院距离调整 ──
    if nearest_dist > 50:
        scores["medical"] = min(100, scores["medical"] + 25)
        extra_rules.append({
            "rule_id": "live-hospital-far",
            "rule_name": "最近医院距离过远 (行中)",
            "reason": f"最近医院 {nearest_dist:.0f}km, 超过50km",
            "severity": "high",
            "dimension": "medical",
        })
        alert_msg = alert_msg or f"最近医院距您 {nearest_dist:.0f}km!"
    elif nearest_dist > 30:
        scores["medical"] = min(100, scores["medical"] + 15)
        suggestions.append({
            "target": "medical",
            "suggestion": f"最近医院约 {nearest_dist:.0f}km, 紧急情况响应时间较长",
        })

    # ── 健康状态调整 ──
    if checkin.health_status != "正常":
        scores["medical"] = min(100, scores["medical"] + 10)
        suggestions.append({
            "target": "medical",
            "suggestion": f"乘员状态: {checkin.health_status}, 建议密切关注",
        })

    # ── 高风险活动调整 ──
    high_risk_activities = ["登山", "滑雪", "徒步", "漂流", "攀岩", "潜水", "骑行"]
    if any(a in checkin.activity for a in high_risk_activities):
        scores["physical"] = min(100, scores["physical"] + 5)

    # ── 叠加风险检查 ──
    bonus = 0
    conditions: list[str] = []
    if alt > 2500:
        conditions.append(f"高海拔 ({alt}m)")
        bonus += 5
    if isinstance(temp, (int, float)) and (temp < 5 or temp > 32):
        conditions.append(f"极端气温 ({temp}°C)")
        bonus += 3
    if isinstance(wind, (int, float)) and wind > 15:
        conditions.append(f"大风 ({wind} m/s)")
        bonus += 3
    if nearest_dist > 30:
        conditions.append(f"医院距离远 ({nearest_dist:.0f}km)")
        bonus += 5

    if len(conditions) >= 2:
        extra_stacking.append({
            "conditions": conditions,
            "bonus_score": bonus,
            "description": f"实时环境风险叠加: {' + '.join(conditions)}",
        })

    # ── 应用叠加 ──
    overall = sum(scores[k] * w for k, w in DIMENSION_WEIGHTS.items())
    overall = min(100, overall + bonus)

    # ── 等级映射 ──
    if extra_rules and any(r.get("severity") == "critical" for r in extra_rules):
        level = "不可售"
    elif overall >= 70:
        level = "高风险"
    elif overall >= 50:
        level = "风险可控"
    else:
        level = "可售"

    return {
        "dynamic_risk_level": level,
        "dynamic_overall_score": round(overall, 1),
        "dimension_scores": {k: min(100, round(v, 1)) for k, v in scores.items()},
        "triggered_kill_rules": extra_rules,
        "triggered_stacking_risks": extra_stacking,
        "fix_suggestions": suggestions,
        "alert_triggered": bool(alert_msg),
        "alert_message": alert_msg,
    }


# ═════════════════════════════════════════════════════════════
# API 端点
# ═════════════════════════════════════════════════════════════

@router.post("/checkin")
async def live_checkin(
    checkin: LiveCheckin,
    db: AsyncSession = Depends(get_db),
) -> APIResponse:
    """行中打卡 — 提交当前位置和状态, 获取动态风险评估."""
    t_start = time.time()
    trace_id = str(uuid.uuid4())[:8]
    itinerary_id = checkin.itinerary_id

    # 1. 加载原始行程和静态评估
    itinerary = await crud.get_by_id(db, Itinerary, uuid.UUID(itinerary_id))
    if not itinerary:
        raise HTTPException(status_code=404, detail=f"行程 {itinerary_id} 不存在")

    static_risk = {}
    if itinerary.risk_report:
        r = itinerary.risk_report
        static_risk = {
            "risk_level": r.risk_level,
            "overall_score": r.overall_score,
            "dimension_scores": r.dimension_scores or {},
            "triggered_kill_rules": r.triggered_kill_rules or [],
            "stacking_risks": r.stacking_risks or [],
        }

    # 2. 获取实时环境数据
    realtime_ctx = await _fetch_realtime_context(checkin.lat, checkin.lon, checkin.day)

    # 3. 动态风险评估
    dynamic = _assess_dynamic_risk(static_risk, realtime_ctx, checkin)

    # 4. 生成快照
    snapshot_id = str(uuid.uuid4())[:12]
    alt = realtime_ctx.get("altitude", {}).get("elevation_meters", 0)
    snapshot = RiskSnapshot(
        snapshot_id=snapshot_id,
        itinerary_id=itinerary_id,
        day=checkin.day,
        lat=checkin.lat,
        lon=checkin.lon,
        altitude=float(alt),
        activity=checkin.activity,
        health_status=checkin.health_status,
        risk_level=dynamic["dynamic_risk_level"],
        overall_score=dynamic["dynamic_overall_score"],
        dimension_scores=dynamic["dimension_scores"],
        triggered_kill_rules=dynamic["triggered_kill_rules"],
        triggered_stacking_risks=dynamic["triggered_stacking_risks"],
        fix_suggestions=dynamic["fix_suggestions"],
        weather=realtime_ctx.get("weather", {}),
        nearest_hospital=realtime_ctx.get("hospital", {}),
        notes=checkin.notes,
        created_at=datetime.now(UTC).isoformat(),
    )

    # 持久化快照
    _snapshots.setdefault(itinerary_id, []).append(snapshot)

    # 5. 发射事件
    elapsed_ms = (time.time() - t_start) * 1000
    try:
        publisher = get_publisher()
        # live.checkin 事件
        env = event_to_envelope(
            EventType.LIVE_CHECKIN,
            LiveCheckinPayload(
                snapshot_id=snapshot_id,
                itinerary_id=itinerary_id,
                day=checkin.day,
                lat=checkin.lat,
                lon=checkin.lon,
                dynamic_risk_level=dynamic["dynamic_risk_level"],
                dynamic_overall_score=dynamic["dynamic_overall_score"],
                dimension_scores=dynamic["dimension_scores"],
                triggered_kill_rules=dynamic["triggered_kill_rules"],
                realtime_data=realtime_ctx,
                elapsed_ms=elapsed_ms,
            ),
            trace_id=trace_id,
            itinerary_id=itinerary_id,
        )
        await publisher.publish_envelope(env)

        # live.alert 事件 (如果触发)
        if dynamic["alert_triggered"]:
            alert_env = event_to_envelope(
                EventType.LIVE_ALERT,
                LiveAlertPayload(
                    snapshot_id=snapshot_id,
                    itinerary_id=itinerary_id,
                    alert_level="critical" if dynamic["dynamic_risk_level"] == "不可售" else "warning",
                    message=dynamic["alert_message"],
                    triggered_rules=dynamic["triggered_kill_rules"],
                    location={"lat": checkin.lat, "lon": checkin.lon},
                ),
                trace_id=trace_id,
                itinerary_id=itinerary_id,
            )
            await publisher.publish_envelope(alert_env)
    except Exception as exc:
        logger.warning("live_event_emit_failed", error=str(exc))

    result = LiveCheckinResult(
        snapshot_id=snapshot_id,
        itinerary_id=itinerary_id,
        timestamp=datetime.now(UTC).isoformat(),
        day=checkin.day,
        location={"lat": checkin.lat, "lon": checkin.lon, "altitude": float(alt)},
        activity=checkin.activity,
        dynamic_risk_level=dynamic["dynamic_risk_level"],
        dynamic_overall_score=dynamic["dynamic_overall_score"],
        dimension_scores=dynamic["dimension_scores"],
        triggered_kill_rules=dynamic["triggered_kill_rules"],
        triggered_stacking_risks=dynamic["triggered_stacking_risks"],
        realtime_data=realtime_ctx,
        fix_suggestions=dynamic["fix_suggestions"],
        alert_triggered=dynamic["alert_triggered"],
        alert_message=dynamic["alert_message"],
    )

    return APIResponse(success=True, code="OK", message="打卡评估完成", data=result.model_dump())


@router.get("/status/{itinerary_id}")
async def get_live_status(itinerary_id: str) -> APIResponse:
    """查询行中评估历史."""
    snapshots = _snapshots.get(itinerary_id, [])

    if not snapshots:
        return APIResponse(
            success=True, code="OK",
            data={"itinerary_id": itinerary_id, "snapshots": [], "checkin_count": 0},
        )

    # 计算趋势
    scores_trend = [
        {"day": s.day, "score": s.overall_score, "level": s.risk_level}
        for s in snapshots
    ]

    return APIResponse(success=True, code="OK", data={
        "itinerary_id": itinerary_id,
        "snapshots": [s.model_dump() for s in snapshots],
        "checkin_count": len(snapshots),
        "latest": snapshots[-1].model_dump() if snapshots else None,
        "trend": scores_trend,
    })


class SnapshotRequest(BaseModel):
    itinerary_id: str = Field(..., description="行程 UUID")
    day: int = Field(..., ge=1)
    lat: float = Field(..., ge=-90, le=90)
    lon: float = Field(..., ge=-180, le=180)
    activity: str = ""
    notes: str = ""


@router.post("/snapshot")
async def create_snapshot(req: SnapshotRequest) -> APIResponse:
    """创建当前阶段风险快照 (不进行新评估, 仅保存当前状态)."""
    snapshot_id = str(uuid.uuid4())[:12]
    realtime_ctx = await _fetch_realtime_context(req.lat, req.lon, req.day)
    alt = realtime_ctx.get("altitude", {}).get("elevation_meters", 0)

    snap = RiskSnapshot(
        snapshot_id=snapshot_id,
        itinerary_id=req.itinerary_id,
        day=req.day,
        lat=req.lat,
        lon=req.lon,
        altitude=float(alt),
        activity=req.activity,
        health_status="正常",
        risk_level="未评估",
        overall_score=0,
        dimension_scores={},
        triggered_kill_rules=[],
        triggered_stacking_risks=[],
        fix_suggestions=[],
        weather=realtime_ctx.get("weather", {}),
        nearest_hospital=realtime_ctx.get("hospital", {}),
        notes=req.notes,
        created_at=datetime.now(UTC).isoformat(),
    )
    _snapshots.setdefault(req.itinerary_id, []).append(snap)

    # 发射事件
    try:
        publisher = get_publisher()
        env = event_to_envelope(
            EventType.LIVE_SNAPSHOT,
            LiveSnapshotPayload(
                snapshot_id=snapshot_id,
                itinerary_id=req.itinerary_id,
                day=req.day,
                lat=req.lat, lon=req.lon,
            ),
            itinerary_id=req.itinerary_id,
        )
        await publisher.publish_envelope(env)
    except Exception:
        pass

    return APIResponse(success=True, code="OK", data=snap.model_dump())
