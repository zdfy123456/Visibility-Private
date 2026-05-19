"""L1 进程内存缓存 — TTL + LRU 淘汰, 支持压缩."""

from __future__ import annotations

import time
import zlib
from collections import OrderedDict
from typing import Any

from app.cache.policy import CacheEntry, CachePolicy
from app.core.logging import get_logger

logger = get_logger(__name__)

COMPRESS_THRESHOLD = 4096  # 超过 4KB 的字符串值压缩


class L1MemoryCache:
    """TTL 感知的 LRU 内存缓存.

    淘汰策略:
      1. 首先淘汰已硬过期的条目
      2. 然后在超过 max_entries 时淘汰最少使用的条目
    """

    def __init__(
        self,
        max_entries: int = 512,
        max_size_bytes: int = 32 * 1024 * 1024,
    ) -> None:
        self._store: OrderedDict[str, CacheEntry] = OrderedDict()
        self._max_entries = max_entries
        self._max_size = max_size_bytes

    # ── 公开 API ──────────────────────────────────────────

    def get(self, key: str) -> Any | None:
        """获取缓存值. 硬过期返回 None, 软过期仍返回值但标记 stale."""
        entry = self._store.get(key)
        if entry is None:
            return None
        if entry.is_hard_expired:
            del self._store[key]
            return None
        entry.touch()
        self._store.move_to_end(key)
        value = entry.value
        if entry.compressed and isinstance(value, bytes):
            value = zlib.decompress(value).decode("utf-8")
        return value

    def set(self, key: str, value: Any, policy: CachePolicy) -> None:
        now = time.monotonic()
        value_to_store = value
        compressed = False
        if (
            isinstance(value, str)
            and len(value) > COMPRESS_THRESHOLD
        ):
            value_to_store = zlib.compress(value.encode("utf-8"))
            compressed = True

        entry = CacheEntry(
            key=key,
            value=value_to_store,
            namespace=policy.namespace.value,
            created_at=now,
            expires_at=now + policy.ttl_seconds,
            stale_at=now + policy.stale_seconds,
            compressed=compressed,
        )
        entry.touch()

        if key in self._store:
            del self._store[key]

        self._store[key] = entry
        self._store.move_to_end(key)

        self._evict_if_needed()

    def invalidate(self, key: str) -> bool:
        if key in self._store:
            del self._store[key]
            return True
        return False

    def invalidate_by_namespace(self, namespace: str) -> int:
        removed = 0
        for k in list(self._store):
            if self._store[k].namespace == namespace:
                del self._store[k]
                removed += 1
        return removed

    # ── Stats ─────────────────────────────────────────────

    @property
    def size(self) -> int:
        return len(self._store)

    @property
    def estimated_bytes(self) -> int:
        total = 0
        for e in self._store.values():
            v = e.value
            if isinstance(v, (str, bytes)):
                total += len(v)
            else:
                total += 256  # 粗略估算
        return total

    def stats(self) -> dict:
        stale_count = sum(1 for e in self._store.values() if e.is_stale)
        return {
            "l1_entries": len(self._store),
            "l1_stale": stale_count,
            "l1_fresh": len(self._store) - stale_count,
            "l1_estimated_bytes": self.estimated_bytes,
        }

    # ── 内部 ──────────────────────────────────────────────

    def _evict_if_needed(self) -> None:
        while (
            len(self._store) > self._max_entries
            or self.estimated_bytes > self._max_size
        ):
            self._evict_one()

    def _evict_one(self) -> None:
        """淘汰最不重要的条目: 过期 > 冷藏 > LRU."""
        now = time.monotonic()

        # 1. 优先淘汰已硬过期的
        for k in list(self._store):
            if self._store[k].is_hard_expired:
                del self._store[k]
                return

        # 2. 淘汰访问最少的 (近似 LRU)
        ranked = sorted(
            self._store.items(),
            key=lambda item: (item[1].access_count, item[1].last_access),
        )
        if ranked:
            del self._store[ranked[0][0]]
