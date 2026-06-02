"""SRI executive profile and heatmap generation.

This module builds an additive reporting layer on top of the rule engine.
It does not change the underlying裁判逻辑; it restructures existing signals into
dashboard- and report-friendly artifacts.
"""

from __future__ import annotations

import re
from typing import Any

DIMENSION_LABELS = {
    "physical": "体力",
    "medical": "医疗",
    "dignity": "尊严",
    "liability": "责任",
    "experience": "体验",
}

_MOUNTAIN_KEYWORDS = ("雪山", "高原", "山口", "徒步", "索道", "峡谷", "盐湖", "骑行", "登顶")
_SHOPPING_KEYWORDS = ("购物", "店", "消费")

_BASELINE_SEGMENTS: dict[str, dict[str, Any]] = {
    "standard_senior": {
        "label": "常规银发休闲线",
        "baseline_score": 32.0,
        "dimensions": {"physical": 28, "medical": 22, "dignity": 18, "liability": 20, "experience": 24},
    },
    "high_intensity": {
        "label": "高强度观光线",
        "baseline_score": 48.0,
        "dimensions": {"physical": 48, "medical": 34, "dignity": 22, "liability": 28, "experience": 36},
    },
    "plateau": {
        "label": "高原/高海拔线",
        "baseline_score": 58.0,
        "dimensions": {"physical": 52, "medical": 58, "dignity": 22, "liability": 36, "experience": 32},
    },
    "outbound": {
        "label": "出境/跨境线",
        "baseline_score": 52.0,
        "dimensions": {"physical": 34, "medical": 48, "dignity": 24, "liability": 50, "experience": 38},
    },
}


