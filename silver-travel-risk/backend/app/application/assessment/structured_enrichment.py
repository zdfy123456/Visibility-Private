"""Deterministic enrichment for LLM structured itinerary data."""

from __future__ import annotations

import re
from copy import deepcopy
from typing import Any


def enrich_structured_data(structured_data: dict[str, Any] | None, raw_text: str = "") -> dict[str, Any]:
    """Fill directly parseable risk fields that the LLM may leave as null.

    The rule engine is intentionally simple and only reads structured fields.
    This function keeps that contract while recovering explicit values from the
    original text and daily schedule activity strings.
    """
    data: dict[str, Any] = deepcopy(structured_data or {})
    text = _build_text(data, raw_text)

    _set_numeric_max(data, "max_daily_walking_meters", _extract_walking_load(text, data))
    _set_numeric_max(data, "max_consecutive_drive_hours", _extract_drive_hours(text))
    if data.get("max_daily_hours") is None and data.get("max_consecutive_drive_hours") is not None:
        data["max_daily_hours"] = data["max_consecutive_drive_hours"]

    if data.get("shopping_stops_count") is None:
        shopping_count = _extract_shopping_count(text)
        if shopping_count is not None:
            data["shopping_stops_count"] = shopping_count

    total_days = _as_int(data.get("total_days"))
    schedules = data.get("daily_schedules") if isinstance(data.get("daily_schedules"), list) else []
    if data.get("has_rest_day") is None and total_days and total_days >= 3:
        data["has_rest_day"] = bool(re.search(r"(休息日|全天休息|休整)", text))
    if data.get("max_consecutive_active_days") is None and schedules:
        data["max_consecutive_active_days"] = total_days or len(schedules)

    _set_bool_if_missing(data, "has_free_time", bool(re.search(r"自由活动|自由安排", text)))
    if text:
        _set_bool_if_missing(
            data,
            "is_overseas",
            bool(re.search(r"出境|境外|日本|韩国|泰国|新加坡|欧洲|北海道", text)),
        )
    if data.get("has_alternative_plan") is None and text:
        data["has_alternative_plan"] = bool(re.search(r"替代方案|备选方案|可选线路|不参加.*安排", text))

    if data.get("has_emergency_procedure") is False:
        _set_bool_if_missing(data, "has_accident_process", False)
        _set_bool_if_missing(data, "has_emergency_contact", False)
    if re.search(r"未写明.*(氧气瓶|急救包|血压监测)", text):
        _set_bool_if_missing(data, "has_first_aid_kit", False)
    if re.search(r"未写明.*(撤离车|备用车|转运车)", text):
        _set_bool_if_missing(data, "has_backup_vehicle", False)

    if re.search(r"未标注.*(风险|高海拔|报名限制|家属确认)", text):
        _set_bool_if_missing(data, "has_risk_disclosure", False)
    if re.search(r"未标注.*(单次最长车程|每日步数|行程强度)", text):
        _set_bool_if_missing(data, "intensity_disclosed", False)
    if re.search(r"未标注.*(每日步数|步行距离|步数)", text):
        _set_bool_if_missing(data, "walking_distance_disclosed", False)
    if re.search(r"未标注.*(报名限制|体力要求|慢病人群)", text):
        _set_bool_if_missing(data, "physical_requirement_disclosed", False)

    return data


def _build_text(data: dict[str, Any], raw_text: str) -> str:
    parts: list[str] = [raw_text or ""]
    schedules = data.get("daily_schedules")
    if isinstance(schedules, list):
        for item in schedules:
            if isinstance(item, dict):
                parts.append(str(item.get("activities") or ""))
    return "\n".join(part for part in parts if part)


def _extract_walking_load(text: str, data: dict[str, Any]) -> float | None:
    values: list[float] = []
    schedules = data.get("daily_schedules")
    if isinstance(schedules, list):
        for item in schedules:
            if isinstance(item, dict):
                value = _as_float(item.get("walking_meters"))
                if value:
                    values.append(value)

    for match in re.finditer(r"(\d+(?:\.\d+)?)\s*(万)?\s*步", text):
        value = float(match.group(1)) * (10000 if match.group(2) else 1)
        values.append(value)

    km_patterns = (
        r"(?:步行|徒步|栈道|上行|下行|游览)[^。；，,\n]{0,24}?(\d+(?:\.\d+)?)\s*(?:公里|千米|km)",
        r"(\d+(?:\.\d+)?)\s*(?:公里|千米|km)[^。；，,\n]{0,16}?(?:步行|徒步|栈道)",
    )
    for pattern in km_patterns:
        for match in re.finditer(pattern, text, flags=re.IGNORECASE):
            values.append(float(match.group(1)) * 1000)

    return max(values) if values else None


def _extract_drive_hours(text: str) -> float | None:
    values: list[float] = []
    pattern = r"(?:车程|乘车|大巴|行驶|驾驶)[^。；\n]{0,36}?(\d+(?:\.\d+)?)(?:\s*(?:-|~|至|到)\s*(\d+(?:\.\d+)?))?\s*(?:小时|h)"
    for match in re.finditer(pattern, text, flags=re.IGNORECASE):
        first = float(match.group(1))
        second = float(match.group(2)) if match.group(2) else first
        values.append(max(first, second))
    return max(values) if values else None


def _extract_shopping_count(text: str) -> int | None:
    explicit = [
        int(match.group(1))
        for match in re.finditer(r"(\d+)\s*个购物(?:店|点|停靠点)?", text)
    ]
    if explicit:
        return max(explicit)

    keywords = ("购物", "土特产", "藏药", "乳胶", "自费项目")
    count = sum(1 for keyword in keywords if keyword in text)
    return count or None


def _set_numeric_max(data: dict[str, Any], key: str, value: float | None) -> None:
    if value is None:
        return
    current = _as_float(data.get(key))
    if current is None or value > current:
        data[key] = int(value) if value.is_integer() else value


def _set_bool_if_missing(data: dict[str, Any], key: str, value: bool) -> None:
    if data.get(key) is None:
        data[key] = value


def _as_float(value: Any) -> float | None:
    if isinstance(value, bool) or value is None:
        return None
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def _as_int(value: Any) -> int | None:
    number = _as_float(value)
    return int(number) if number is not None else None
