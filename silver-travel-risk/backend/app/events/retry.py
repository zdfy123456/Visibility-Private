"""RetryQueue + DeadLetterQueue — 事件重试与死信管理.

RetryQueue:
    - 从 retry:events 消费失败事件
    - 指数退避重试 (1s → 2s → 4s → 8s, cap 60s)
    - 超过 max_retries → 移入 DLQ

DeadLetterQueue:
    - 存储最终失败事件
    - 支持查询、重放 (手动恢复到原始 stream)
"""

from __future__ import annotations

import asyncio
from datetime import datetime, timezone
from typing import Any

from redis.asyncio import Redis

from app.core.logging import get_logger
from app.events.schemas import EVENT_STREAM_MAP, EventEnvelope

logger = get_logger(__name__)

DEFAULT_MAX_RETRIES = 3
RETRY_BACKOFF_BASE = 1.0   # 基础退避 (秒)
RETRY_BACKOFF_CAP = 60.0   # 最大退避上限
RETRY_POLL_INTERVAL = 2.0  # retry stream 轮询间隔


class DeadLetterQueue:
    """死信队列 — 存储最终失败事件, 支持查询与重放."""

    def __init__(self, redis_client: Redis) -> None:
        self._redis = redis_client

    async def get_all(self, limit: int = 100) -> list[dict[str, Any]]:
        """获取死信队列中的所有事件."""
        results = await self._redis.xrevrange("dlq:events", count=limit)
        entries: list[dict[str, Any]] = []
        for msg_id, msg_data in results:
            try:
                envelope = EventEnvelope.from_stream_entry(
                    {k: v for k, v in msg_data.items()}
                )
                entries.append({
                    "msg_id": msg_id,
                    "envelope": envelope.model_dump(),
                })
            except Exception:
                entries.append({"msg_id": msg_id, "envelope": None, "raw": str(msg_data)})
        return entries

    async def count(self) -> int:
        """死信队列长度."""
        return await self._redis.xlen("dlq:events")

    async def replay(self, msg_id: str) -> bool:
        """将死信事件重放到原始 stream.

        成功重放后从 DLQ 中删除.
        """
        results = await self._redis.xrange("dlq:events", min=msg_id, max=msg_id, count=1)
        if not results:
            return False

        _mid, msg_data = results[0]
        try:
            envelope = EventEnvelope.from_stream_entry(
                {k: v for k, v in msg_data.items()}
            )
        except Exception:
            return False

        # 重置重试计数
        envelope.retry_count = 0
        envelope.timestamp = datetime.now(timezone.utc).isoformat()
        # 清除 DLQ 标记
        envelope.payload.pop("_dlq_failure_reason", None)
        envelope.payload.pop("_dlq_timestamp", None)

        target_stream = EVENT_STREAM_MAP.get(envelope.event_type, "events:agent")
        await self._redis.xadd(target_stream, envelope.to_stream_entry())
        await self._redis.xdel("dlq:events", msg_id)

        logger.info("dlq_replay_success",
                    msg_id=msg_id,
                    event_type=envelope.event_type.value,
                    target_stream=target_stream)
        return True

    async def delete(self, msg_id: str) -> int:
        """从 DLQ 中删除事件."""
        return await self._redis.xdel("dlq:events", msg_id)


class RetryQueue:
    """重试队列 — 消费 retry:events, 按指数退避重试.

    用法:
        retry = RetryQueue(redis_client, publisher)
        await retry.start()  # 后台运行
    """

    def __init__(
        self,
        redis_client: Redis,
        publisher: Any,  # EventPublisher (避免循环导入)
        max_retries: int = DEFAULT_MAX_RETRIES,
    ) -> None:
        self._redis = redis_client
        self._publisher = publisher
        self._max_retries = max_retries
        self._running = False
        self._task: asyncio.Task | None = None

    async def _retry_delay(self, retry_count: int) -> float:
        """指数退避: 1s, 2s, 4s, 8s, ..., cap 60s."""
        delay = RETRY_BACKOFF_BASE * (2 ** (retry_count - 1))
        return min(delay, RETRY_BACKOFF_CAP)

    async def start(self) -> None:
        """启动重试消费循环 (后台任务)."""
        self._running = True
        self._task = asyncio.create_task(self._retry_loop())
        logger.info("retry_queue_started", max_retries=self._max_retries)

    async def stop(self) -> None:
        """停止重试消费循环."""
        self._running = False
        if self._task:
            self._task.cancel()
            try:
                await self._task
            except asyncio.CancelledError:
                pass
        logger.info("retry_queue_stopped")

    async def _retry_loop(self) -> None:
        """重试主循环."""
        while self._running:
            try:
                # 读取 retry stream (非阻塞, XREAD 不创建 group)
                results = await self._redis.xread(
                    streams={"retry:events": "0-0"},
                    count=10,
                    block=2000,
                )
                if results is None:
                    await asyncio.sleep(RETRY_POLL_INTERVAL)
                    continue

                for _stream_name, messages in results:
                    for msg_id, msg_data in messages:
                        await self._process_retry(msg_id, msg_data)

                await asyncio.sleep(RETRY_POLL_INTERVAL)

            except asyncio.CancelledError:
                break
            except Exception as exc:
                logger.error("retry_loop_error", error=str(exc))
                await asyncio.sleep(RETRY_POLL_INTERVAL)

    async def _process_retry(self, msg_id: str, msg_data: dict) -> None:
        """处理单条重试消息."""
        try:
            envelope = EventEnvelope.from_stream_entry(
                {k: v for k, v in msg_data.items()}
            )
        except Exception:
            await self._redis.xdel("retry:events", msg_id)
            return

        # 超过最大重试 → DLQ
        if envelope.retry_count >= self._max_retries:
            await self._publisher.publish_to_dlq(
                envelope,
                failure_reason=f"Exceeded max retries ({self._max_retries})",
            )
            await self._redis.xdel("retry:events", msg_id)
            logger.warning("retry_exhausted_to_dlq",
                          event_type=envelope.event_type.value,
                          retry_count=envelope.retry_count)
            return

        # 指数退避等待
        delay = await self._retry_delay(envelope.retry_count)
        await asyncio.sleep(delay)

        # 重新发布到原始 stream
        target_stream = EVENT_STREAM_MAP.get(envelope.event_type, "events:agent")
        envelope.retry_count += 1
        await self._redis.xadd(target_stream, envelope.to_stream_entry())
        await self._redis.xdel("retry:events", msg_id)

        logger.info("retry_replayed",
                    event_type=envelope.event_type.value,
                    retry_count=envelope.retry_count,
                    target_stream=target_stream,
                    delay=delay)
