"""混合检索器 — 向量 + BM25 融合 (RRF)."""

from __future__ import annotations

from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from app.rag.embedder.base import BaseEmbedder
from app.rag.retriever.base import BaseRetriever, RetrievalResult
from app.rag.retriever.vector_retriever import VectorRetriever
from app.rag.retriever.bm25_retriever import BM25Retriever


class HybridRetriever(BaseRetriever):
    """RRF (Reciprocal Rank Fusion) 混合检索.

    融合 pgvector 余弦相似度 + BM25 关键词匹配。
    RRF 公式: score(d) = Σ 1 / (k + rank_i(d)), k=60。
    """

    def __init__(
        self,
        session: AsyncSession,
        embedder: BaseEmbedder,
        top_k: int = 5,
        vector_weight: float = 0.6,
        bm25_weight: float = 0.4,
        rrf_k: int = 60,
    ) -> None:
        super().__init__(top_k)
        self.session = session
        self.vector_retriever = VectorRetriever(session, embedder, top_k * 3)
        self.bm25_retriever = BM25Retriever(session, top_k * 3)
        self.vector_weight = vector_weight
        self.bm25_weight = bm25_weight
        self.rrf_k = rrf_k

    async def retrieve(
        self, query: str, top_k: int | None = None
    ) -> list[RetrievalResult]:
        k = top_k or self.top_k

        vector_results = await self.vector_retriever.retrieve(query, k * 3)
        bm25_results = await self.bm25_retriever.retrieve(query, k * 3)

        if not vector_results and not bm25_results:
            return []

        rrf_scores: dict[str, tuple[float, RetrievalResult]] = {}

        for rank, r in enumerate(vector_results, 1):
            rrf = 1.0 / (self.rrf_k + rank)
            key = r.chunk_id
            rrf_scores[key] = (self.vector_weight * rrf, r)

        for rank, r in enumerate(bm25_results, 1):
            rrf = 1.0 / (self.rrf_k + rank)
            key = r.chunk_id
            if key in rrf_scores:
                prev_score, prev_result = rrf_scores[key]
                rrf_scores[key] = (
                    prev_score + self.bm25_weight * rrf,
                    prev_result,
                )
            else:
                rrf_scores[key] = (self.bm25_weight * rrf, r)

        sorted_results = sorted(rrf_scores.values(), key=lambda x: x[0], reverse=True)

        return [
            RetrievalResult(
                chunk_id=r.chunk_id,
                chunk_text=r.chunk_text,
                source_id=r.source_id,
                source_type=r.source_type,
                dimension=r.dimension,
                severity=r.severity,
                score=round(score, 4),
                meta=r.meta,
            )
            for score, r in sorted_results[:k]
        ]

    async def build_index(self) -> None:
        await self.bm25_retriever.build_index()

    async def add(self, chunk_id: str, text: str, metadata: dict[str, Any]) -> None:
        await self.bm25_retriever.add(chunk_id, text, metadata)
