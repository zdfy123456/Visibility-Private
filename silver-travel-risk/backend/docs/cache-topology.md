# 缓存拓扑文档 — Silver Travel Risk

## 架构概览

```
                ┌─────────── Request ───────────┐
                │                               │
        ┌───────▼────────┐              ┌───────▼────────┐
        │  CacheManager  │              │  Prometheus    │
        │  get/set/inv   │──────────────▶  metrics       │
        └───┬───┬───┬────┘              └────────────────┘
            │   │   │
     ┌──────┘   │   └──────┐
     ▼          ▼          ▼
  ┌──────┐ ┌──────┐  ┌────────┐
  │ L1   │ │ L2   │  │ L3     │
  │Memory│ │Redis │  │PG SQL  │
  │ <1ms │ │~2ms  │  │~10ms   │
  │ 512KB│ │∞     │  │∞       │
  └──────┘ └──────┘  └────────┘
```

## 层级详解

### L1 — 进程内存 (In-Memory)

| 属性 | 值 |
|------|-----|
| 实现 | `L1MemoryCache` — OrderedDict + TTL |
| 延迟 | <1ms |
| 最大条目 | 512 (可配, 按 `CachePolicy.l1_max_entries`) |
| 最大内存 | 32MB (超过触发淘汰) |
| 淘汰策略 | 1) 硬过期 → 2) 最少访问 (近似 LRU) |
| 压缩 | 字符串 >4KB 自动 zlib 压缩 |

### L2 — Redis

| 属性 | 值 |
|------|-----|
| 实现 | `L2RedisCache` — HASH 结构 |
| 延迟 | ~2ms |
| 存储格式 | `cache:{ns}:{sha256[:20]}` → `{v, ns, ca, ea, sa}` |
| TTL | 自动过期 + 60s 缓冲 |
| 不可用时 | 静默降级 → L3 或 miss |
| SCAN | 用 SCAN 代替 KEYS，避免阻塞 |

### L3 — PostgreSQL

| 属性 | 值 |
|------|-----|
| 实现 | `L3PostgresCache` — `cache_store` 表 |
| 延迟 | ~10ms |
| 主键 | `cache_key VARCHAR(128)` |
| 索引 | `namespace`, `expires_at` |
| UPSERT | `INSERT ... ON CONFLICT DO UPDATE` |
| 清理 | 定期 `purge_expired()` (可由 cron 触发) |
| 不可用时 | 静默降级 → miss |

## 缓存命名空间 TTL 策略

| 命名空间 | L1 | L2 | L3 | 硬过期 | 软过期 (SWR) | 依据 |
|----------|----|----|----|--------|-------------|------|
| `llm:extraction` | ✓ | ✓ | — | 24h | 1h | 文档内容不变, 相同文档无需重复提取 |
| `rag:retrieval` | ✓ | ✓ | — | 6h | 30min | 知识库低频更新, 检索结果可重用 |
| `report:html` | ✓ | ✓ | ✓ | 12h | 2h | 评分结果不变, 报告为持久化产物 |
| `mcp:response` | ✓ | ✓ | — | 1h | 5min | 默认值, 工具级覆盖见下表 |

### MCP 工具级 TTL 覆盖

| 工具 | TTL | 依据 |
|------|-----|------|
| `get_weather_history` | 7d | 历史天气数据不变 |
| `get_altitude` | 1d | 海拔数据不变 |
| `find_nearest_hospital` | 30d | 医院坐标几乎不变 |

## 查找顺序 & 回填

```
get(key, policy):
  1. L1 hit (fresh)     → return value ✓
  2. L1 hit (stale)     → return value + mark stale ⚠
  3. L1 miss
     ├─ L2 hit (fresh)  → 回填 L1, return value ✓
     ├─ L2 hit (stale)  → 回填 L1, return value + mark stale ⚠
     └─ L2 miss
        ├─ L3 hit (fresh) → 回填 L2+L1, return value ✓
        ├─ L3 hit (stale) → 回填 L1, return value + mark stale ⚠
        └─ L3 miss        → return None
```

## Stale-While-Revalidate (SWR)

```
stale_at < now < expires_at:

  API: 立即返回旧值 (低延迟)
  Background: asyncio.create_task() → 调用 compute_fn → 写入所有层
  失败: 静默丢弃, 旧值仍可用到 expires_at
```

## 缓存失效 (Invalidation)

| 级别 | 方法 | 说明 |
|------|------|------|
| 单键 | `invalidate(key, namespace)` | 跨层删除 (L1+L2+L3) |
| 命名空间 | `invalidate_namespace(namespace)` | 清空整个 namespace |
| 过期清理 | `purge_expired()` | 删除 L3 中已硬过期的行 |
| API | `POST /cache/invalidate/{ns}` | HTTP 管理端点 |
| API | `POST /cache/purge` | HTTP 清理端点 |

## Prometheus 指标

| 指标 | 类型 | 标签 |
|------|------|------|
| `cache_hits_total` | Counter | `cache_tier`, `namespace` |
| `cache_misses_total` | Counter | `cache_tier`, `namespace` |
| `cache_stale_hits_total` | Counter | `namespace` |
| `cache_refresh_total` | Counter | `namespace`, `status` |
| `cache_invalidation_total` | Counter | `namespace` |
| `cache_l1_entries` | Gauge | — |
| `cache_l2_entries` | Gauge | — |
| `cache_l3_entries` | Gauge | — |

## Benchmark 预期

| 场景 | 无缓存 | L1 命中 | L2 命中 | SWR 命中 |
|------|--------|---------|---------|----------|
| LLM 提取 (同文档) | ~3000ms | <1ms | ~2ms | <1ms |
| RAG 检索 (同查询) | ~500ms | <1ms | ~2ms | <1ms |
| Report HTML (同评估) | ~100ms | <1ms | ~2ms | <1ms |
| MCP 天气查询 | ~500ms | <1ms | ~2ms | <1ms |

### 缓存命中率目标

| 命名空间 | 目标命中率 |
|----------|-----------|
| llm:extraction | >80% (相同文档重复评估) |
| rag:retrieval | >60% (查询有一定重复度) |
| report:html | >90% (报告查看 > 评估次数) |
| mcp:response | >70% (天气/海拔查询重复度) |

## 依赖注入

```python
# 在 API 路由中使用
from app.main import get_cache_manager

@router.get("/assess/{id}")
async def assess(id: str, cache: CacheManager = Depends(get_cache_manager)):
    result = await cache.get_or_compute(key, policy, compute_fn, data)
```
