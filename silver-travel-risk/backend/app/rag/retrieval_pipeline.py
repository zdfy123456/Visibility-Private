"""RAG 检索流水线 — 混合检索 + 重排序 → Top-K 结构化结果.

缓存策略: L1(in-memory) + L2(Redis) 6h TTL, 30min SWR.

用法:
    from app.rag.retrieval_pipeline import RetrievalPipeline
    pipeline = RetrievalPipeline(session, embedder)
    result = await pipeline.retrieve("高原反应风险")

    # 带缓存:
    pipeline = RetrievalPipeline(session, embedder, cache_manager=cm)
    result = await pipeline.retrieve("高原反应风险")  # 自动使用多层缓存
"""

from __future__ import annotations

import hashlib
from dataclasses import dataclass, field
from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from app.cache.config import CACHE_POLICIES
from app.cache.policy import CacheNamespace
from app.rag.embedder.base import BaseEmbedder
from app.rag.retriever.base import RetrievalResult
from app.rag.retriever.hybrid_retriever import HybridRetriever
from app.rag.reranker.cross_encoder import LLMCrossEncoder


@dataclass
class RAGResult:
    """RAG 检索完整结果."""

    query: str = ""
    regulations: list[RetrievalResult] = field(default_factory=list)
    similar_cases: list[RetrievalResult] = field(default_factory=list)
    fix_suggestions: list[RetrievalResult] = field(default_factory=list)
    raw_results: list[RetrievalResult] = field(default_factory=list)
    retrieval_ms: float = 0.0


class RetrievalPipeline:
    """RAG 检索流水线: 混合检索 → LLM 重排序 → 分类输出.

    支持 L1/L2/L3 多层缓存 (通过 cache_manager 参数).
    """

    def __init__(
        self,
        session: AsyncSession,
        embedder: BaseEmbedder,
        top_k: int = 5,
        enable_rerank: bool = True,
        cache_manager=None,
    ) -> None:
        self.session = session
        self.hybrid = HybridRetriever(session, embedder, top_k=top_k * 3)
        self.reranker = LLMCrossEncoder(top_k=top_k) if enable_rerank else None
        self.top_k = top_k
        self.enable_rerank = enable_rerank
        self._cache_manager = cache_manager

    async def retrieve(
        self,
        query: str,
        top_k: int | None = None,
        filter_source_type: str | None = None,
        filter_dimension: str | None = None,
    ) -> RAGResult:
        """检索并分类返回. 若启用缓存则先查 L1→L2→L3."""
        if self._cache_manager is not None:
            cache_key = self._make_cache_key(
                query, top_k, filter_source_type, filter_dimension
            )
            policy = CACHE_POLICIES[CacheNamespace.RAG_RETRIEVAL]
            cached = await self._cache_manager.get_or_compute(
                cache_key,
                policy,
                self._do_retrieve,
                query,
                top_k,
                filter_source_type,
                filter_dimension,
            )
            return cached

        return await self._do_retrieve(
            query, top_k, filter_source_type, filter_dimension
        )

    async def _do_retrieve(
        self,
        query: str,
        top_k: int | None = None,
        filter_source_type: str | None = None,
        filter_dimension: str | None = None,
    ) -> RAGResult:
        """实际执行检索 (供 CacheManager 回调)."""
        import time

        t0 = time.perf_counter()
        k = top_k or self.top_k

        raw = await self.hybrid.retrieve(query, k * 3)

        if self.reranker:
            raw = await self.reranker.rerank(query, raw)

        if filter_source_type:
            raw = [r for r in raw if r.source_type == filter_source_type]
        if filter_dimension:
            raw = [r for r in raw if r.dimension == filter_dimension]

        raw = raw[:k]

        regulations = [r for r in raw if r.source_type in ("rule", "regulation")]
        similar_cases = [r for r in raw if r.source_type in ("case_report",)]
        fix_suggestions = [r for r in raw if r.source_type in ("fix_suggestion",)]

        return RAGResult(
            query=query,
            regulations=regulations,
            similar_cases=similar_cases,
            fix_suggestions=fix_suggestions,
            raw_results=raw,
            retrieval_ms=(time.perf_counter() - t0) * 1000,
        )

    @staticmethod
    def _make_cache_key(
        query: str,
        top_k: int | None = None,
        filter_source_type: str | None = None,
        filter_dimension: str | None = None,
    ) -> str:
        raw = f"{query}|{top_k}|{filter_source_type}|{filter_dimension}"
        return hashlib.sha256(raw.encode()).hexdigest()[:16]

    async def build_index(self) -> None:
        await self.hybrid.build_index()

    def format_context(self, result: RAGResult) -> str:
        """将检索结果拼接为 LLM 上下文文本."""
        parts: list[str] = []

        if result.regulations:
            parts.append("## 相关法规/规则\n")
            for r in result.regulations:
                parts.append(f"- [{r.source_id}] (相关度: {r.score:.2f})\n  {r.chunk_text}\n")

        if result.similar_cases:
            parts.append("## 类似历史案例\n")
            for r in result.similar_cases:
                parts.append(f"- [案例] (相关度: {r.score:.2f})\n  {r.chunk_text}\n")

        if result.fix_suggestions:
            parts.append("## 改进建议\n")
            for r in result.fix_suggestions:
                parts.append(f"- {r.chunk_text}\n")

        return "\n".join(parts)
