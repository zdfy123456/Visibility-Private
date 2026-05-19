"""pgvector 向量检索器 — 余弦相似度 Top-K."""

from __future__ import annotations

import uuid
from typing import Any

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.rag import DocumentChunk, RuleEmbedding
from app.rag.embedder.base import BaseEmbedder
from app.rag.retriever.base import BaseRetriever, RetrievalResult


class VectorRetriever(BaseRetriever):
    """pgvector + HNSW 索引, 余弦相似度检索."""

    def __init__(
        self,
        session: AsyncSession,
        embedder: BaseEmbedder,
        top_k: int = 5,
        similarity_threshold: float = 0.5,
    ) -> None:
        super().__init__(top_k)
        self.session = session
        self.embedder = embedder
        self.similarity_threshold = similarity_threshold

    async def retrieve(
        self, query: str, top_k: int | None = None
    ) -> list[RetrievalResult]:
        k = top_k or self.top_k
        query_vec = await self.embedder.embed_single(query)

        sql = text("""
            SELECT
                dc.id AS chunk_id,
                dc.chunk_text,
                dc.source_id,
                dc.source_type,
                dc.dimension,
                dc.severity,
                dc.meta,
                1 - (re.embedding <=> :query_vec) AS similarity
            FROM rule_embeddings re
            JOIN document_chunks dc ON dc.id = re.chunk_id
            WHERE 1 - (re.embedding <=> :query_vec) >= :threshold
            ORDER BY re.embedding <=> :query_vec
            LIMIT :limit
        """)

        result = await self.session.execute(
            sql,
            {
                "query_vec": query_vec,
                "threshold": self.similarity_threshold,
                "limit": k,
            },
        )
        rows = result.fetchall()

        return [
            RetrievalResult(
                chunk_id=str(row.chunk_id),
                chunk_text=row.chunk_text,
                source_id=row.source_id,
                source_type=row.source_type,
                dimension=row.dimension,
                severity=row.severity,
                score=float(row.similarity),
                meta=row.meta or {},
            )
            for row in rows
        ]

    async def add(self, chunk_id: str, text: str, metadata: dict[str, Any]) -> None:
        """向量检索器通过 ingestion pipeline 批量写入, 此方法为 no-op."""
        pass

    async def build_index(self) -> None:
        pass
