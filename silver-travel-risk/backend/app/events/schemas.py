"""Event Schema — 事件驱动架构的核心类型定义.

Stream 分区:
    events:assessment  — assessment.completed, kill_rule.triggered
    events:report      — report.ready
    events:agent       — agent.step, agent.error, agent.trace
    events:feedback    — feedback.collected
    retry:events       — 重试队列
    dlq:events         — 死信队列
"""

from __future__ import annotations

import uuid
from datetime import UTC, datetime
from enum import Enum
from typing import Any

from pydantic import BaseModel, Field

# ═════════════════════════════════════════════════════════════
# 事件类型
# ═════════════════════════════════════════════════════════════

class EventType(str, Enum):
    ASSESSMENT_COMPLETED = "assessment.completed"
    REPORT_READY = "report.ready"
    KILL_RULE_TRIGGERED = "kill_rule.triggered"
    FEEDBACK_COLLECTED = "feedback.collected"
    AGENT_STEP = "agent.step"
    AGENT_ERROR = "agent.error"
    AGENT_TRACE = "agent.trace"
    # 行中动态评估
    LIVE_CHECKIN = "live.checkin"
    LIVE_ALERT = "live.alert"
    LIVE_SNAPSHOT = "live.snapshot"


# ═════════════════════════════════════════════════════════════
# Stream 名称常量
# ═════════════════════════════════════════════════════════════

STREAM_ASSESSMENT = "events:assessment"
STREAM_REPORT = "events:report"
STREAM_AGENT = "events:agent"
STREAM_FEEDBACK = "events:feedback"
STREAM_LIVE = "events:live"
STREAM_RETRY = "retry:events"
STREAM_DLQ = "dlq:events"

# EventType → Stream 映射
EVENT_STREAM_MAP: dict[EventType, str] = {
    EventType.ASSESSMENT_COMPLETED: STREAM_ASSESSMENT,
    EventType.KILL_RULE_TRIGGERED: STREAM_ASSESSMENT,
    EventType.REPORT_READY: STREAM_REPORT,
    EventType.AGENT_STEP: STREAM_AGENT,
    EventType.AGENT_ERROR: STREAM_AGENT,
    EventType.AGENT_TRACE: STREAM_AGENT,
    EventType.FEEDBACK_COLLECTED: STREAM_FEEDBACK,
    EventType.LIVE_CHECKIN: STREAM_LIVE,
    EventType.LIVE_ALERT: STREAM_LIVE,
    EventType.LIVE_SNAPSHOT: STREAM_LIVE,
}

# Consumer group 名称
CONSUMER_GROUP = "silver-risk-workers"
CONSUMER_GROUPS = {
    STREAM_ASSESSMENT: CONSUMER_GROUP,
    STREAM_REPORT: CONSUMER_GROUP,
    STREAM_AGENT: CONSUMER_GROUP,
    STREAM_FEEDBACK: CONSUMER_GROUP,
    STREAM_LIVE: CONSUMER_GROUP,
}

# 所有 Stream 列表 (初始化用)
ALL_STREAMS = [
    STREAM_ASSESSMENT,
    STREAM_REPORT,
    STREAM_AGENT,
    STREAM_FEEDBACK,
    STREAM_LIVE,
    STREAM_RETRY,
    STREAM_DLQ,
]


# ═════════════════════════════════════════════════════════════
# 事件载荷
# ═════════════════════════════════════════════════════════════

class AssessmentCompletedPayload(BaseModel):
    """assessment.completed — 评估流水线完成."""
    itinerary_id: str
    risk_level: str
    overall_score: float
    dimension_scores: dict[str, float] = Field(default_factory=dict)
    triggered_kill_rules: list[dict[str, Any]] = Field(default_factory=list)
    pipeline_duration_ms: float = 0.0
    orchestrator: str = "langgraph"


class ReportReadyPayload(BaseModel):
    """report.ready — 报告已生成并持久化."""
    itinerary_id: str
    report_id: str = ""
    risk_level: str
    overall_score: float
    summary_text: str = ""


class KillRuleTriggeredPayload(BaseModel):
    """kill_rule.triggered — 一票否决规则被触发."""
    itinerary_id: str
    rule_id: str
    rule_name: str
    severity: str = "critical"
    reason: str = ""
    dimension: str = ""


