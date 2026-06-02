"""准确率验证引擎 — Phase C 灰度上线.

对比 LLM 提取结果 vs 人工标注 ground truth,
支持逐字段匹配 (精确 / 数值容差 / 布尔 / 枚举).
"""

from dataclasses import dataclass
from typing import SupportsFloat, SupportsIndex, cast

NUMERIC_TOLERANCE = 0.10  # ±10%
NUMERIC_FIELDS = {
    "total_days", "max_altitude", "max_daily_walking_meters",
    "max_consecutive_active_days", "avg_free_time_hours",
    "daily_avg_sites", "nearest_hospital_km",
}
BOOLEAN_FIELDS = {
    "has_rest_day", "medical_access_guaranteed",
    "has_emergency_procedure", "has_forced_shopping",
    "room_sharing_forced", "has_senior_meal_option",
    "insurance_included", "has_24h_service",
}
STRING_FIELDS = {
    "trip_name", "earliest_departure_time",
}


@dataclass
class FieldAccuracyResult:
    field: str
    value_expected: object
    value_actual: object
    match: bool
    category: str  # exact_match | numeric_tolerance | boolean


@dataclass
class AccuracyValidator:
    tolerance: float = NUMERIC_TOLERANCE

    def _classify(self, field: str) -> str:
        if field in NUMERIC_FIELDS:
            return "numeric_tolerance"
        if field in BOOLEAN_FIELDS:
            return "boolean"
        return "exact_match"

    def _compare(self, category: str, expected: object, actual: object) -> bool:
        """单字段对比."""
        if expected is None and actual is None:
            return True
        if expected is None or actual is None:
            return False

        if category == "numeric_tolerance":
            try:
                exp = float(cast(str | SupportsFloat | SupportsIndex, expected))
                act = float(cast(str | SupportsFloat | SupportsIndex, actual))
                if exp == 0:
                    return act == 0
                return abs(exp - act) / abs(exp) <= self.tolerance
            except (TypeError, ValueError):
                return False

        if category == "boolean":
            exp_bool = bool(expected)
            act_bool = bool(actual)
            return exp_bool == act_bool

        # exact_match
        return str(expected).strip().lower() == str(actual).strip().lower()

    def validate(
        self, expected: dict, actual: dict
    ) -> list[FieldAccuracyResult]:
        """逐字段验证, 返回每个字段的匹配结果."""
        results: list[FieldAccuracyResult] = []

        for field, expected_value in expected.items():
            if field in ("extraction_confidence", "daily_schedules"):
                continue  # 跳过置信度字段和复杂嵌套结构
            category = self._classify(field)
            actual_value = actual.get(field)
            match = self._compare(category, expected_value, actual_value)
            results.append(FieldAccuracyResult(
                field=field,
                value_expected=expected_value,
                value_actual=actual_value,
                match=match,
                category=category,
            ))

        return results
