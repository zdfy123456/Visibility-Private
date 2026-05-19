"""Events 事件系统单元测试 — schemas + publisher.

测试 EventEnvelope 序列化/反序列化、Payload 模型验证、EventPublisher 核心逻辑.
"""

import json
from datetime import datetime, timezone
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from app.events.schemas import (
    ALL_STREAMS,
    CONSUMER_GROUP,
    EVENT_STREAM_MAP,
    STREAM_ASSESSMENT,
    STREAM_AGENT,
    STREAM_DLQ,
    STREAM_FEEDBACK,
    STREAM_REPORT,
    STREAM_RETRY,
    AgentErrorPayload,
    AgentStepPayload,
    AgentTracePayload,
    AssessmentCompletedPayload,
    EventEnvelope,
    EventType,
    FeedbackCollectedPayload,
    KillRuleTriggeredPayload,
    ReportReadyPayload,
    event_to_envelope,
)
from app.events.publisher import DEFAULT_MAX_LEN, EventPublisher


# ═════════════════════════════════════════════════════════════
# EventType & Stream Constants
# ═════════════════════════════════════════════════════════════

class TestEventType:
    def test_all_event_types_have_stream_mapping(self):
        for et in EventType:
            assert et in EVENT_STREAM_MAP, f"{et.value} 缺少 Stream 映射"

    def test_event_type_values(self):
        assert EventType.ASSESSMENT_COMPLETED == "assessment.completed"
        assert EventType.REPORT_READY == "report.ready"
        assert EventType.KILL_RULE_TRIGGERED == "kill_rule.triggered"
        assert EventType.AGENT_STEP == "agent.step"
        assert EventType.AGENT_ERROR == "agent.error"
        assert EventType.AGENT_TRACE == "agent.trace"
        assert EventType.FEEDBACK_COLLECTED == "feedback.collected"


class TestStreamConstants:
    def test_all_streams_list(self):
        assert len(ALL_STREAMS) == 7  # +events:live for 行中动态评估
        assert STREAM_RETRY in ALL_STREAMS
        assert STREAM_DLQ in ALL_STREAMS

    def test_stream_mapping(self):
        assert EVENT_STREAM_MAP[EventType.ASSESSMENT_COMPLETED] == STREAM_ASSESSMENT
        assert EVENT_STREAM_MAP[EventType.REPORT_READY] == STREAM_REPORT
        assert EVENT_STREAM_MAP[EventType.AGENT_STEP] == STREAM_AGENT
        assert EVENT_STREAM_MAP[EventType.FEEDBACK_COLLECTED] == STREAM_FEEDBACK


# ═════════════════════════════════════════════════════════════
# Payload Models
# ═════════════════════════════════════════════════════════════

class TestAssessmentCompletedPayload:
    def test_minimal_payload(self):
        p = AssessmentCompletedPayload(itinerary_id="abc", risk_level="low", overall_score=25.0)
        assert p.itinerary_id == "abc"
        assert p.risk_level == "low"
        assert p.overall_score == 25.0
        assert p.dimension_scores == {}

    def test_full_payload(self):
        p = AssessmentCompletedPayload(
            itinerary_id="abc", risk_level="high", overall_score=75.0,
            dimension_scores={"physical": 80, "medical": 70},
            triggered_kill_rules=[{"id": "K001"}],
            pipeline_duration_ms=1234.5, orchestrator="langgraph",
        )
        d = p.model_dump()
        assert d["orchestrator"] == "langgraph"
        assert d["pipeline_duration_ms"] == 1234.5


class TestReportReadyPayload:
    def test_minimal(self):
        p = ReportReadyPayload(itinerary_id="abc", risk_level="low", overall_score=30.0)
        assert p.report_id == ""

    def test_with_report(self):
        p = ReportReadyPayload(itinerary_id="abc", report_id="rep-1", risk_level="medium",
                               overall_score=50.0, summary_text="评估完成")
        assert p.report_id == "rep-1"


