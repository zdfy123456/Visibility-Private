"""Event-Driven Architecture — Redis Streams + WebSocket + FastAPI.

Public API:
    EventPublisher   — 写入事件到 Redis Streams
    EventConsumer    — 消费事件 (consumer group, 支持 ack/claim)
    RetryQueue       — 重试队列 + Dead Letter Queue
    WebSocketManager — 管理 WebSocket 连接, 按 trace_id 推送事件
    ws_router        — FastAPI WebSocket 路由

Usage:
    from app.events import EventPublisher, WebSocketManager, ws_router

    publisher = EventPublisher(redis_client)
    await publisher.publish("assessment.completed", {...})

    app.include_router(ws_router)
"""

from app.events.consumer import EventConsumer
from app.events.publisher import EventPublisher
from app.events.retry import DeadLetterQueue, RetryQueue
from app.events.router import ws_router
from app.events.schemas import (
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
from app.events.websocket_manager import WebSocketManager

__all__ = [
    "AgentErrorPayload",
    "AgentStepPayload",
    "AgentTracePayload",
    "AssessmentCompletedPayload",
    "DeadLetterQueue",
    "EventConsumer",
    "EventEnvelope",
    "EventPublisher",
    "EventType",
    "FeedbackCollectedPayload",
    "KillRuleTriggeredPayload",
    "ReportReadyPayload",
    "RetryQueue",
    "WebSocketManager",
    "event_to_envelope",
    "ws_router",
]
