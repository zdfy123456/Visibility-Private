"""Agency and operator dashboard aggregation."""

from __future__ import annotations

from typing import Any

from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.application.reporting import build_sri_profile
from app.core.ownership import current_agency_uuid, is_admin, ownership_filter
from app.models.itinerary import Itinerary

RISK_LEVELS = ["可售", "风险可控", "高风险", "不可售"]
DIMENSIONS = {
    "physical": "体力",
    "medical": "医疗",
    "dignity": "尊严",
    "liability": "责任",
    "experience": "体验",
}


async def build_dashboard_summary(
    db: AsyncSession,
    user: dict,
    limit: int = 6,
) -> dict[str, Any]:
    """Aggregate a dashboard summary for the current ownership scope."""
    stmt = (
        select(Itinerary)
        .options(selectinload(Itinerary.risk_report), selectinload(Itinerary.remediation_records))
        .order_by(desc(Itinerary.created_at))
    )
    clause = ownership_filter(Itinerary, user)
    if clause is not None:
        stmt = stmt.where(clause)
    result = await db.execute(stmt)
    records = result.scalars().unique().all()
    return summarize_dashboard_records(list(records), user, limit=limit)


def summarize_dashboard_records(
    records: list[Any],
    user: dict,
    limit: int = 6,
) -> dict[str, Any]:
    scope = _scope_payload(user)
    total_itineraries = len(records)
    pending_count = sum(1 for item in records if getattr(item, "status", "") != "completed")
    completed_records = [item for item in records if getattr(item, "risk_report", None) is not None]
    reports = [item.risk_report for item in completed_records if item.risk_report is not None]

    distribution_map = {level: 0 for level in RISK_LEVELS}
    dimension_totals = {key: 0.0 for key in DIMENSIONS}
    avg_score = 0.0

    for report in reports:
        level = str(getattr(report, "risk_level", "") or "")
        if level in distribution_map:
            distribution_map[level] += 1
        avg_score += float(getattr(report, "overall_score", 0) or 0)
        for key in DIMENSIONS:
            dimension_totals[key] += float((getattr(report, "dimension_scores", {}) or {}).get(key, 0) or 0)

    completed_count = len(reports)
    high_risk_count = distribution_map["高风险"] + distribution_map["不可售"]
    unsellable_count = distribution_map["不可售"]
    avg_score = round(avg_score / completed_count, 1) if completed_count else 0.0
    completion_rate = round(completed_count / total_itineraries * 100, 1) if total_itineraries else 0.0
    high_risk_rate = round(high_risk_count / completed_count * 100, 1) if completed_count else 0.0
    remediation = _remediation_metrics(records)

    dimension_averages = {
        key: round(dimension_totals[key] / completed_count, 1) if completed_count else 0.0
        for key in DIMENSIONS
    }
    top_dimension = (
        max(dimension_averages, key=lambda key: dimension_averages[key])
        if dimension_averages
        else "physical"
    )

    recent_items = [
        _serialize_recent_item(
            item,
            agency_context={"dimension_averages": dimension_averages, "report_count": completed_count},
        )
        for item in records[:limit]
    ]
    alerts = _build_alerts(
        total_itineraries=total_itineraries,
        pending_count=pending_count,
        high_risk_count=high_risk_count,
        high_risk_rate=high_risk_rate,
        avg_score=avg_score,
        top_dimension=top_dimension,
    )
    distribution = [
        {
            "risk_level": level,
            "count": distribution_map[level],
            "ratio_pct": round(distribution_map[level] / completed_count * 100, 1) if completed_count else 0.0,
        }
        for level in RISK_LEVELS
    ]

    portfolio = {
        "headline": _portfolio_headline(scope["mode"], total_itineraries, high_risk_count, avg_score),
        "operating_posture": _operating_posture(high_risk_rate, unsellable_count, pending_count),
        "average_score": avg_score,
        "completion_rate_pct": completion_rate,
        "high_risk_rate_pct": high_risk_rate,
        "top_dimension": top_dimension,
        "top_dimension_label": DIMENSIONS[top_dimension],
        "top_dimension_score": dimension_averages[top_dimension],
    }

    priority_actions = _build_priority_actions(
        pending_count=pending_count,
        high_risk_rate=high_risk_rate,
        unsellable_count=unsellable_count,
        top_dimension=top_dimension,
    )

    return {
        "scope": scope,
        "metrics": {
            "total_itineraries": total_itineraries,
            "pending_count": pending_count,
            "completed_count": completed_count,
            "high_risk_count": high_risk_count,
            "unsellable_count": unsellable_count,
            "average_score": avg_score,
            "completion_rate_pct": completion_rate,
            "high_risk_rate_pct": high_risk_rate,
            "remediation_total": remediation["total"],
            "remediation_closed": remediation["closed"],
            "remediation_closure_rate_pct": remediation["closure_rate_pct"],
            "retest_total": remediation["retest_total"],
            "retest_passed": remediation["retest_passed"],
            "retest_pass_rate_pct": remediation["retest_pass_rate_pct"],
            "remediation_data_source": remediation["data_source"],
        },
        "portfolio": portfolio,
        "risk_distribution": distribution,
        "dimension_averages": dimension_averages,
        "alerts": alerts,
        "priority_actions": priority_actions,
        "recent_itineraries": recent_items,
        "view_strategy": _view_strategy(user, scope),
        "template_config_entry": _template_config_entry(user, scope),
    }


