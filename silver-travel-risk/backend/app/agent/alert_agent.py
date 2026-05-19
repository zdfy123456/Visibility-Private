"""Alert Agent — 行中 Kill Rule 实时告警 + 紧急通知.

检测行中动态评估中的触发规则, 生成分级告警:
  - warning: 风险叠加 (海拔 > 3500m, 医院 > 30km)
  - critical: Kill Rule 触发 (超高海拔, 极端天气等)

告警通道:
  1. Redis Streams / WebSocket (实时推送前端)
  2. 结构化日志 (审计)
  3. V2 可扩展: Webhook (钉钉/飞书), SMS, Email
"""

from __future__ import annotations

import time
from dataclasses import dataclass, field
from enum import Enum
from typing import Any

from app.core.logging import get_logger
from app.events.bootstrap import get_publisher
from app.events.schemas import (
    EventType,
    LiveAlertPayload,
    event_to_envelope,
)

logger = get_logger(__name__)


class AlertSeverity(Enum):
    WARNING = "warning"
    CRITICAL = "critical"


@dataclass
class AlertRule:
    """单条告警规则 — 触发条件 + 消息."""
    rule_id: str
    reason: str
    severity: AlertSeverity = AlertSeverity.WARNING
    dimension: str = ""
    recovery_hint: str = ""


@dataclass
class AlertResult:
    """告警评估结果."""
    triggered: bool
    severity: AlertSeverity = AlertSeverity.WARNING
    message: str = ""
    rules: list[AlertRule] = field(default_factory=list)
    snapshot_id: str = ""
    itinerary_id: str = ""
    location: dict[str, float] = field(default_factory=dict)
    elapsed_ms: float = 0.0


# ── 内建告警规则 ────────────────────────────────────────────────

_BUILTIN_ALERT_RULES: list[dict[str, Any]] = [
    {
        "rule_id": "alert-altitude-extreme",
        "condition": "altitude > 4500",
        "severity": "critical",
        "message": "当前位置海拔超过 4500m，极高高原反应风险",
        "recovery": "立即下撤至 3500m 以下，密切观察乘员状态",
    },
    {
        "rule_id": "alert-altitude-high",
        "condition": "altitude > 3500",
        "severity": "warning",
        "message": "当前位置海拔超过 3500m，高原反应风险增加",
        "recovery": "减缓活动节奏，确保充足休息和补水",
    },
    {
        "rule_id": "alert-hospital-far",
        "condition": "hospital_distance_km > 50",
        "severity": "critical",
        "message": "最近医院距离超过 50km，紧急医疗响应时间过长",
        "recovery": "确认紧急转运方案，携带急救药品",
    },
    {
        "rule_id": "alert-hospital-moderate",
        "condition": "hospital_distance_km > 30",
        "severity": "warning",
        "message": "最近医院距离超过 30km，注意医疗保障",
        "recovery": "记录沿途医疗点位置，确保通讯畅通",
    },
    {
        "rule_id": "alert-weather-extreme-cold",
        "condition": "temperature < 0",
        "severity": "warning",
        "message": "当前气温低于 0°C，失温风险",
        "recovery": "添加保暖衣物，缩短户外停留时间",
    },
    {
        "rule_id": "alert-weather-extreme-hot",
        "condition": "temperature > 38",
        "severity": "warning",
        "message": "当前气温超过 38°C，中暑风险",
        "recovery": "避免正午户外活动，增加补水频率",
    },
    {
        "rule_id": "alert-wind-strong",
        "condition": "wind_speed > 20",
        "severity": "warning",
        "message": "当前风速超过 20m/s，户外活动风险增加",
        "recovery": "避免高空/临水活动，选择室内替代方案",
    },
    {
        "rule_id": "alert-health-not-normal",
        "condition": "health_status != '正常'",
        "severity": "warning",
        "message": "乘员健康状态异常",
        "recovery": "立即评估是否需要就医，暂停行程等待恢复",
    },
]


# ═════════════════════════════════════════════════════════════
# AlertAgent
# ═════════════════════════════════════════════════════════════