def build_sri_profile(
    risk_result: dict[str, Any],
    structured_data: dict[str, Any],
    agency_context: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Build an executive SRI profile from the existing risk result.

    The output is intentionally presentation-ready so HTML/PDF/dashboard layers
    can share one canonical structure.
    """

    dims = {
        key: float((risk_result.get("dimension_scores") or {}).get(key, 0) or 0)
        for key in DIMENSION_LABELS
    }
    schedules = structured_data.get("daily_schedules") or []
    total_days = int(structured_data.get("total_days") or len(schedules) or 1)

    rows = _build_rows(schedules, structured_data, dims, total_days)
    dimension_rank = [
        {
            "dimension": key,
            "label": DIMENSION_LABELS[key],
            "score": round(score, 1),
        }
        for key, score in sorted(dims.items(), key=lambda item: item[1], reverse=True)
    ]
    top_dimension = dimension_rank[0]
    peak_row = max(rows, key=lambda row: row["max_value"]) if rows else _fallback_peak_row()
    high_risk_day_count = sum(1 for row in rows if row["max_value"] >= 60)
    coverage_gap_count = _coverage_gap_count(structured_data)
    segment = _baseline_segment(structured_data)
    baseline = _BASELINE_SEGMENTS[segment]
    score = round(float(risk_result.get("overall_score", 0) or 0), 1)
    baseline_score = float(baseline["baseline_score"])

    return {
        "score": score,
        "risk_level": risk_result.get("risk_level", "未知"),
        "portfolio": {
            "peak_day": peak_row["label"],
            "peak_day_title": peak_row["title"],
            "peak_value": peak_row["max_value"],
            "peak_dimension": peak_row["dominant_dimension"],
            "peak_dimension_label": DIMENSION_LABELS.get(peak_row["dominant_dimension"], "体力"),
            "high_risk_day_count": high_risk_day_count,
            "coverage_gap_count": coverage_gap_count,
        },
        "dimension_rank": dimension_rank,
        "heatmap": {
            "columns": [
                {"dimension": key, "label": DIMENSION_LABELS[key]}
                for key in DIMENSION_LABELS
            ],
            "rows": rows,
            "max_value": 100,
        },
        "baseline_segmentation": {
            "segment": segment,
            "label": baseline["label"],
            "source": "internal_reference_model",
            "baseline_score": baseline_score,
            "score_delta": round(score - baseline_score, 1),
            "rationale": _baseline_rationale(segment, structured_data),
        },
        "agency_dimension_comparison": _agency_dimension_comparison(dims, baseline, agency_context),
        "narrative": _build_narrative(
            risk_result=risk_result,
            structured_data=structured_data,
            top_dimension=top_dimension,
            peak_row=peak_row,
            high_risk_day_count=high_risk_day_count,
            coverage_gap_count=coverage_gap_count,
        ),
    }


def _agency_dimension_comparison(
    dims: dict[str, float],
    baseline: dict[str, Any],
    agency_context: dict[str, Any] | None,
) -> dict[str, Any]:
    agency_averages = (agency_context or {}).get("dimension_averages") or {}
    report_count = int((agency_context or {}).get("report_count") or 0)
    source = "agency_database_fact" if report_count and agency_averages else "internal_baseline_only"
    rows = []
    for dimension, score in dims.items():
        agency_average = _as_float(agency_averages.get(dimension)) if agency_averages else None
        baseline_average = float((baseline.get("dimensions") or {}).get(dimension, 0) or 0)
        delta_to_agency = round(score - agency_average, 1) if agency_average is not None else None
        delta_to_baseline = round(score - baseline_average, 1)
        rows.append(
            {
                "dimension": dimension,
                "label": DIMENSION_LABELS[dimension],
                "score": round(score, 1),
                "agency_average": round(agency_average, 1) if agency_average is not None else None,
                "baseline_average": round(baseline_average, 1),
                "delta_to_agency": delta_to_agency,
                "delta_to_baseline": delta_to_baseline,
                "status": _comparison_status(delta_to_agency if delta_to_agency is not None else delta_to_baseline),
            }
        )
    return {"source": source, "report_count": report_count, "rows": rows}


def _comparison_status(delta: float) -> str:
    if delta >= 12:
        return "worse"
    if delta <= -8:
        return "better"
    return "aligned"


def _build_rows(
    schedules: list[dict[str, Any]],
    structured_data: dict[str, Any],
    dims: dict[str, float],
    total_days: int,
) -> list[dict[str, Any]]:
    if not schedules:
        return [_build_row({"day": 1, "activities": "整段行程总览"}, structured_data, dims, total_days)]
    return [_build_row(schedule, structured_data, dims, total_days) for schedule in schedules]


def _build_row(
    schedule: dict[str, Any],
    structured_data: dict[str, Any],
    dims: dict[str, float],
    total_days: int,
) -> dict[str, Any]:
    cells: list[dict[str, Any]] = []
    for dimension, base_score in dims.items():
        exposure, drivers = _dimension_exposure(dimension, schedule, structured_data)
        value = min(int(round(base_score * 0.75 + exposure)), 100)
        cells.append(
            {
                "dimension": dimension,
                "label": DIMENSION_LABELS[dimension],
                "value": value,
                "band": _band_for_value(value),
                "drivers": drivers[:3],
            }
        )

    dominant = max(cells, key=lambda cell: int(cell["value"]))
    return {
        "key": f"day-{schedule.get('day', 1)}",
        "label": f"D{schedule.get('day', 1)}",
        "title": str(schedule.get("activities") or "未命名活动"),
        "share_of_trip": round(1 / max(total_days, 1), 3),
        "max_value": dominant["value"],
        "dominant_dimension": dominant["dimension"],
        "cells": cells,
    }


def _dimension_exposure(
    dimension: str,
    schedule: dict[str, Any],
    structured_data: dict[str, Any],
) -> tuple[int, list[str]]:
    walking = _as_float(schedule.get("walking_meters")) or _as_float(structured_data.get("max_daily_walking_meters"))
    altitude = _as_float(schedule.get("altitude")) or _extract_altitude(schedule.get("activities")) or _fallback_altitude(structured_data, schedule)
    hospital = _as_float(structured_data.get("nearest_hospital_km"))
    daily_avg_sites = _as_float(structured_data.get("daily_avg_sites"))
    free_time = _as_float(structured_data.get("avg_free_time_hours"))
    start_time = str(schedule.get("start_time") or structured_data.get("earliest_departure_time") or "")
    activities = str(schedule.get("activities") or "")
    forced_shopping = bool(structured_data.get("has_forced_shopping")) or any(word in activities for word in _SHOPPING_KEYWORDS)

    score = 0
    drivers: list[str] = []

    if dimension == "physical":
        if walking and walking > 4000:
            score += 36
            drivers.append(f"单日步行 {int(walking)}m")
        elif walking and walking > 3000:
            score += 26
            drivers.append(f"单日步行 {int(walking)}m")
        elif walking and walking > 2000:
            score += 14
            drivers.append(f"单日步行 {int(walking)}m")
        if altitude and altitude > 3500:
            score += 18
            drivers.append(f"高海拔 {int(altitude)}m")
        elif altitude and altitude > 2500:
            score += 10
            drivers.append(f"海拔 {int(altitude)}m")
        if _is_early_departure(start_time):
            score += 8
            drivers.append(f"早出发 {start_time}")

    if dimension == "medical":
        if altitude and altitude > 3500:
            score += 28
            drivers.append(f"高海拔 {int(altitude)}m")
        elif altitude and altitude > 2500:
            score += 16
            drivers.append(f"海拔 {int(altitude)}m")
        if hospital and hospital > 20:
            score += 18
            drivers.append(f"医院距离 {hospital:g}km")
        elif hospital and hospital > 10:
            score += 12
            drivers.append(f"医院距离 {hospital:g}km")
        if structured_data.get("medical_access_guaranteed") is False:
            score += 16
            drivers.append("医疗可达未保障")
        if structured_data.get("insurance_included") is False:
            score += 8
            drivers.append("保险未明确")

    if dimension == "dignity":
        if forced_shopping:
            score += 26
            drivers.append("购物/消费压力")
        if structured_data.get("room_sharing_forced"):
            score += 16
            drivers.append("存在强制拼房")
        if structured_data.get("has_senior_meal_option") is False:
            score += 10
            drivers.append("适老餐食缺失")

    if dimension == "liability":
        if structured_data.get("has_emergency_procedure") is False:
            score += 20
            drivers.append("应急流程缺失")
        if structured_data.get("has_24h_service") is False:
            score += 12
            drivers.append("24 小时服务缺失")
        if structured_data.get("insurance_included") is False:
            score += 10
            drivers.append("保险责任边界不清")

    if dimension == "experience":
        if daily_avg_sites and daily_avg_sites > 4:
            score += 20
            drivers.append(f"日均景点 {daily_avg_sites:g} 个")
        elif daily_avg_sites and daily_avg_sites > 3:
            score += 12
            drivers.append(f"日均景点 {daily_avg_sites:g} 个")
        if free_time is not None and free_time < 1.5:
            score += 16
            drivers.append(f"日均自由时间 {free_time:g}h")
        elif free_time is not None and free_time < 2.5:
            score += 8
            drivers.append(f"日均自由时间 {free_time:g}h")
        if _is_early_departure(start_time):
            score += 12
            drivers.append(f"早出发 {start_time}")
        if structured_data.get("has_rest_day") is False:
            score += 10
            drivers.append("缺少休整日")

    return score, drivers or ["延续整体风险画像"]


def _coverage_gap_count(structured_data: dict[str, Any]) -> int:
    gap_checks = [
        structured_data.get("medical_access_guaranteed") is False,
        structured_data.get("has_emergency_procedure") is False,
        structured_data.get("insurance_included") is False,
        structured_data.get("has_24h_service") is False,
        structured_data.get("has_senior_meal_option") is False,
        structured_data.get("has_rest_day") is False,
    ]
    return sum(1 for item in gap_checks if item)


def _build_narrative(
    risk_result: dict[str, Any],
    structured_data: dict[str, Any],
    top_dimension: dict[str, Any],
    peak_row: dict[str, Any],
    high_risk_day_count: int,
    coverage_gap_count: int,
) -> list[str]:
    peak_label = DIMENSION_LABELS.get(peak_row["dominant_dimension"], "体力")
    lines = [
        f"SRI 当前最高风险维度为{top_dimension['label']}，维度分 {top_dimension['score']:.0f}。",
        f"热力图峰值出现在 {peak_row['label']}，主要由{peak_label}驱动。",
    ]
    if high_risk_day_count:
        lines.append(f"全行程共有 {high_risk_day_count} 天出现 60 分以上的高风险暴露。")
    if coverage_gap_count:
        lines.append(f"保障侧仍有 {coverage_gap_count} 个缺口，优先补齐医疗、应急、保险与服务承诺。")
    elif risk_result.get("risk_level") == "可售":
        lines.append("当前保障项较完整，可作为 Dashboard 的低风险样板线路。")
    if structured_data.get("daily_schedules"):
        lines.append("热力图按日展开，可直接复用于 Dashboard、报告页与 PDF。")
    return lines


def _baseline_segment(structured_data: dict[str, Any]) -> str:
    if structured_data.get("is_overseas") or structured_data.get("is_outbound"):
        return "outbound"
    max_altitude = _as_float(structured_data.get("max_altitude")) or 0
    if max_altitude >= 3000:
        return "plateau"
    walking = _as_float(structured_data.get("max_daily_walking_meters")) or 0
    active_days = _as_float(structured_data.get("max_consecutive_active_days")) or 0
    if walking >= 4000 or active_days >= 4:
        return "high_intensity"
    return "standard_senior"


def _baseline_rationale(segment: str, structured_data: dict[str, Any]) -> list[str]:
    if segment == "outbound":
        return ["结构化数据标记为出境/跨境行程，医疗、语言、保险责任边界按出境基线比较。"]
    if segment == "plateau":
        return [f"最高海拔约 {int(_as_float(structured_data.get('max_altitude')) or 0)}m，按高原/高海拔线基线比较。"]
    if segment == "high_intensity":
        return ["步行强度或连续活动天数高于常规休闲线，按高强度观光线基线比较。"]
    return ["未命中出境、高海拔或高强度特征，按常规银发休闲线基线比较。"]


def _extract_altitude(activity: Any) -> float | None:
    if activity is None:
        return None
    text = str(activity)
    match = re.search(r"(\d{3,4})(?:m|米)", text, re.IGNORECASE)
    if not match:
        return None
    return float(match.group(1))


def _fallback_altitude(structured_data: dict[str, Any], schedule: dict[str, Any]) -> float | None:
    max_altitude = _as_float(structured_data.get("max_altitude"))
    activities = str(schedule.get("activities") or "")
    if not max_altitude:
        return None
    if any(keyword in activities for keyword in _MOUNTAIN_KEYWORDS):
        return max_altitude
    return max_altitude * 0.55 if max_altitude >= 2500 else None


def _band_for_value(value: int) -> str:
    if value >= 65:
        return "critical"
    if value >= 45:
        return "elevated"
    if value >= 25:
        return "guarded"
    return "stable"


def _is_early_departure(start_time: str) -> bool:
    return bool(start_time and start_time < "07:30")


def _as_float(value: Any) -> float | None:
    if value is None or value == "":
        return None
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def _fallback_peak_row() -> dict[str, Any]:
    return {
        "label": "D1",
        "title": "整段行程总览",
        "max_value": 0,
        "dominant_dimension": "physical",
    }
