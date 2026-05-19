"""MCP Manager — 一键初始化完整 MCP 栈.

管理 MCP server 生命周期 (启动/停止), 暴露 MCPRouter 供业务工具使用,
提供健康检查接口.
"""

from __future__ import annotations

import asyncio
from typing import Any

from redis.asyncio import Redis

from app.core.logging import get_logger
from app.mcp.cache import MCPCache
from app.mcp.client import MCPCallResult, MCPClient
from app.mcp.config import MCPConfig, MCPServerConfig, load_config
from app.mcp.registry import MCPToolRegistry
from app.mcp.router import MCPRouter

logger = get_logger(__name__)


class MCPManager:
    """MCP 系统管理器.

    用法:
        manager = MCPManager(redis_client=redis)
        await manager.start()
        await manager.router.call("fetch", "fetch", {"url": "https://..."})
        await manager.stop()
    """

    def __init__(
        self,
        config: MCPConfig | None = None,
        redis_client: Redis | None = None,
    ) -> None:
        self.config = config or load_config()
        self._redis = redis_client

        # 1. 创建客户端 (仅 enabled server)
        self._clients: dict[str, MCPClient] = {}
        for sc in self.config.servers:
            self._clients[sc.name] = MCPClient(sc)

        # 2. 缓存层
        self.cache = MCPCache(
            redis_client=redis_client,
            default_ttl=self.config.cache_ttl_seconds,
        )

        # 3. 路由层
        self.router = MCPRouter(
            clients=self._clients,
            cache=self.cache if self.config.cache_enabled else None,
            max_retries=self.config.max_retries,
            retry_backoff_base=self.config.retry_backoff_base,
            retry_backoff_max=self.config.retry_backoff_max,
            fallback_enabled=self.config.fallback_enabled,
        )

        # 4. 注册层
        self.registry = MCPToolRegistry(self._clients, self.router)

        self._started = False

    # ── lifecycle ────────────────────────────────────────────

    async def start(self) -> None:
        """启动所有 enabled MCP server 并注册工具."""
        if self._started:
            return

        tasks = [
            c.start()
            for c in self._clients.values()
            if c.config.enabled
        ]
        if tasks:
            await asyncio.gather(*tasks, return_exceptions=True)

        await self.registry.discover_and_register()
        self._started = True

        enabled = sum(1 for c in self._clients.values() if c.is_started)
        logger.info("mcp_manager_started",
                    servers_total=len(self._clients),
                    servers_started=enabled,
                    tools_registered=len(self.registry._tools))

    async def stop(self) -> None:
        """停止所有 MCP server."""
        tasks = [c.stop() for c in self._clients.values()]
        await asyncio.gather(*tasks, return_exceptions=True)
        self._started = False

    # ── health ───────────────────────────────────────────────

    async def health_check(self) -> dict[str, Any]:
        """健康检查 — 返回每个 server 的状态."""
        status = {}
        for name, client in self._clients.items():
            status[name] = {
                "enabled": client.config.enabled,
                "started": client.is_started,
                "tools": len(client._tools),
                "error": None,
            }

        return {
            "manager_started": self._started,
            "servers": status,
            "cache_available": self.cache.available,
            "registry_tools": self.registry.list_tools(),
        }

    # ── convenience ──────────────────────────────────────────

    async def call(
        self,
        server_name: str,
        tool_name: str,
        arguments: dict[str, Any],
        timeout: float | None = None,
    ) -> MCPCallResult:
        """便捷调用 — 直接通过 router 发起 MCP 工具调用."""
        return await self.router.call(
            server_name=server_name,
            tool_name=tool_name,
            arguments=arguments,
            timeout=timeout,
        )


# ── 全局实例 (惰性初始化) ────────────────────────────────────

_manager: MCPManager | None = None
_manager_lock = asyncio.Lock()


async def get_mcp_manager(
    config: MCPConfig | None = None,
    redis_client: Redis | None = None,
) -> MCPManager:
    """获取全局 MCPManager 实例.

    惰性初始化: 首次调用时创建, 后续返回缓存实例.
    """
    global _manager
    async with _manager_lock:
        if _manager is None:
            _manager = MCPManager(config=config, redis_client=redis_client)
            await _manager.start()
        return _manager