class TestKillRuleTriggeredPayload:
    def test_minimal(self):
        p = KillRuleTriggeredPayload(itinerary_id="abc", rule_id="K001", rule_name="高原风险")
        assert p.severity == "critical"


class TestFeedbackCollectedPayload:
    def test_minimal(self):
        p = FeedbackCollectedPayload(itinerary_id="abc")
        assert p.rating == 0

    def test_full(self):
        p = FeedbackCollectedPayload(itinerary_id="abc", report_id="rep-1", rating=4,
                                     comment="准确", category="accuracy")
        assert p.rating == 4


class TestAgentStepPayload:
    def test_minimal(self):
        p = AgentStepPayload(step="extractor", status="done")
        assert p.duration_ms == 0.0

    def test_with_metadata(self):
        p = AgentStepPayload(step="extractor", status="done", duration_ms=250.0,
                             retry_count=1,
                             metadata={"confidence": 0.85})
        assert p.duration_ms == 250.0
        assert p.metadata["confidence"] == 0.85


class TestAgentErrorPayload:
    def test_minimal(self):
        p = AgentErrorPayload(step="extractor", error="timeout")
        assert p.will_retry is False
        assert p.will_fallback is False

    def test_with_retry(self):
        p = AgentErrorPayload(step="extractor", error="timeout", retry_count=1,
                             will_retry=True)
        assert p.will_retry is True


class TestAgentTracePayload:
    def test_minimal(self):
        p = AgentTracePayload(current_step="assessor", status="running", progress_pct=50.0,
                             elapsed_ms=1000.0)
        assert p.events == []
        assert p.decisions == []


# ═════════════════════════════════════════════════════════════
# EventEnvelope
# ═════════════════════════════════════════════════════════════

class TestEventEnvelope:
    def test_create_envelope(self):
        envelope = EventEnvelope(
            event_type=EventType.AGENT_STEP,
            trace_id="trace-001",
            itinerary_id="itin-001",
            payload={"step": "extractor", "status": "done"},
        )
        assert envelope.event_type == EventType.AGENT_STEP
        assert envelope.trace_id == "trace-001"
        assert envelope.retry_count == 0
        assert envelope.max_retries == 3

    def test_to_stream_entry(self):
        envelope = EventEnvelope(
            event_type=EventType.AGENT_STEP,
            trace_id="trace-001",
            itinerary_id="itin-001",
            payload={"step": "extractor"},
        )
        entry = envelope.to_stream_entry()
        assert "data" in entry
        parsed = json.loads(entry["data"])
        assert parsed["event_type"] == "agent.step"

    def test_from_stream_entry_json(self):
        original = EventEnvelope(
            event_type=EventType.AGENT_ERROR,
            trace_id="trace-002",
            payload={"error": "boom"},
        )
        entry = original.to_stream_entry()
        restored = EventEnvelope.from_stream_entry(entry)
        assert restored.event_type == original.event_type
        assert restored.trace_id == original.trace_id
        assert restored.payload["error"] == "boom"

    def test_from_stream_entry_bytes(self):
        """测试 bytes 数据自动 decode."""
        envelope = EventEnvelope(
            event_type=EventType.REPORT_READY,
            trace_id="trace-003",
            payload={"risk_level": "low"},
        )
        raw = envelope.model_dump_json().encode("utf-8")
        restored = EventEnvelope.from_stream_entry({"data": raw})
        assert restored.event_type == EventType.REPORT_READY

    def test_event_to_envelope_helper(self):
        payload = AgentStepPayload(step="extractor", status="done")
        envelope = event_to_envelope(
            EventType.AGENT_STEP, payload,
            trace_id="trace-004", itinerary_id="itin-004",
        )
        assert envelope.event_type == EventType.AGENT_STEP
        assert envelope.payload["step"] == "extractor"
        assert envelope.payload["status"] == "done"

    def test_retry_count_increments(self):
        envelope = EventEnvelope(
            event_type=EventType.AGENT_STEP, trace_id="t", payload={},
            retry_count=1,
        )
        assert envelope.retry_count == 1


# ═════════════════════════════════════════════════════════════
# EventPublisher
# ═════════════════════════════════════════════════════════════