class AlertAgent:
    """行中告警 Agent — 检测风险条件, 生成分级告警并推送.

    用法:
        agent = AlertAgent()
        result = await agent.evaluate(
            altitude=4200,
            hospital_distance_km=35,
            temperature=15,
            wind_speed=8,
            health_status="正常",
            itinerary_id="...",
            snapshot_id="...",
            location={"lat": 26.88, "lon": 100.23},
        )
        if result.triggered:
            # 已自动推送告警到 WebSocket
            pass
    """

    def __init__(self, rules: list[dict[str, Any]] | None = None) -> None:
        self._rules = rules or _BUILTIN_ALERT_RULES

    # ── 评估 ───────────────────────────────────────────────

    def evaluate_sync(
        self,
        altitude: float = 0,
        hospital_distance_km: float = 999,
        temperature: float = 20,
        wind_speed: float = 0,
        health_status: str = "正常",
        triggered_kill_rules: list[dict[str, Any]] | None = None,
    ) -> AlertResult:
        """同步评估告警条件 (不推送)."""
        t_start = time.time()
        triggered: list[AlertRule] = []

        # 环境变量 → 本地简单 DSL 求值
        env: dict[str, Any] = {
            "altitude": altitude,
            "hospital_distance_km": hospital_distance_km,
            "temperature": temperature,
            "wind_speed": wind_speed,
            "health_status": health_status,
        }

        for rule_def in self._rules:
            cond = rule_def["condition"]
            if self._eval_condition(cond, env):
                triggered.append(AlertRule(
                    rule_id=rule_def["rule_id"],
                    reason=rule_def.get("message", cond),
                    severity=AlertSeverity(rule_def.get("severity", "warning")),
                    recovery_hint=rule_def.get("recovery", ""),
                ))

        # 合并 Kill Rule 触发
        for kr in (triggered_kill_rules or []):
            kr_severity = kr.get("severity", "critical")
            triggered.append(AlertRule(
                rule_id=kr.get("rule_id", kr.get("rule_name", "")),
                reason=kr.get("reason", ""),
                severity=AlertSeverity(kr_severity),
            ))

        has_critical = any(r.severity == AlertSeverity.CRITICAL for r in triggered)
        severity = AlertSeverity.CRITICAL if has_critical else (
            AlertSeverity.WARNING if triggered else AlertSeverity.WARNING
        )

        # 构建消息
        if triggered:
            rules_text = "; ".join(r.reason for r in triggered)
            message = f"检测到 {len(triggered)} 项风险: {rules_text}"
        else:
            message = ""

        return AlertResult(
            triggered=len(triggered) > 0,
            severity=severity,
            message=message,
            rules=triggered,
            elapsed_ms=(time.time() - t_start) * 1000,
        )

    async def evaluate(
        self,
        altitude: float = 0,
        hospital_distance_km: float = 999,
        temperature: float = 20,
        wind_speed: float = 0,
        health_status: str = "正常",
        triggered_kill_rules: list[dict[str, Any]] | None = None,
        itinerary_id: str = "",
        snapshot_id: str = "",
        location: dict[str, float] | None = None,
        trace_id: str = "",
    ) -> AlertResult:
        """异步评估并推送告警事件."""
        result = self.evaluate_sync(
            altitude=altitude,
            hospital_distance_km=hospital_distance_km,
            temperature=temperature,
            wind_speed=wind_speed,
            health_status=health_status,
            triggered_kill_rules=triggered_kill_rules,
        )

        result.snapshot_id = snapshot_id
        result.itinerary_id = itinerary_id
        result.location = location or {}

        if result.triggered:
            await self._push_alert(result, trace_id)

        return result

    # ── 推送 ───────────────────────────────────────────────

    async def _push_alert(self, result: AlertResult, trace_id: str) -> None:
        """推送告警事件到 Redis Streams."""
        try:
            publisher = get_publisher()
            payload = LiveAlertPayload(
                snapshot_id=result.snapshot_id,
                itinerary_id=result.itinerary_id,
                alert_level=result.severity.value,
                message=result.message,
                triggered_rules=[
                    {
                        "rule_id": r.rule_id,
                        "reason": r.reason,
                        "severity": r.severity.value,
                        "recovery_hint": r.recovery_hint,
                    }
                    for r in result.rules
                ],
                location=result.location,
            )
            envelope = event_to_envelope(
                EventType.LIVE_ALERT,
                payload,
                trace_id=trace_id,
                itinerary_id=result.itinerary_id,
            )
            await publisher.publish_envelope(envelope)

            logger.info("alert_pushed",
                        severity=result.severity.value,
                        rule_count=len(result.rules),
                        itinerary_id=result.itinerary_id)
        except Exception as exc:
            logger.error("alert_push_failed", error=str(exc))

    # ── 简单条件求值 ───────────────────────────────────────

    @staticmethod
    def _eval_condition(condition: str, env: dict[str, Any]) -> bool:
        """求值简单 DSL 条件 (安全: 仅允许比较运算符)."""
        try:
            cond = condition.strip()
            # 解析 "key op value"
            for op in (">=", "<=", "!=", ">", "<", "=="):
                if op in cond:
                    left, right = cond.split(op, 1)
                    left = left.strip()
                    right = right.strip().strip("'\"")
                    if left not in env:
                        return False
                    lhs = float(env[left]) if isinstance(env[left], (int, float)) else str(env[left])
                    rhs = float(right) if right.replace(".", "", 1).lstrip("-").isdigit() else right
                    if op == ">":
                        return float(lhs) > float(rhs)  # type: ignore[arg-type]
                    if op == "<":
                        return float(lhs) < float(rhs)  # type: ignore[arg-type]
                    if op == ">=":
                        return float(lhs) >= float(rhs)  # type: ignore[arg-type]
                    if op == "<=":
                        return float(lhs) <= float(rhs)  # type: ignore[arg-type]
                    if op == "!=":
                        return str(lhs) != str(rhs)
                    if op == "==":
                        return str(lhs) == str(rhs)
            return False
        except Exception:
            return False


# ── 工厂 ──────────────────────────────────────────────────────

_alert_agent: AlertAgent | None = None


def get_alert_agent() -> AlertAgent:
    """获取全局 AlertAgent 单例."""
    global _alert_agent
    if _alert_agent is None:
        _alert_agent = AlertAgent()
    return _alert_agent
