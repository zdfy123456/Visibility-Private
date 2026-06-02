"""DashScope 用量监控 — Phase C 灰度上线.

追踪 LLM API 调用的 token 消耗 → 费用计算 → Prometheus 指标,
支持月度预算告警 (80%/90%/100%)。

定价参考: https://help.aliyun.com/zh/model-studio/getting-started/models
(2026-05 定价, 可能变化)
"""

from __future__ import annotations

import time
from collections import defaultdict

from app.config import settings
from app.core.logging import get_logger
from app.observability.metrics import DASHSCOPE_BUDGET_REMAINING, DASHSCOPE_COST_CNY

logger = get_logger(__name__)

# ── 模型定价 (CNY per 1K tokens) ──────────────────────────
# 格式: {model_name: (input_price, output_price)}
PRICING: dict[str, tuple[float, float]] = {
    "qwen-plus": (0.004, 0.012),
    "qwen-max": (0.020, 0.060),
    "qwen-turbo": (0.003, 0.006),
    "qwen-plus-latest": (0.004, 0.012),
    "qwen-max-latest": (0.020, 0.060),
    "qwen-turbo-latest": (0.003, 0.006),
}

# 进程内累计 (幂等: Prometheus Counter 是最终来源)
_monthly_cost: float = 0.0
_monthly_tokens: dict[str, int] = defaultdict(int)  # {"input": N, "output": M}
_month_start: float = time.time()


def _get_price(model: str) -> tuple[float, float]:
    """按模型名查找定价, 未注册模型默认按 qwen-plus 计费."""
    for key, price in PRICING.items():
        if model.startswith(key):
            return price
    return PRICING["qwen-plus"]


def calculate_cost(model: str, input_tokens: int, output_tokens: int) -> float:
    """计算单次调用的费用 (CNY)."""
    in_price, out_price = _get_price(model)
    return (input_tokens / 1000) * in_price + (output_tokens / 1000) * out_price


def record_llm_cost(
    model: str,
    input_tokens: int = 0,
    output_tokens: int = 0,
) -> float:
    """记录 LLM 调用费用, 更新 Prometheus 指标。

    在 record_llm_call() 之后调用。返回本次调用费用。
    """
    global _monthly_cost
    cost = calculate_cost(model, input_tokens, output_tokens)

    if cost > 0:
        DASHSCOPE_COST_CNY.add(cost, {"model": model, "provider": "dashscope"})
        _monthly_cost += cost

    _monthly_tokens["input"] += input_tokens
    _monthly_tokens["output"] += output_tokens

    # 更新预算剩余
    remaining = max(0, settings.DASHSCOPE_MONTHLY_BUDGET_CNY - _monthly_cost)
    DASHSCOPE_BUDGET_REMAINING.set(remaining)

    return cost


def check_budget_alert(cost_before: float = 0.0) -> str | None:
    """检查月度预算告警阈值, 返回告警等级或 None。

    80% → WARNING, 90% → CRITICAL, 100% → EXCEEDED。
    跨阈值时触发 (传入 cost_before 判断是否刚跨越阈值)。
    """
    budget = settings.DASHSCOPE_MONTHLY_BUDGET_CNY
    if budget <= 0:
        return None

    ratio = _monthly_cost / budget
    ratio_before = cost_before / budget if budget > 0 else 0

    if ratio >= 1.0 and ratio_before < 1.0:
        logger.error("dashscope_budget_exceeded", monthly_cost=_monthly_cost, budget=budget)
        return "EXCEEDED"
    if ratio >= 0.9 and ratio_before < 0.9:
        logger.error("dashscope_budget_critical", ratio=f"{ratio:.0%}", monthly_cost=_monthly_cost, budget=budget)
        return "CRITICAL"
    if ratio >= 0.8 and ratio_before < 0.8:
        logger.warning("dashscope_budget_warning", ratio=f"{ratio:.0%}", monthly_cost=_monthly_cost, budget=budget)
        return "WARNING"
    return None


def get_usage_summary() -> dict:
    """返回当月用量摘要 (供 Admin API)."""
    budget = settings.DASHSCOPE_MONTHLY_BUDGET_CNY
    return {
        "monthly_cost_cny": round(_monthly_cost, 4),
        "monthly_budget_cny": budget,
        "budget_ratio": round(_monthly_cost / budget, 4) if budget > 0 else 0.0,
        "monthly_tokens_input": _monthly_tokens["input"],
        "monthly_tokens_output": _monthly_tokens["output"],
        "monthly_tokens_total": _monthly_tokens["input"] + _monthly_tokens["output"],
        "pricing_model": settings.DASHSCOPE_MODEL,
    }
