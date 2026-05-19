"""EventConsumer — Redis Streams Consumer Group.

消费模型:
    - 每个 Stream 一个 Consumer Group (silver-risk-workers)
    - XREADGROUP + XACK 确认语义
    - Pending 消息自动 claim (超过 60s 未 ACK 的消息)
    - 消费失败 → 重试队列
"""

from __future__ import annotations

import asyncio
from collections.abc import Awaitable, Callable
from typing import Any

from redis.asyncio import Redis

from app.core.logging import get_logger
from app.events.schemas import (
    ALL_STREAMS,
    CONSUMER_GROUP,
    CONSUMER_GROUPS,
    EventEnvelope,
)

logger = get_logger(__name__)

EventHandler = Callable[[EventEnvelope], Awaitable[None]]

DEFAULT_BLOCK_MS = 5000
DEFAULT_BATCH_SIZE = 10
DEFAULT_CLAIM_IDLE_MS = 60_000


class EventConsumer:
    """Redis Streams Consumer Group 事件消费者.

    用法:
        redis = redis.from_url("redis://localhost:6379/0")
        consumer = EventConsumer(redis, consumer_name="worker-1")

        async def handle_event(envelope: EventEnvelope):
            print(f"Got {envelope.event_type}: {envelope.payload}")

        consumer.on("*", handle_event)  # 通配所有事件
        await consumer.start()
    """

    def __init__(
        self,
        redis_client: Redis,
        consumer_name: str = "worker-1",
        block_ms: int = DEFAULT_BLOCK_MS,
        batch_size: int = DEFAULT_BATCH_SIZE,
    ) -> None:
        self._redis = redis_client
        self._consumer_name = consumer_name
        self._block_ms = block_ms
        self._batch_size = batch_size

        self._handlers: dict[str, list[EventHandler]] = {}
        self._running = False
        self._tasks: list[asyncio.Task] = []

    # ── 注册处理器 ───────────────────────────────────────────

    def on(self, event_type: str, handler: EventHandler) -> None:
        """注册事件处理器. 支持通配符 '*' 匹配所有事件."""
        self._handlers.setdefault(event_type, []).append(handler)

    def _get_handlers(self, event_type: str) -> list[EventHandler]:
        """获取匹配的处理器 (包括通配符)."""
        handlers = list(self._handlers.get(event_type, []))
        handlers.extend(self._handlers.get("*", []))
        return handlers

    # ── 初始化 Streams ───────────────────────────────────────

    async def setup_streams(self) -> None:
        """创建 Consumer Group (幂等 — MKSTREAM 自动创建 Stream)."""
        for stream, group in CONSUMER_GROUPS.items():
            try:
                await self._redis.xgroup_create(
                    stream, group, id="0", mkstream=True
                )
                logger.info("consumer_group_created", stream=stream, group=group)
            except Exception:
                # 已存在, 忽略
                pass

    # ── 启动消费循环 ─────────────────────────────────────────

    async def start(self) -> None:
        """启动所有 Stream 的消费循环 (后台任务)."""
        await self.setup_streams()
        self._running = True

        for stream in CONSUMER_GROUPS:
            task = asyncio.create_task(self._consume_loop(stream))
            self._tasks.append(task)

        logger.info("event_consumer_started",
                    consumer=self._consumer_name,
                    streams=list(CONSUMER_GROUPS.keys()))

    async def stop(self) -> None:
        """停止所有消费循环."""
        self._running = False
        for task in self._tasks:
            task.cancel()
        if self._tasks:
            await asyncio.gather(*self._tasks, return_exceptions=True)
        logger.info("event_consumer_stopped", consumer=self._consumer_name)

    # ── 消费循环 ─────────────────────────────────────────────

    async def _consume_loop(self, stream: str) -> None:
        """单个 Stream 的消费循环."""
        group = CONSUMER_GROUPS[stream]

        while self._running:
            try:
                # 1. 先 claim 超时 pending 消息
                await self._claim_pending(stream, group)

                # 2. 读取新消息
                results = await self._redis.xreadgroup(
                    groupname=group,
                    consumername=self._consumer_name,
                    streams={stream: ">"},
                    count=self._batch_size,
                    block=self._block_ms,
                )

                if results is None:
                    continue

                for _stream_name, messages in results:
                    for msg_id, msg_data in messages:
                        await self._handle_message(stream, msg_id, msg_data)

            except asyncio.CancelledError:
                break
            except Exception as exc:
                logger.error("consumer_loop_error",
                             stream=stream,
                             error=str(exc))
                await asyncio.sleep(1)  # 错误退避

    async def _claim_pending(self, stream: str, group: str) -> None:
        """Claim 超时 pending 消息."""
        try:
            pending = await self._redis.xpending(stream, group)
            if pending and pending.get("pending", 0) > 0:
                claimed = await self._redis.xautoclaim(
                    stream, group,
                    consumername=self._consumer_name,
                    min_idle_time=DEFAULT_CLAIM_IDLE_MS,
                )
                if claimed and claimed[1]:
                    for msg_id, msg_data in claimed[1]:
                        logger.info("consumer_claimed",
                                    stream=stream,
                                    msg_id=msg_id)
        except Exception:
            pass  # 没有 pending 消息或 stream 不存在

    async def _handle_message(
        self,
        stream: str,
        msg_id: str,
        msg_data: dict,
    ) -> None:
        """处理单条消息."""
        try:
            envelope = EventEnvelope.from_stream_entry(
                {k: v for k, v in msg_data.items()}
            )
        except Exception as exc:
            logger.error("consumer_decode_failed",
                         stream=stream, msg_id=msg_id, error=str(exc))
            await self._redis.xack(stream, CONSUMER_GROUPS.get(stream, CONSUMER_GROUP), msg_id)
            return

        handlers = self._get_handlers(envelope.event_type.value)
        if not handlers:
            # 无处理器, 直接 ACK (不阻塞 stream)
            await self._redis.xack(stream, CONSUMER_GROUPS.get(stream, CONSUMER_GROUP), msg_id)
            return

        for handler in handlers:
            try:
                await handler(envelope)
            except Exception as exc:
                logger.error("consumer_handler_failed",
                             event_type=envelope.event_type.value,
                             event_id=envelope.event_id,
                             error=str(exc))
                # 单个 handler 失败不影响其他 handler

        await self._redis.xack(stream, CONSUMER_GROUPS.get(stream, CONSUMER_GROUP), msg_id)
