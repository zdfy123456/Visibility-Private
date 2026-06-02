"""缓存配置 — 每个 CacheNamespace 的 TTL 策略.

TTL 设计依据:
  - LLM 提取: 文档内容不变 → 长 TTL (24h), SWR 1h
  - RAG 检索: 知识库低频更新 → 中 TTL (6h), SWR 30min
  - Report HTML: 评分结果不变 → 长 TTL (12h), SWR 2h
  - MCP 响应: 海拔/天气有一定时效性 → 分层 TTL
    - 天气: 7天 (天气数据每日更新但历史数据不变)
    - 海拔: 1天 (地形不变)
    - 医院: 30天 (医院坐标几乎不变)
"""

from __future__ import annotations

from app.cache.policy import CacheNamespace, CachePolicy, CacheTier

CACHE_POLICIES: dict[CacheNamespace, CachePolicy] = {
    CacheNamespace.LLM_EXTRACTION: CachePolicy(
        namespace=CacheNamespace.LLM_EXTRACTION,
        tier=CacheTier.L2,
        ttl_seconds=86400,       # 24h
        stale_seconds=3600,      # 1h SWR
        l1_max_entries=256,
    ),
    CacheNamespace.RAG_RETRIEVAL: CachePolicy(
        namespace=CacheNamespace.RAG_RETRIEVAL,
        tier=CacheTier.L2,
        ttl_seconds=21600,       # 6h
        stale_seconds=1800,      # 30min SWR
        l1_max_entries=128,
    ),
    CacheNamespace.REPORT_HTML: CachePolicy(
        namespace=CacheNamespace.REPORT_HTML,
        tier=CacheTier.L3,
        ttl_seconds=43200,       # 12h
        stale_seconds=7200,      # 2h SWR
        l1_max_entries=64,
    ),
    CacheNamespace.MCP_RESPONSE: CachePolicy(
        namespace=CacheNamespace.MCP_RESPONSE,
        tier=CacheTier.L2,
        ttl_seconds=3600,        # 1h 默认, 可被工具级覆盖
        stale_seconds=300,       # 5min SWR
        l1_max_entries=128,
    ),
    CacheNamespace.LIVE_SNAPSHOT: CachePolicy(
        namespace=CacheNamespace.LIVE_SNAPSHOT,
        tier=CacheTier.L2,
        ttl_seconds=300,
        stale_seconds=60,
        l1_max_entries=128,
    ),
}

# MCP 工具级 TTL 覆盖 (秒)
MCP_TOOL_TTL: dict[str, int] = {
    "get_weather_history": 604800,   # 7 天
    "get_altitude": 86400,           # 1 天
    "find_nearest_hospital": 2592000, # 30 天
}
