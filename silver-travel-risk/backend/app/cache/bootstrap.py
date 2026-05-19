"""缓存系统 bootstrap — 创建全局 CacheManager 单例."""

from __future__ import annotations

from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import async_sessionmaker, AsyncSession

from app.cache.manager import CacheManager

_cache_manager: CacheManager | None = None


async def init_cache(
    redis: Redis | None = None,
    session_factory: async_sessionmaker[AsyncSession] | None = None,
) -> CacheManager:
    global _cache_manager
    _cache_manager = CacheManager(redis=redis, session_factory=session_factory)
    return _cache_manager


def get_cache() -> CacheManager:
    global _cache_manager
    if _cache_manager is None:
        _cache_manager = CacheManager()
    return _cache_manager


async def close_cache() -> None:
    """清理资源 — 目前无持久连接需关闭."""
    global _cache_manager
    _cache_manager = None
