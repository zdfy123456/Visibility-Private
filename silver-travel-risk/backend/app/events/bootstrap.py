"""Events Bootstrap — 初始化事件基础设施.

在 FastAPI lifespan 中调用:
    await init_events(redis_client)
    await shutdown_events()

全局单例:
    event_publisher: EventPublisher
    ws_manager: WebSocketManager
    event_consumer: EventConsumer | None
    retry_queue: RetryQueue | None
"""

from __future__ import annotations

import asyncio
from contextlib import suppress

from redis.asyncio import Redis

from app.core.logging import get_logger
from app.events.consumer import EventConsumer
from app.events.publisher import EventPublisher
from app.events.retry import RetryQueue
from app.events.websocket_manager import WebSocketManager

logger = get_logger(__name__)

# 全局单例
event_publisher: EventPublisher | None = None
ws_manager: WebSocketManager = WebSocketManager()
event_consumer: EventConsumer | None = None
retry_queue: RetryQueue | None = None
heartbeat_task: asyncio.Task[None] | None = None


async def init_events(redis_client: Redis) -> None:
    """初始化事件驱动基础设施.

    应在 FastAPI startup/lifespan 中调用.
    """
    global event_publisher, event_consumer, retry_queue, heartbeat_task

    # 1. Publisher
    event_publisher = EventPublisher(redis_client)
    logger.info("event_publisher_initialized")

    # 2. WebSocket → Consumer bridge
    consumer = EventConsumer(redis_client, consumer_name="ws-pusher")
    consumer.on("*", ws_manager.event_handler)
    await consumer.start()
    event_consumer = consumer
    logger.info("event_consumer_initialized", consumer_name="ws-pusher")

    # 3. Retry Queue
    retry = RetryQueue(redis_client, event_publisher)
    await retry.start()
    retry_queue = retry
    logger.info("retry_queue_initialized")

    # 4. 启动 WebSocket 心跳
    heartbeat_task = asyncio.create_task(ws_manager.heartbeat_loop())


async def shutdown_events() -> None:
    """关闭事件基础设施."""
    global event_consumer, retry_queue, heartbeat_task

    if heartbeat_task:
        heartbeat_task.cancel()
        with suppress(asyncio.CancelledError):
            await heartbeat_task
        heartbeat_task = None

    if event_consumer:
        await event_consumer.stop()
        logger.info("event_consumer_stopped")

    if retry_queue:
        await retry_queue.stop()
        logger.info("retry_queue_stopped")


def get_publisher() -> EventPublisher:
    """获取全局 EventPublisher (确保已初始化)."""
    if event_publisher is None:
        raise RuntimeError("EventPublisher 未初始化 — 请先调用 init_events()")
    return event_publisher


def get_ws_manager() -> WebSocketManager:
    """获取全局 WebSocketManager."""
    return ws_manager
