"""缓存策略 — CachePolicy, CacheTier, CacheNamespace."""

from __future__ import annotations

import enum
import time
from dataclasses import dataclass, field
from typing import Any


class CacheTier(enum.IntEnum):
    L1 = 1  # 进程内存
    L2 = 2  # Redis
    L3 = 3  # PostgreSQL


class CacheNamespace(str, enum.Enum):
    LLM_EXTRACTION = "llm:extraction"
    RAG_RETRIEVAL = "rag:retrieval"
    REPORT_HTML = "report:html"
    MCP_RESPONSE = "mcp:response"
    LIVE_SNAPSHOT = "live:snapshot"


@dataclass(frozen=True)
class CachePolicy:
    """单命名空间的缓存策略."""

    namespace: CacheNamespace
    tier: CacheTier
    ttl_seconds: int = 3600            # 硬过期 (数据视为无效)
    stale_seconds: int = 600           # 软过期 (可用旧数据, 异步刷新)
    l1_max_entries: int = 512         # L1 最大条目数 (仅 L1 生效)
    l1_max_size_bytes: int = 32 * 1024 * 1024  # L1 最大内存(字节)


@dataclass
class CacheEntry:
    """缓存条目, 带时间戳."""

    key: str
    value: Any
    namespace: str = ""
    created_at: float = field(default_factory=time.monotonic)
    expires_at: float = 0.0
    stale_at: float = 0.0
    access_count: int = 0
    last_access: float = 0.0
    compressed: bool = False          # L1 大值可压缩

    @property
    def is_hard_expired(self) -> bool:
        return time.monotonic() > self.expires_at

    @property
    def is_stale(self) -> bool:
        now = time.monotonic()
        return self.stale_at < now < self.expires_at

    @property
    def is_fresh(self) -> bool:
        return time.monotonic() <= self.stale_at

    def touch(self) -> None:
        self.access_count += 1
        self.last_access = time.monotonic()
