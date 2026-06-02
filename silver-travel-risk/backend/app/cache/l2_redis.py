"""L2 Redis 缓存 — 带 SWR 标记的分布层."""

from __future__ import annotations

import hashlib
import json
import time
from collections.abc import Awaitable
from typing import Any, cast

from redis.asyncio import Redis

from app.cache.policy import CacheEntry, CachePolicy
from app.core.logging import get_logger

logger = get_logger(__name__)


def _policy_key(namespace: str, key: str) -> str:
    """构建 Redis 键: {namespace}:{sha256_truncated}."""
    h = hashlib.sha256(f"{namespace}:{key}".encode()).hexdigest()[:20]
    return f"cache:{namespace}:{h}"


class L2RedisCache:
    """Redis 缓存, 存储 JSON + 过期/陈旧时间戳.

    Redis 存储格式 (HASH):
      - v: JSON 值
      - ns: 命名空间
      - ca: 创建时间 (epoch)
      - ea: 硬过期时间 (epoch)
      - sa: 软过期时间 (epoch)
    """

    INACTIVE_MARKER = b""  # 键存在但值为空 — 表示 Redis 不可用

    def __init__(self, redis: Redis | None, default_ttl: int = 3600) -> None:
        self._redis = redis
        self._default_ttl = default_ttl

    @property
    def available(self) -> bool:
        return self._redis is not None

    async def get(self, namespace: str, key: str) -> CacheEntry | None:
        if not self._redis:
            return None
        rkey = _policy_key(namespace, key)
        try:
            raw = await cast(Awaitable[dict[Any, Any]], self._redis.hgetall(rkey))
            if not raw:
                return None
            created = float(raw.get(b"ca", 0))
            expires = float(raw.get(b"ea", 0))
            stale_at = float(raw.get(b"sa", 0))
            value = json.loads(raw.get(b"v", b"null"))
            return CacheEntry(
                key=key,
                value=value,
                namespace=namespace,
                created_at=created,
                expires_at=expires,
                stale_at=stale_at,
            )
        except Exception as exc:
            logger.debug("redis_cache_get_error", namespace=namespace, error=str(exc))
            return None

    async def set(
        self,
        namespace: str,
        key: str,
        value: Any,
        policy: CachePolicy,
    ) -> None:
        if not self._redis:
            return
        rkey = _policy_key(namespace, key)
        now = time.time()
        ttl = max(policy.ttl_seconds, 1)
        try:
            payload = {
                "v": json.dumps(value, ensure_ascii=False, default=str),
                "ns": namespace,
                "ca": str(now),
                "ea": str(now + policy.ttl_seconds),
                "sa": str(now + policy.stale_seconds),
            }
            await cast(Awaitable[int], self._redis.hset(rkey, mapping=payload))
            await self._redis.expire(rkey, ttl + 60)  # +60s 缓冲
        except Exception as exc:
            logger.debug("redis_cache_set_error", namespace=namespace, error=str(exc))

    async def invalidate(self, namespace: str, key: str) -> bool:
        if not self._redis:
            return False
        rkey = _policy_key(namespace, key)
        try:
            deleted = await self._redis.delete(rkey)
            return deleted > 0
        except Exception as exc:
            logger.debug("redis_cache_del_error", key=rkey, error=str(exc))
            return False

    async def invalidate_by_namespace(self, namespace: str) -> int:
        """按命名空间清空 — 使用 SCAN 避免阻塞."""
        if not self._redis:
            return 0
        pattern = f"cache:{namespace}:*"
        removed = 0
        try:
            cursor = 0
            while True:
                cursor, keys = await self._redis.scan(
                    cursor, match=pattern, count=100
                )
                if keys:
                    removed += await self._redis.delete(*keys)
                if cursor == 0:
                    break
        except Exception as exc:
            logger.debug("redis_cache_flush_error", namespace=namespace, error=str(exc))
        return removed

    async def stats(self) -> dict:
        """估算 L2 条目数."""
        if not self._redis:
            return {"l2_entries": 0, "l2_available": False}
        try:
            count = 0
            cursor = 0
            while True:
                cursor, keys = await self._redis.scan(
                    cursor, match="cache:*", count=200
                )
                count += len(keys)
                if cursor == 0:
                    break
            return {"l2_entries": count, "l2_available": True}
        except Exception:
            return {"l2_entries": 0, "l2_available": False}
