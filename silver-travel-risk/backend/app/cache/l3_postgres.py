"""L3 PostgreSQL 持久化缓存 — 用于报告和长生命周期数据."""

from __future__ import annotations

import hashlib
import json
import time
from typing import Any

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.cache.policy import CacheEntry, CachePolicy
from app.core.logging import get_logger

logger = get_logger(__name__)

_CREATE_TABLE_SQL = """
CREATE TABLE IF NOT EXISTS cache_store (
    cache_key   VARCHAR(128) PRIMARY KEY,
    namespace   VARCHAR(64) NOT NULL,
    value       JSONB NOT NULL,
    created_at  DOUBLE PRECISION NOT NULL,
    expires_at  DOUBLE PRECISION NOT NULL,
    stale_at    DOUBLE PRECISION NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_cache_namespace ON cache_store(namespace);
CREATE INDEX IF NOT EXISTS idx_cache_expires ON cache_store(expires_at);
"""


def _db_key(namespace: str, key: str) -> str:
    h = hashlib.sha256(f"{namespace}:{key}".encode()).hexdigest()[:32]
    return f"{namespace}:{h}"


class L3PostgresCache:
    """PostgreSQL 持久化缓存.

    自动创建 cache_store 表, 定期清理过期条目.
    """

    def __init__(self, session_factory) -> None:
        self._session_factory = session_factory
        self._table_ready = False

    async def _ensure_table(self) -> None:
        if self._table_ready:
            return
        try:
            async with self._session_factory() as session:
                await session.execute(text(_CREATE_TABLE_SQL))
                await session.commit()
            self._table_ready = True
        except Exception as exc:
            logger.warning("l3_table_create_failed", error=str(exc))

    async def get(self, namespace: str, key: str) -> CacheEntry | None:
        await self._ensure_table()
        dbk = _db_key(namespace, key)
        try:
            async with self._session_factory() as session:
                result = await session.execute(
                    text(
                        "SELECT value, created_at, expires_at, stale_at "
                        "FROM cache_store WHERE cache_key = :k"
                    ),
                    {"k": dbk},
                )
                row = result.fetchone()
                if row is None:
                    return None
                return CacheEntry(
                    key=key,
                    value=row[0],
                    namespace=namespace,
                    created_at=row[1],
                    expires_at=row[2],
                    stale_at=row[3],
                )
        except Exception as exc:
            logger.debug("pg_cache_get_error", namespace=namespace, error=str(exc))
            return None

    async def set(
        self, namespace: str, key: str, value: Any, policy: CachePolicy
    ) -> None:
        await self._ensure_table()
        dbk = _db_key(namespace, key)
        now = time.time()
        try:
            async with self._session_factory() as session:
                await session.execute(
                    text(
                        "INSERT INTO cache_store (cache_key, namespace, value, "
                        "created_at, expires_at, stale_at) "
                        "VALUES (:k, :ns, :v, :ca, :ea, :sa) "
                        "ON CONFLICT (cache_key) DO UPDATE SET "
                        "value = EXCLUDED.value, expires_at = EXCLUDED.expires_at, "
                        "stale_at = EXCLUDED.stale_at"
                    ),
                    {
                        "k": dbk,
                        "ns": namespace,
                        "v": json.dumps(value, ensure_ascii=False, default=str),
                        "ca": now,
                        "ea": now + policy.ttl_seconds,
                        "sa": now + policy.stale_seconds,
                    },
                )
                await session.commit()
        except Exception as exc:
            logger.debug("pg_cache_set_error", namespace=namespace, error=str(exc))

    async def invalidate(self, namespace: str, key: str) -> bool:
        await self._ensure_table()
        dbk = _db_key(namespace, key)
        try:
            async with self._session_factory() as session:
                result = await session.execute(
                    text("DELETE FROM cache_store WHERE cache_key = :k"),
                    {"k": dbk},
                )
                await session.commit()
                return result.rowcount > 0
        except Exception as exc:
            logger.debug("pg_cache_del_error", error=str(exc))
            return False

    async def invalidate_by_namespace(self, namespace: str) -> int:
        await self._ensure_table()
        try:
            async with self._session_factory() as session:
                result = await session.execute(
                    text("DELETE FROM cache_store WHERE namespace = :ns"),
                    {"ns": namespace},
                )
                await session.commit()
                return result.rowcount
        except Exception as exc:
            logger.debug("pg_cache_flush_error", namespace=namespace, error=str(exc))
            return 0

    async def purge_expired(self) -> int:
        """清理所有硬过期条目 — 可由定时任务调用."""
        await self._ensure_table()
        now = time.time()
        try:
            async with self._session_factory() as session:
                result = await session.execute(
                    text("DELETE FROM cache_store WHERE expires_at < :now"),
                    {"now": now},
                )
                await session.commit()
                return result.rowcount
        except Exception as exc:
            logger.debug("pg_cache_purge_error", error=str(exc))
            return 0

    async def stats(self) -> dict:
        await self._ensure_table()
        try:
            async with self._session_factory() as session:
                result = await session.execute(
                    text(
                        "SELECT COUNT(*), SUM(CASE WHEN expires_at < :now THEN 1 ELSE 0 END) "
                        "FROM cache_store"
                    ),
                    {"now": time.time()},
                )
                row = result.fetchone()
                return {
                    "l3_entries": row[0] if row else 0,
                    "l3_expired": row[1] if row else 0,
                    "l3_available": True,
                }
        except Exception:
            return {"l3_entries": 0, "l3_expired": 0, "l3_available": False}
