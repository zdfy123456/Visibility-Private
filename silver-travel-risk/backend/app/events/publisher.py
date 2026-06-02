"""EventPublisher — 向 Redis Streams 发布事件.

每个事件类型自动路由到对应 Stream:
    assessment.completed → events:assessment
    report.ready         → events:report
    agent.*              → events:agent
    feedback.*           → events:feedback
"""

from __future__ import annotations

from typing import Any, cast

from redis.asyncio import Redis

from app.core.logging import get_logger
from app.events.schemas import (
    EVENT_STREAM_MAP,
    EventEnvelope,
    EventType,
)

logger = get_logger(__name__)

# 默认 Stream 最大长度 (保留最近 10,000 条)
DEFAULT_MAX_LEN = 10_000


class EventPublisher:
    """Redis Streams 事件发布器.

    用法:
        redis = redis.from_url("redis://localhost:6379/0")
        publisher = EventPublisher(redis)
        envelope = event_to_envelope(EventType.AGENT_STEP, AgentStepPayload(...), trace_id="abc")
        await publisher.publish_envelope(envelope)
    """

    def __init__(self, redis_client: Redis, max_len: int = DEFAULT_MAX_LEN) -> None:
        self._redis = redis_client
        self._max_len = max_len

    # ── 类型化发布 ───────────────────────────────────────────

    async def publish(
        self,
        event_type: EventType,
        payload: dict[str, Any],
        trace_id: str = "",
        itinerary_id: str = "",
    ) -> str:
        """发布事件到 Redis Stream.

        Returns:
            事件 ID (Redis Stream entry ID).
        """
        envelope = EventEnvelope(
            event_type=event_type,
            trace_id=trace_id,
            itinerary_id=itinerary_id,
            payload=payload,
        )
        return await self.publish_envelope(envelope)

    async def publish_envelope(self, envelope: EventEnvelope) -> str:
        """发布已构建的 EventEnvelope."""
        stream = EVENT_STREAM_MAP.get(envelope.event_type, "events:agent")
        entry = envelope.to_stream_entry()

        try:
            event_id = await self._redis.xadd(
                stream,
                cast(Any, entry),
                maxlen=self._max_len,
                approximate=True,
            )
            if event_id:
                logger.debug("event_published",
                             stream=stream,
                             event_type=envelope.event_type.value,
                             event_id=event_id,
                             trace_id=envelope.trace_id)
            return event_id or ""
        except Exception as exc:
            logger.error("event_publish_failed",
                         stream=stream,
                         event_type=envelope.event_type.value,
                         error=str(exc))
            raise

    # ── 批量发布 ─────────────────────────────────────────────

    async def publish_batch(
        self,
        envelopes: list[EventEnvelope],
    ) -> list[str]:
        """批量发布事件 (pipeline)."""
        results: list[str] = []
        for envelope in envelopes:
            eid = await self.publish_envelope(envelope)
            results.append(eid)
        return results

    # ── 重试队列发布 ─────────────────────────────────────────

    async def publish_to_retry(self, envelope: EventEnvelope) -> str:
        """将事件发布到重试队列."""
        envelope.retry_count += 1
        entry = envelope.to_stream_entry()
        event_id = await self._redis.xadd(
            "retry:events",
            cast(Any, entry),
            maxlen=self._max_len,
            approximate=True,
        )
        logger.info("event_retry_queued",
                    event_type=envelope.event_type.value,
                    retry_count=envelope.retry_count,
                    event_id=event_id)
        return event_id or ""

    async def publish_to_dlq(self, envelope: EventEnvelope, failure_reason: str = "") -> str:
        """将事件发布到死信队列."""
        envelope.payload["_dlq_failure_reason"] = failure_reason
        envelope.payload["_dlq_timestamp"] = envelope.timestamp
        entry = envelope.to_stream_entry()
        event_id = await self._redis.xadd(
            "dlq:events",
            cast(Any, entry),
            maxlen=self._max_len,
            approximate=True,
        )
        logger.warning("event_dlq_queued",
                       event_type=envelope.event_type.value,
                       reason=failure_reason,
                       event_id=event_id)
        return event_id or ""

    # ── 健康检查 ─────────────────────────────────────────────

    async def health_check(self) -> dict[str, Any]:
        """检查 Redis Streams 连接状态."""
        try:
            await self._redis.ping()
            return {"status": "healthy", "redis": "connected"}
        except Exception as exc:
            return {"status": "unhealthy", "redis": str(exc)}
