"""MCP Cache — Redis 缓存层.

统一缓存接口, Redis 不可用时降级为无缓存.
"""

from __future__ import annotations

import hashlib
import json
from typing import Any

from app.core.logging import get_logger

logger = get_logger(__name__)


def _cache_key(server: str, tool: str, arguments: dict[str, Any]) -> str:
    """生成确定性的缓存键 (SHA256 前 16 字符)."""
    raw = json.dumps(
        {"s": server, "t": tool, "a": arguments},
        sort_keys=True,
        ensure_ascii=False,
    )
    return f"mcp:{hashlib.sha256(raw.encode()).hexdigest()[:16]}"


class MCPCache:
    """Redis 缓存包装器.

    若 Redis 不可用, 所有操作静默降级为 miss.
    """

    def __init__(self, redis_client=None, default_ttl: int = 3600) -> None:
        self._redis = redis_client
        self.default_ttl = default_ttl

    @property
    def available(self) -> bool:
        return self._redis is not None

    async def get(self, server: str, tool: str, args: dict[str, Any]) -> Any | None:
        if not self._redis:
            return None
        key = _cache_key(server, tool, args)
        try:
            raw = await self._redis.get(key)
            if raw:
                return json.loads(raw)
        except Exception as exc:
            logger.debug("mcp_cache_get_error", error=str(exc))
        return None

    async def set(
        self,
        server: str,
        tool: str,
        args: dict[str, Any],
        value: Any,
        ttl: int | None = None,
    ) -> None:
        if not self._redis:
            return
        key = _cache_key(server, tool, args)
        ttl = ttl or self.default_ttl
        try:
            await self._redis.setex(key, ttl, json.dumps(value, ensure_ascii=False))
        except Exception as exc:
            logger.debug("mcp_cache_set_error", error=str(exc))