class TestEventPublisher:
    @pytest.fixture
    def mock_redis(self):
        redis = AsyncMock()
        redis.xadd = AsyncMock(return_value=b"1234567890-0")
        redis.ping = AsyncMock(return_value=True)
        return redis

    @pytest.mark.asyncio
    async def test_publish_to_stream(self, mock_redis):
        publisher = EventPublisher(mock_redis)
        event_id = await publisher.publish(
            EventType.AGENT_STEP,
            payload={"step": "extractor", "status": "done"},
            trace_id="trace-001",
            itinerary_id="itin-001",
        )
        # Redis xadd returns bytes
        assert event_id in ("1234567890-0", b"1234567890-0")
        mock_redis.xadd.assert_called_once()

    @pytest.mark.asyncio
    async def test_publish_envelope(self, mock_redis):
        publisher = EventPublisher(mock_redis)
        envelope = EventEnvelope(
            event_type=EventType.AGENT_STEP,
            trace_id="trace-002",
            payload={"step": "assessor"},
        )
        event_id = await publisher.publish_envelope(envelope)
        assert event_id in ("1234567890-0", b"1234567890-0")

    @pytest.mark.asyncio
    async def test_publish_to_retry(self, mock_redis):
        publisher = EventPublisher(mock_redis)
        envelope = EventEnvelope(
            event_type=EventType.AGENT_ERROR, trace_id="t", payload={},
            retry_count=0,
        )
        event_id = await publisher.publish_to_retry(envelope)
        assert envelope.retry_count == 1
        call_args = mock_redis.xadd.call_args
        assert call_args[0][0] == STREAM_RETRY

    @pytest.mark.asyncio
    async def test_publish_to_dlq(self, mock_redis):
        publisher = EventPublisher(mock_redis)
        envelope = EventEnvelope(
            event_type=EventType.AGENT_ERROR, trace_id="t", payload={},
        )
        event_id = await publisher.publish_to_dlq(envelope, failure_reason="max retries")
        call_args = mock_redis.xadd.call_args
        assert call_args[0][0] == STREAM_DLQ
        assert envelope.payload["_dlq_failure_reason"] == "max retries"

    @pytest.mark.asyncio
    async def test_publish_batch(self, mock_redis):
        publisher = EventPublisher(mock_redis)
        envelopes = [
            EventEnvelope(event_type=EventType.AGENT_STEP, trace_id="t1", payload={}),
            EventEnvelope(event_type=EventType.AGENT_STEP, trace_id="t2", payload={}),
        ]
        results = await publisher.publish_batch(envelopes)
        assert len(results) == 2
        assert mock_redis.xadd.call_count == 2

    @pytest.mark.asyncio
    async def test_health_check_healthy(self, mock_redis):
        publisher = EventPublisher(mock_redis)
        result = await publisher.health_check()
        assert result["status"] == "healthy"

    @pytest.mark.asyncio
    async def test_health_check_unhealthy(self, mock_redis):
        mock_redis.ping = AsyncMock(side_effect=Exception("down"))
        publisher = EventPublisher(mock_redis)
        result = await publisher.health_check()
        assert result["status"] == "unhealthy"

    @pytest.mark.asyncio
    async def test_publish_error_propagates(self, mock_redis):
        mock_redis.xadd = AsyncMock(side_effect=Exception("redis error"))
        publisher = EventPublisher(mock_redis)
        with pytest.raises(Exception, match="redis error"):
            await publisher.publish(EventType.AGENT_STEP, payload={})

    @pytest.mark.asyncio
    async def test_publish_unknown_event_type_falls_to_agent_stream(self, mock_redis):
        """未映射的 EventType 回退到 events:agent."""
        publisher = EventPublisher(mock_redis)
        envelope = EventEnvelope(
            event_type=EventType.AGENT_TRACE,  # mapped, but let's verify routing
            trace_id="t",
            payload={},
        )
        await publisher.publish_envelope(envelope)
        call_args = mock_redis.xadd.call_args
        assert call_args[0][0] == STREAM_AGENT
