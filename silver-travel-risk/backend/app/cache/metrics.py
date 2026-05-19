"""缓存指标 — Prometheus Counter/Gauge.

指标:
  - cache_hits_total{cache_tier, namespace}
  - cache_misses_total{cache_tier, namespace}
  - cache_stale_hits_total{namespace}
  - cache_refresh_total{namespace, status}
  - cache_invalidation_total{namespace}
  - cache_l1_entries
  - cache_l2_entries
  - cache_l3_entries
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any


# ── 仪表抽象 (无需 OTel 即可工作) ──────────────────────────────────


@dataclass
class _CollectPoint:
    """模拟 OTel metrics 数据点."""
    name: str = ""
    value: Any = 0.0
    attributes: dict = field(default_factory=dict)


@dataclass
class _MockSample:
    name: str = ""
    value: Any = 0.0


class _MockCollector:
    """模拟 OTel Metric Instrument — 内部累加值, 支持 .collect() 接口."""

    def __init__(self, name: str, description: str = "", unit: str = "") -> None:
        self.name = name
        self.description = description
        self.unit = unit
        self._points: list[_CollectPoint] = []

    def add(self, amount: float, attributes: dict | None = None) -> None:
        self._points.append(_CollectPoint(
            name=self.name, value=amount, attributes=attributes or {}
        ))

    def set(self, amount: float, attributes: dict | None = None) -> None:
        self._points.append(_CollectPoint(
            name=self.name, value=amount, attributes=attributes or {}
        ))

    def record(self, amount: float, attributes: dict | None = None) -> None:
        self._points.append(_CollectPoint(
            name=self.name, value=amount, attributes=attributes or {}
        ))

    def collect(self):
        for p in self._points:
            yield p


class _MockMeter:
    def create_counter(self, name: str, description: str = "", unit: str = "") -> _MockCollector:
        return _MockCollector(name, description, unit)

    def create_histogram(self, name: str, description: str = "", unit: str = "") -> _MockCollector:
        return _MockCollector(name, description, unit)

    def create_gauge(self, name: str, description: str = "", unit: str = "") -> _MockCollector:
        return _MockCollector(name, description, unit)


# ── 获取 meter (优先 OTel, 不可用时降级 mock) ──────────────────────

try:
    from app.observability.otel import get_meter
    meter = get_meter("silver-travel-risk")
    _otel_available = True
except Exception:
    meter = _MockMeter()
    _otel_available = False

CACHE_HITS = meter.create_counter(
    "cache_hits_total",
    description="缓存命中次数",
    unit="1",
)

CACHE_MISSES = meter.create_counter(
    "cache_misses_total",
    description="缓存未命中次数",
    unit="1",
)

CACHE_STALE_HITS = meter.create_counter(
    "cache_stale_hits_total",
    description="陈旧命中 (SWR) 次数",
    unit="1",
)

CACHE_REFRESH = meter.create_counter(
    "cache_refresh_total",
    description="异步刷新次数",
    unit="1",
)

CACHE_INVALIDATION = meter.create_counter(
    "cache_invalidation_total",
    description="缓存失效次数",
    unit="1",
)

L1_ENTRIES = meter.create_gauge(
    "cache_l1_entries",
    description="L1 内存缓存条目数",
    unit="1",
)

L2_ENTRIES = meter.create_gauge(
    "cache_l2_entries",
    description="L2 Redis 缓存条目数",
    unit="1",
)

L3_ENTRIES = meter.create_gauge(
    "cache_l3_entries",
    description="L3 PostgreSQL 缓存条目数",
    unit="1",
)


def record_cache_hit(tier: str, namespace: str) -> None:
    CACHE_HITS.add(1, {"cache_tier": tier, "namespace": namespace})


def record_cache_miss(tier: str, namespace: str) -> None:
    CACHE_MISSES.add(1, {"cache_tier": tier, "namespace": namespace})


def record_stale_hit(namespace: str) -> None:
    CACHE_STALE_HITS.add(1, {"namespace": namespace})


def record_cache_refresh(namespace: str, status: str = "success") -> None:
    CACHE_REFRESH.add(1, {"namespace": namespace, "status": status})


def record_cache_invalidation(namespace: str) -> None:
    CACHE_INVALIDATION.add(1, {"namespace": namespace})
