"""L1/L2/L3 多层缓存体系.

L1: 进程内存 (TTL + LRU)
L2: Redis (TTL + SWR)
L3: PostgreSQL (持久化, 24h+ TTL)

使用方式:
    from app.cache import CacheManager, CachePolicy, CacheNamespace
    from app.cache.config import CACHE_POLICIES

    manager = CacheManager(redis=redis_client, db_session=async_session)
    policy = CACHE_POLICIES[CacheNamespace.LLM_EXTRACTION]
    result = await manager.get(key, policy)
    if result is None:
        result = await compute_expensive_thing()
        await manager.set(key, result, policy)
"""

from app.cache.manager import CacheManager
from app.cache.policy import CacheNamespace, CachePolicy, CacheTier

__all__ = [
    "CacheManager",
    "CachePolicy",
    "CacheTier",
    "CacheNamespace",
]
