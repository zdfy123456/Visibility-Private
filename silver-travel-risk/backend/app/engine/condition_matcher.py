"""共享条件匹配器 — 所有引擎模块共用的规则条件评估逻辑."""

from collections.abc import Callable
from typing import Any

# 完整操作符集合 (kill_rules + dimension_scorer + stacking_engine 的超集)
_OPERATORS: dict[str, Callable[[Any, Any], bool]] = {
    "gt": lambda a, v: a > v,
    "gte": lambda a, v: a >= v,
    "lt": lambda a, v: a < v,
    "lte": lambda a, v: a <= v,
    "eq": lambda a, v: a == v,
    "neq": lambda a, v: a != v,
    "in": lambda a, v: a in v,
    "contains": lambda a, v: v in a if isinstance(a, str) else False,
}


def match_condition(condition: dict[str, Any], data: dict[str, Any]) -> bool:
    """评估单个条件是否匹配。

    condition 格式: {"field": "total_days", "op": "gte", "value": 5}
    """
    field = condition.get("field")
    op = condition.get("op")
    value = condition.get("value")
    if not isinstance(field, str) or not isinstance(op, str):
        return False
    actual = data.get(field)
    if actual is None:
        return False
    handler = _OPERATORS.get(op)
    if handler is None:
        return False
    try:
        return handler(actual, value)
    except (TypeError, ValueError):
        return False


def match_all_conditions(conditions: list[dict[str, Any]], data: dict[str, Any]) -> bool:
    """评估所有条件是否同时满足 (AND 逻辑)。"""
    return all(match_condition(cond, data) for cond in conditions)