class FeedbackCollectedPayload(BaseModel):
    """feedback.collected — 用户提交反馈."""
    itinerary_id: str
    report_id: str = ""
    rating: int = 0          # 1-5
    comment: str = ""
    category: str = ""       # accuracy / usability / suggestion


class AgentStepPayload(BaseModel):
    """agent.step — 单个 Agent 步骤完成."""
    step: str                # safety_guard / extractor / assessor / reporter / rag_enhance
    status: str              # started / done / retry / fallback
    duration_ms: float = 0.0
    retry_count: int = 0
    metadata: dict[str, Any] = Field(default_factory=dict)


class AgentErrorPayload(BaseModel):
    """agent.error — Agent 步骤出错."""
    step: str
    error: str
    retry_count: int = 0
    will_retry: bool = False
    will_fallback: bool = False


class AgentTracePayload(BaseModel):
    """agent.trace — 完整追踪事件 (用于前端实时展示)."""
    current_step: str
    status: str              # running / done / error / fallback
    progress_pct: float = 0.0  # 0-100
    elapsed_ms: float = 0.0
    events: list[dict[str, Any]] = Field(default_factory=list)
    errors: list[dict[str, Any]] = Field(default_factory=list)
    decisions: list[dict[str, Any]] = Field(default_factory=list)


# ═════════════════════════════════════════════════════════════
# 事件信封
# ═════════════════════════════════════════════════════════════

class EventEnvelope(BaseModel):
    """统一事件信封 — 所有事件在 Redis Stream 中以此格式存储."""
    event_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    event_type: EventType
    trace_id: str = ""
    itinerary_id: str = ""
    timestamp: str = Field(default_factory=lambda: datetime.now(UTC).isoformat())
    payload: dict[str, Any] = Field(default_factory=dict)
    retry_count: int = 0
    max_retries: int = 3

    def to_stream_entry(self) -> dict[str, str]:
        """序列化为 Redis Stream XADD 格式."""
        return {"data": self.model_dump_json()}

    @classmethod
    def from_stream_entry(cls, entry_data: dict[str, str]) -> EventEnvelope:
        """从 Redis Stream XREAD 结果反序列化."""
        normalized = {}
        for key, value in entry_data.items():
            if isinstance(key, bytes):
                key = key.decode("utf-8")
            normalized[key] = value
        raw = normalized.get("data", "{}")
        if isinstance(raw, bytes):
            raw = raw.decode("utf-8")
        return cls.model_validate_json(raw)


# ═════════════════════════════════════════════════════════════
# 行中动态评估事件载荷
# ═════════════════════════════════════════════════════════════

class LiveCheckinPayload(BaseModel):
    """live.checkin — 行中打卡评估完成."""
    snapshot_id: str
    itinerary_id: str
    day: int
    lat: float
    lon: float
    dynamic_risk_level: str
    dynamic_overall_score: float
    dimension_scores: dict[str, float] = Field(default_factory=dict)
    triggered_kill_rules: list[dict[str, Any]] = Field(default_factory=list)
    realtime_data: dict[str, Any] = Field(default_factory=dict)
    elapsed_ms: float = 0.0


class LiveAlertPayload(BaseModel):
    """live.alert — 行中告警触发."""
    snapshot_id: str
    itinerary_id: str
    alert_level: str = "warning"    # warning / critical
    message: str
    triggered_rules: list[dict[str, Any]] = Field(default_factory=list)
    location: dict[str, float] = Field(default_factory=dict)


class LiveSnapshotPayload(BaseModel):
    """live.snapshot — 行中快照创建."""
    snapshot_id: str
    itinerary_id: str
    day: int
    lat: float
    lon: float


# ═════════════════════════════════════════════════════════════
# Builder 函数
# ═════════════════════════════════════════════════════════════

def event_to_envelope(
    event_type: EventType,
    payload: BaseModel,
    trace_id: str = "",
    itinerary_id: str = "",
) -> EventEnvelope:
    """将类型化事件载荷包装为 EventEnvelope."""
    return EventEnvelope(
        event_type=event_type,
        trace_id=trace_id,
        itinerary_id=itinerary_id,
        payload=payload.model_dump(),
        timestamp=datetime.now(UTC).isoformat(),
    )
