"""RAG 检索质量基准测试 — Recall@K, MRR, NDCG.

用法:
    python -m app.rag.benchmark

输出:
    - 各检索器 Recall@1/3/5
    - MRR (Mean Reciprocal Rank)
    - NDCG@5
    - 检索延迟 P50/P95
"""

from __future__ import annotations

import asyncio
import json
import statistics
import time
from dataclasses import dataclass, field
from typing import Any

from app.rag.embedder.dashscope_embedder import DashScopeEmbedder
from app.rag.retriever.base import RetrievalResult
from app.rag.retriever.vector_retriever import VectorRetriever
from app.rag.retriever.bm25_retriever import BM25Retriever
from app.rag.retriever.hybrid_retriever import HybridRetriever

BENCHMARK_QUERIES = [
    {
        "query": "高原反应风险判断标准",
        "relevant_ids": ["K001", "M004", "M005"],
    },
    {
        "query": "强制购物对银发旅游的影响",
        "relevant_ids": ["K002", "D001"],
    },
    {
        "query": "医疗保障和急救要求",
        "relevant_ids": ["K003", "K004", "M001", "M002", "L002"],
    },
    {
        "query": "银发旅游体力消耗评估",
        "relevant_ids": ["P001", "P002", "P003", "P004"],
    },
    {
        "query": "行程住宿条件评估标准",
        "relevant_ids": ["D001", "D002", "D003"],
    },
    {
        "query": "保险和法律责任要求",
        "relevant_ids": ["L001", "L002", "L003"],
    },
    {
        "query": "旅游体验质量改进措施",
        "relevant_ids": ["E001", "E002", "E003", "E004"],
    },
    {
        "query": "风险叠加的组合判断",
        "relevant_ids": ["S001", "S002", "S003"],
    },
    {
        "query": "酒店距离医院多远算高风险",
        "relevant_ids": ["K005", "M001", "M002"],
    },
    {
        "query": "行程中是否需要休息日",
        "relevant_ids": ["P005", "E004"],
    },
]


@dataclass
class BenchmarkResult:
    retriever_name: str = ""
    recall_at_1: float = 0.0
    recall_at_3: float = 0.0
    recall_at_5: float = 0.0
    mrr: float = 0.0
    ndcg_at_5: float = 0.0
    latency_p50_ms: float = 0.0
    latency_p95_ms: float = 0.0
    total_queries: int = 0


def recall_at_k(relevant_ids: set[str], retrieved_ids: list[str], k: int) -> float:
    if not relevant_ids:
        return 1.0
    top_k = set(retrieved_ids[:k])
    return len(relevant_ids & top_k) / len(relevant_ids)


def mrr(relevant_ids: set[str], retrieved_ids: list[str]) -> float:
    for i, rid in enumerate(retrieved_ids, 1):
        if rid in relevant_ids:
            return 1.0 / i
    return 0.0


def ndcg_at_k(relevant_ids: set[str], retrieved_ids: list[str], k: int) -> float:
    dcg = 0.0
    for i, rid in enumerate(retrieved_ids[:k], 1):
        if rid in relevant_ids:
            dcg += 1.0 / (__import__("math").log2(i + 1))
    ideal_count = min(len(relevant_ids), k)
    idcg = sum(1.0 / (__import__("math").log2(i + 1)) for i in range(1, ideal_count + 1))
    return dcg / idcg if idcg > 0 else 0.0


async def _run_benchmark(
    retriever, name: str, queries: list[dict[str, Any]]
) -> BenchmarkResult:
    import math

    latencies: list[float] = []
    recall1_vals: list[float] = []
    recall3_vals: list[float] = []
    recall5_vals: list[float] = []
    mrr_vals: list[float] = []
    ndcg_vals: list[float] = []

    for q in queries:
        relevant = set(q["relevant_ids"])
        t0 = time.perf_counter()
        results = await retriever.retrieve(q["query"], top_k=5)
        elapsed = (time.perf_counter() - t0) * 1000
        latencies.append(elapsed)

        retrieved_ids = [r.source_id for r in results if r.source_id]

        recall1_vals.append(recall_at_k(relevant, retrieved_ids, 1))
        recall3_vals.append(recall_at_k(relevant, retrieved_ids, 3))
        recall5_vals.append(recall_at_k(relevant, retrieved_ids, 5))
        mrr_vals.append(mrr(relevant, retrieved_ids))
        ndcg_vals.append(ndcg_at_k(relevant, retrieved_ids, 5))

    latencies.sort()
    return BenchmarkResult(
        retriever_name=name,
        recall_at_1=statistics.mean(recall1_vals),
        recall_at_3=statistics.mean(recall3_vals),
        recall_at_5=statistics.mean(recall5_vals),
        mrr=statistics.mean(mrr_vals),
        ndcg_at_5=statistics.mean(ndcg_vals),
        latency_p50_ms=latencies[len(latencies) // 2],
        latency_p95_ms=latencies[int(len(latencies) * 0.95)],
        total_queries=len(queries),
    )


async def run_all_benchmarks(
    session,
    embedder: DashScopeEmbedder | None = None,
) -> list[BenchmarkResult]:
    """运行全部检索器基准测试."""
    if embedder is None:
        embedder = DashScopeEmbedder()

    bm25 = BM25Retriever(session, top_k=5)
    await bm25.build_index()

    vector = VectorRetriever(session, embedder, top_k=5)
    hybrid = HybridRetriever(session, embedder, top_k=5)
    await hybrid.build_index()

    results = await asyncio.gather(
        _run_benchmark(bm25, "BM25", BENCHMARK_QUERIES),
        _run_benchmark(vector, "pgvector (cosine)", BENCHMARK_QUERIES),
        _run_benchmark(hybrid, "Hybrid (RRF)", BENCHMARK_QUERIES),
    )
    return list(results)


def print_benchmark_report(results: list[BenchmarkResult]) -> None:
    """打印基准测试报告."""
    header = f"{'Retriever':<25} {'R@1':>6} {'R@3':>6} {'R@5':>6} {'MRR':>6} {'NDCG@5':>7} {'P50(ms)':>8} {'P95(ms)':>8}"
    print(header)
    print("-" * len(header))
    for r in results:
        print(
            f"{r.retriever_name:<25} "
            f"{r.recall_at_1:>6.3f} {r.recall_at_3:>6.3f} {r.recall_at_5:>6.3f} "
            f"{r.mrr:>6.3f} {r.ndcg_at_5:>7.3f} "
            f"{r.latency_p50_ms:>7.1f} {r.latency_p95_ms:>7.1f}"
        )


if __name__ == "__main__":
    import os
    import sys

    sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", ".."))

    async def main():
        from app.db.database import async_session

        async with async_session() as session:
            results = await run_all_benchmarks(session)
            print_benchmark_report(results)

    asyncio.run(main())