def _scope_payload(user: dict) -> dict[str, Any]:
    agency_id = current_agency_uuid(user)
    if is_admin(user):
        return {"mode": "admin", "label": "管理员全局视图", "agency_id": None}
    if agency_id is not None:
        return {"mode": "agency", "label": "机构组合视图", "agency_id": str(agency_id)}
    return {"mode": "personal", "label": "个人工作台视图", "agency_id": None}


def _serialize_recent_item(item: Any, agency_context: dict[str, Any] | None = None) -> dict[str, Any]:
    report = getattr(item, "risk_report", None)
    structured_data = getattr(item, "structured_data", None) or {}
    sri = None
    if report is not None:
        sri = build_sri_profile(
            {
                "risk_level": getattr(report, "risk_level", None),
                "overall_score": getattr(report, "overall_score", None),
                "dimension_scores": getattr(report, "dimension_scores", None) or {},
            },
            structured_data,
            agency_context,
        )

    title = getattr(item, "title", None) or getattr(item, "original_filename", None) or "未命名线路"
    created_at = getattr(item, "created_at", None)
    return {
        "id": str(item.id),
        "title": title,
        "status": getattr(item, "status", "uploaded"),
        "created_at": created_at.isoformat() if created_at else "",
        "risk_level": getattr(report, "risk_level", None) if report is not None else None,
        "overall_score": float(getattr(report, "overall_score", 0) or 0) if report is not None else None,
        "top_dimension": sri["portfolio"]["peak_dimension"] if sri else None,
        "top_dimension_label": sri["portfolio"]["peak_dimension_label"] if sri else None,
        "peak_day": sri["portfolio"]["peak_day"] if sri else None,
        "peak_value": sri["portfolio"]["peak_value"] if sri else None,
    }


def _remediation_metrics(records: list[Any]) -> dict[str, Any]:
    remediation_records = [
        record
        for item in records
        for record in (getattr(item, "remediation_records", None) or [])
    ]
    total = len(remediation_records)
    closed = sum(1 for record in remediation_records if _is_closed_remediation(getattr(record, "status", "")))
    retested = [
        record
        for record in remediation_records
        if str(getattr(record, "retest_status", "") or "").lower() in {"passed", "failed"}
    ]
    retest_passed = sum(1 for record in retested if str(getattr(record, "retest_status", "") or "").lower() == "passed")
    return {
        "total": total,
        "closed": closed,
        "closure_rate_pct": round(closed / total * 100, 1) if total else 0.0,
        "retest_total": len(retested),
        "retest_passed": retest_passed,
        "retest_pass_rate_pct": round(retest_passed / len(retested) * 100, 1) if retested else 0.0,
        "data_source": "database" if total else "database_empty",
    }


def _is_closed_remediation(status: str) -> bool:
    return str(status or "").lower() in {"closed", "completed", "resolved", "verified"}


