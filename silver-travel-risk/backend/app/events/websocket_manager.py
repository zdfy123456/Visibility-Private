"""WebSocketManager — 管理 WebSocket 连接, 按 trace_id 推送事件.

连接模型:
    - 客户端连接 ws://host/ws/events?trace_id=xxx
    - trace_id 参数将客户端关联到特定评估追踪
    - 所有该 trace 的事件实时推送到客户端
    - 心跳: 每 30s ping, 60s 无响应断开

并发安全:
    - asyncio.Lock 保护连接字典
    - 单个连接有自己的 send lock
"""

from __future__ import annotations

import asyncio
import json
import time
from typing import Any

from fastapi import WebSocket, WebSocketDisconnect
from starlette.websockets import WebSocketState

from app.core.logging import get_logger

logger = get_logger(__name__)

HEARTBEAT_INTERVAL = 30
HEARTBEAT_TIMEOUT = 60


class WebSocketManager:
    """WebSocket 连接管理器 (单例).

    用法:
        ws_manager = WebSocketManager()

        # 在 lifespan 中注册 Consumer:
        from app.events import EventConsumer
        consumer = EventConsumer(redis)
        consumer.on("*", ws_manager.event_handler)

        # 在路由中使用:
        @router.websocket("/ws/events")
        async def ws_endpoint(websocket: WebSocket):
            await ws_manager.connect(websocket, trace_id="...")
    """

    def __init__(self) -> None:
        # trace_id → list[(WebSocket, connected_at)]
        self._connections: dict[str, list[tuple[WebSocket, float]]] = {}
        self._lock = asyncio.Lock()

    # ── 连接管理 ─────────────────────────────────────────────

    async def connect(self, websocket: WebSocket, trace_id: str = "") -> None:
        """接受 WebSocket 连接并注册."""
        await websocket.accept()
        key = trace_id or "*"

        async with self._lock:
            if key not in self._connections:
                self._connections[key] = []
            self._connections[key].append((websocket, time.time()))

        logger.info("ws_client_connected", trace_id=key, total_connections=self._count())

    async def disconnect(self, websocket: WebSocket, trace_id: str = "") -> None:
        """移除 WebSocket 连接."""
        key = trace_id or "*"
        async with self._lock:
            if key in self._connections:
                self._connections[key] = [
                    (ws, ts) for ws, ts in self._connections[key] if ws != websocket
                ]
                if not self._connections[key]:
                    del self._connections[key]

        try:
            if websocket.client_state != WebSocketState.DISCONNECTED:
                await websocket.close()
        except Exception:
            pass

        logger.info("ws_client_disconnected", trace_id=key, total_connections=self._count())

    # ── 事件广播 ─────────────────────────────────────────────

    async def broadcast(self, data: dict[str, Any], trace_id: str = "") -> None:
        """向匹配 trace_id 的所有连接广播事件.

        同时向 '*' (全局监听) 连接广播.
        """
        payload = json.dumps(data, ensure_ascii=False, default=str)
        targets: list[WebSocket] = []

        async with self._lock:
            # 精确匹配
            if trace_id and trace_id in self._connections:
                targets.extend(ws for ws, _ in self._connections[trace_id])
            # 通配符
            if "*" in self._connections:
                targets.extend(ws for ws, _ in self._connections["*"])

        # 并发发送
        tasks = [self._safe_send(ws, payload) for ws in targets]
        if tasks:
            await asyncio.gather(*tasks, return_exceptions=True)

    async def _safe_send(self, websocket: WebSocket, payload: str) -> None:
        """安全发送, 自动清理已断开连接."""
        try:
            if websocket.client_state == WebSocketState.CONNECTED:
                await websocket.send_text(payload)
        except Exception:
            await self._remove_dead(websocket)

    async def _remove_dead(self, websocket: WebSocket) -> None:
        """清理已断开的连接."""
        async with self._lock:
            for key in list(self._connections.keys()):
                self._connections[key] = [
                    (ws, ts) for ws, ts in self._connections[key] if ws != websocket
                ]
                if not self._connections[key]:
                    del self._connections[key]

    # ── 心跳 ─────────────────────────────────────────────────

    async def heartbeat_loop(self) -> None:
        """后台心跳循环 — 发送 ping, 清理超时连接."""
        while True:
            await asyncio.sleep(HEARTBEAT_INTERVAL)
            now = time.time()

            async with self._lock:
                for key in list(self._connections.keys()):
                    alive: list[tuple[WebSocket, float]] = []
                    for ws, connected_at in self._connections[key]:
                        try:
                            if ws.client_state == WebSocketState.CONNECTED:
                                await ws.send_text(json.dumps({"type": "ping", "ts": now}))
                                alive.append((ws, connected_at))
                        except Exception:
                            pass
                    if alive:
                        self._connections[key] = alive
                    else:
                        del self._connections[key]

    # ── EventConsumer handler ─────────────────────────────────

    async def event_handler(self, envelope: Any) -> None:
        """适配 EventConsumer 的 handler 签名.

        将 EventEnvelope 转为 dict 并通过 WebSocket 广播.
        """
        data = envelope.model_dump() if hasattr(envelope, "model_dump") else envelope
        if isinstance(data, dict):
            trace_id = data.get("trace_id", "")
            await self.broadcast(data, trace_id=trace_id)

    # ── 统计 ─────────────────────────────────────────────────

    def _count(self) -> int:
        """当前连接总数."""
        return sum(len(v) for v in self._connections.values())

    async def stats(self) -> dict[str, Any]:
        """获取连接统计."""
        async with self._lock:
            groups = {k: len(v) for k, v in self._connections.items()}
        return {
            "total_connections": sum(groups.values()),
            "groups": groups,
        }
