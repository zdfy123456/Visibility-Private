"""WebSocket + Event API 路由.

端点:
    WS  /ws/events?trace_id=xxx  — 实时事件推送
    GET /api/events/stats         — 事件系统统计
    GET /api/events/dlq           — 死信队列查询
    POST /api/events/dlq/replay   — 重放死信事件
"""

from fastapi import APIRouter, Depends, Query, WebSocket, WebSocketDisconnect

from app.core.auth import require_role
from app.core.logging import get_logger
from app.schemas.common import APIResponse

logger = get_logger(__name__)

ws_router = APIRouter(tags=["events"])


# ═════════════════════════════════════════════════════════════
# WebSocket 端点
# ═════════════════════════════════════════════════════════════

@ws_router.websocket("/ws/events")
async def websocket_events(
    websocket: WebSocket,
    trace_id: str = Query(default=""),
):
    """实时事件推送 WebSocket.

    客户端连接:
        const ws = new WebSocket("ws://localhost:8000/ws/events?trace_id=abc123")
        ws.onmessage = (e) => { const event = JSON.parse(e.data); ... }

    推送事件格式:
        {"event_id":"...", "event_type":"agent.step", "trace_id":"...",
         "payload":{"step":"extractor","status":"done",...}, "timestamp":"..."}
    """
    from app.events.bootstrap import get_ws_manager

    ws_mgr = get_ws_manager()
    await ws_mgr.connect(websocket, trace_id=trace_id)
    try:
        while True:
            # 保持连接, 接收客户端消息 (如 ping/pong, 反馈提交)
            data = await websocket.receive_text()
            # 客户端可发送 feedback 事件
            if data and data != "ping":
                logger.debug("ws_client_message", trace_id=trace_id, data=data[:200])
    except WebSocketDisconnect:
        logger.info("ws_client_disconnect", trace_id=trace_id)
    except Exception as exc:
        logger.warning("ws_error", trace_id=trace_id, error=str(exc))
    finally:
        await ws_mgr.disconnect(websocket, trace_id=trace_id)


# ═════════════════════════════════════════════════════════════
# 管理 API
# ═════════════════════════════════════════════════════════════

@ws_router.get("/api/events/stats")
async def get_event_stats(user: dict = Depends(require_role("admin"))):
    """获取事件系统统计 (WebSocket 连接数, Stream 长度)."""
    from app.events.bootstrap import get_ws_manager

    ws_stats = await get_ws_manager().stats()
    return APIResponse(success=True, code="OK", data={
        "websocket": ws_stats,
    })


@ws_router.get("/api/events/dlq")
async def get_dlq_events(
    limit: int = Query(default=100, le=500),
    user: dict = Depends(require_role("admin")),
):
    """查询死信队列."""
    from app.events.retry import DeadLetterQueue
    from app.main import get_redis

    try:
        redis_client = await get_redis()
    except RuntimeError:
        return APIResponse(success=False, code="REDIS_UNAVAILABLE",
                          message="Redis 未连接", data=None)

    dlq = DeadLetterQueue(redis_client)
    entries = await dlq.get_all(limit=limit)
    count = await dlq.count()
    return APIResponse(success=True, code="OK", data={
        "total": count,
        "entries": entries,
    })


@ws_router.post("/api/events/dlq/replay")
async def replay_dlq_event(
    msg_id: str = Query(..., description="死信消息 ID"),
    user: dict = Depends(require_role("admin")),
):
    """重放死信队列中的事件."""
    from app.events.retry import DeadLetterQueue
    from app.main import get_redis

    try:
        redis_client = await get_redis()
    except RuntimeError:
        return APIResponse(success=False, code="REDIS_UNAVAILABLE",
                          message="Redis 未连接", data=None)

    dlq = DeadLetterQueue(redis_client)
    ok = await dlq.replay(msg_id)
    if ok:
        return APIResponse(success=True, code="OK", message="重放成功")
    return APIResponse(success=False, code="NOT_FOUND", message="消息不存在或格式错误")
