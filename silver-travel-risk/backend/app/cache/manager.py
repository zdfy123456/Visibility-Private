"""多层 CacheManager — L1→L2→L3 级联 + SWR + 异步刷新."""

from __future__ import annotations

import asyncio
from typing import Any

from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from app.cache.l1_memory import L1MemoryCache
from app.cache.l2_redis import L2RedisCache
from app.cache.l3_postgres import L3PostgresCache
from app.cache.metrics import (
    record_cache_hit,
    record_cache_miss,
    record_cache_refresh,
    record_cache_invalidation,
    record_stale_hit,
    L1_ENTRIES,
    L2_ENTRIES,
    L3_ENTRIES,
)
from app.cache.policy import CacheEntry, CachePolicy, CacheTier
from app.core.logging import get_logger

logger = get_logger(__name__)

# 后台异步刷新队列
_refresh_tasks: set[asyncio.Task] = set()


class CacheManager:
    """三层缓存管理器.

    查找顺序: L1 → L2 → L3 → miss → compute
    回填: miss 命中后回填 L1+L2
    SWR: 陈旧命中返回旧值, 后台异步刷新到上层
    """

    def __init__(
        self,
        redis: Redis | None = None,
        session_factory: async_sessionmaker[AsyncSession] | None = None,
    ) -> None:
        self._l1 = L1MemoryCache()
        self._l2 = L2RedisCache(redis)
        self._l3 = L3PostgresCache(session_factory) if session_factory else None

        # 每个命名空间的 L1 最大条目覆盖
        self._l1_policy_overrides: dict[str, CachePolicy] = {}

    # ── 公开 API ──────────────────────────────────────────

    async def get(
        self,
        key: str,
        policy: CachePolicy,
    ) -> tuple[Any, bool]:
        """获取缓存值. 返回 (value, is_stale). is_stale=True 表示需异步刷新.

        Args:
            key: 业务键 (如文档 SHA256)
            policy: 缓存策略

        Returns:
            (value, is_stale) — value=None 表示全部未命中
        """
        ns = policy.namespace.value

        # L1
        entry = self._l1.get(key)
        if entry is not None:
            record_cache_hit("l1", ns)
            return entry, False

        # L2
        if self._l2.available and policy.tier >= CacheTier.L2:
            entry = await self._l2.get(ns, key)
            if entry is None:
                record_cache_miss("l2", ns)
            elif entry.is_fresh:
                record_cache_hit("l2", ns)
                self._l1.set(key, entry.value, policy)
                return entry.value, False
            elif entry.is_stale:
                record_stale_hit(ns)
                self._l1.set(key, entry.value, policy)
                return entry.value, True  # stale — API 返回旧值, 后台刷新
            # 已硬过期 — 继续查找 L3

        # L3
        if (
            self._l3 is not None
            and policy.tier >= CacheTier.L3
        ):
            entry = await self._l3.get(ns, key)
            if entry is None:
                record_cache_miss("l3", ns)
                return None, False
            if entry.is_fresh:
                record_cache_hit("l3", ns)
                # 回填 L1 + L2
                self._l1.set(key, entry.value, policy)
                if self._l2.available:
                    await self._l2.set(ns, key, entry.value, policy)
                return entry.value, False
            if entry.is_stale:
                record_stale_hit(ns)
                self._l1.set(key, entry.value, policy)
                return entry.value, True
            record_cache_miss("l3", ns)

        return None, False

    async def set(
        self,
        key: str,
        value: Any,
        policy: CachePolicy,
    ) -> None:
        """写入所有适用的层."""
        ns = policy.namespace.value

        self._l1.set(key, value, policy)

        if policy.tier >= CacheTier.L2 and self._l2.available:
            await self._l2.set(ns, key, value, policy)

        if policy.tier >= CacheTier.L3 and self._l3 is not None:
            await self._l3.set(ns, key, value, policy)

    async def get_or_compute(
        self,
        key: str,
        policy: CachePolicy,
        compute_fn,
        *args,
        **kwargs,
    ) -> Any:
        """获取缓存, 未命中时调用 compute_fn 计算并写入."""
        value, is_stale = await self.get(key, policy)

        if value is not None and not is_stale:
            return value

        if value is not None and is_stale:
            # 返回旧值, 后台异步刷新
            self._schedule_refresh(key, policy.namespace.value, policy, compute_fn, *args, **kwargs)
            return value

        # 全未命中 — 同步计算
        try:
            value = await compute_fn(*args, **kwargs)
            await self.set(key, value, policy)
            return value
        except Exception:
            raise

    async def invalidate(self, key: str, namespace: str) -> int:
        """跨层删除."""
        removed = 0
        if self._l1.invalidate(key):
            removed += 1
        if await self._l2.invalidate(namespace, key):
            removed += 1
        if self._l3 and await self._l3.invalidate(namespace, key):
            removed += 1
        record_cache_invalidation(namespace)
        return removed

    async def invalidate_namespace(self, namespace: str) -> dict:
        return {
            "l1": self._l1.invalidate_by_namespace(namespace),
            "l2": await self._l2.invalidate_by_namespace(namespace),
            "l3": await self._l3.invalidate_by_namespace(namespace) if self._l3 else 0,
        }

    async def stats(self) -> dict:
        l2_stats = await self._l2.stats()
        l3_stats = await self._l3.stats() if self._l3 else {}
        stats = {
            **self._l1.stats(),
            **l2_stats,
            **l3_stats,
        }
        # 更新 Prometheus gauge
        L1_ENTRIES.set(stats.get("l1_entries", 0))
        L2_ENTRIES.set(stats.get("l2_entries", 0))
        L3_ENTRIES.set(stats.get("l3_entries", 0))
        return stats

    # ── 内部 ──────────────────────────────────────────────

    def _schedule_refresh(
        self,
        key: str,
        namespace: str,
        policy: CachePolicy,
        compute_fn,
        *args,
        **kwargs,
    ) -> None:
        """创建后台异步刷新任务 — fire-and-forget."""
        task = asyncio.create_task(
            self._do_refresh(key, namespace, policy, compute_fn, *args, **kwargs)
        )
        _refresh_tasks.add(task)
        task.add_done_callback(_refresh_tasks.discard)

    async def _do_refresh(
        self,
        key: str,
        namespace: str,
        policy: CachePolicy,
        compute_fn,
        *args,
        **kwargs,
    ) -> None:
        try:
            value = await compute_fn(*args, **kwargs)
            await self.set(key, value, policy)
            record_cache_refresh(namespace, "success")
        except Exception as exc:
            logger.debug("cache_refresh_failed", namespace=namespace, error=str(exc))
            record_cache_refresh(namespace, "error")

    # ── 健康检查 ──────────────────────────────────────────

    async def health(self) -> dict:
        return {
            "l1": "ok" if self._l1.size >= 0 else "error",
            "l2": "ok" if self._l2.available else "disabled",
            "l3": "ok" if self._l3 else "disabled",
        }

    async def purge_expired(self) -> dict:
        """清理过期条目 (L3)."""
        purged = 0
        if self._l3:
            purged = await self._l3.purge_expired()
        return {"l3_purged": purged}