def _view_strategy(user: dict, scope: dict[str, Any]) -> dict[str, Any]:
    role = str(user.get("role") or "anonymous")
    if role == "admin":
        permissions = ["全局机构组合", "模板配置", "整改复测事实", "导出与审计"]
        hidden_sections: list[str] = []
    elif role in {"agency_admin", "manager", "risk_manager"} or scope["mode"] == "agency":
        permissions = ["本机构组合", "整改复测事实", "报告导出"]
        hidden_sections = ["全局机构排行"]
    else:
        permissions = ["本人线路", "本人整改任务"]
        hidden_sections = ["机构基准配置", "全局机构排行", "模板发布"]
    return {
        "role": role,
        "scope_mode": scope["mode"],
        "title": {
            "admin": "管理员权限视图",
            "agency_admin": "机构管理员视图",
            "manager": "机构管理视图",
            "risk_manager": "风控负责人视图",
            "user": "个人执行视图",
        }.get(role, "受限视图"),
        "permissions": permissions,
        "hidden_sections": hidden_sections,
        "can_manage_templates": scope["mode"] in {"admin", "agency"} or role in {"agency_admin", "manager", "risk_manager"},
    }


def _template_config_entry(user: dict, scope: dict[str, Any]) -> dict[str, Any]:
    strategy = _view_strategy(user, scope)
    enabled = bool(strategy["can_manage_templates"])
    return {
        "enabled": enabled,
        "href": "/dashboard/templates",
        "label": "机构标准模板配置",
        "description": "维护高频整改主题、复测闸门和报告输出模板。",
        "disabled_reason": None if enabled else "当前角色仅可查看本人线路，不能发布机构模板。",
    }


def _build_alerts(
    *,
    total_itineraries: int,
    pending_count: int,
    high_risk_count: int,
    high_risk_rate: float,
    avg_score: float,
    top_dimension: str,
) -> list[dict[str, str]]:
    if total_itineraries == 0:
        return [
            {
                "severity": "info",
                "title": "等待首条线路进入组合视图",
                "detail": "上传并完成至少一条线路后，机构级 KRI、分布和整改优先级才会形成。",
            }
        ]

    alerts: list[dict[str, str]] = []
    if high_risk_count:
        alerts.append(
            {
                "severity": "critical" if high_risk_rate >= 40 else "warning",
                "title": "高风险线路占比需要管理层关注",
                "detail": f"当前已完成线路中有 {high_risk_count} 条处于高风险/不可售区间，占比 {high_risk_rate}%。",
            }
        )
    if pending_count:
        alerts.append(
            {
                "severity": "info",
                "title": "仍有线路待进入正式裁判",
                "detail": f"当前仍有 {pending_count} 条线路处于上传或处理中，建议优先完成评估形成完整组合视图。",
            }
        )
    if avg_score >= 45:
        alerts.append(
            {
                "severity": "warning",
                "title": "组合平均分处于整改区间",
                "detail": f"平均总分 {avg_score}，建议以{DIMENSIONS[top_dimension]}维度作为下一轮标准化整改抓手。",
            }
        )
    return alerts[:3]


def _portfolio_headline(scope_mode: str, total_itineraries: int, high_risk_count: int, avg_score: float) -> str:
    if total_itineraries == 0:
        return "当前还没有可用于机构判断的已上传线路。"
    scope_label = {
        "admin": "全局组合",
        "agency": "机构组合",
        "personal": "个人组合",
    }.get(scope_mode, "组合")
    return f"{scope_label}已纳入 {total_itineraries} 条线路，当前平均分 {avg_score}，其中 {high_risk_count} 条需要重点整改。"


def _operating_posture(high_risk_rate: float, unsellable_count: int, pending_count: int) -> str:
    if unsellable_count > 0:
        return "存在不可售线路，建议维持风控委员会前置审批。"
    if high_risk_rate >= 40:
        return "高风险占比较高，建议按整改项目制而非日常上架制管理。"
    if pending_count > 0:
        return "组合正在扩充，当前判断仍需等待更多线路完成正式裁判。"
    return "当前组合可按常规风控节奏运转，重点关注新增线路的早期筛查。"


def _build_priority_actions(
    *,
    pending_count: int,
    high_risk_rate: float,
    unsellable_count: int,
    top_dimension: str,
) -> list[str]:
    actions = [
        f"把{DIMENSIONS[top_dimension]}维度设为下轮机构标准模板的第一整改主题。",
    ]
    if unsellable_count:
        actions.append("先冻结不可售线路的继续销售动作，形成单独整改与复测清单。")
    if high_risk_rate >= 40:
        actions.append("为高风险线路建立机构级复测闸门，避免未整改直接进入销售。")
    if pending_count:
        actions.append("补齐待处理线路评估，避免组合指标被未完成样本稀释。")
    return actions[:4]
