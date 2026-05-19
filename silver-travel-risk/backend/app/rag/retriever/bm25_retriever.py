"""BM25 关键词检索器 — 纯 Python 实现，适合规则库规模."""

from __future__ import annotations

import math
import re
from collections import defaultdict
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.rag import DocumentChunk
from app.rag.retriever.base import BaseRetriever, RetrievalResult


class BM25Retriever(BaseRetriever):
    """内存 BM25 检索.

    规则库 ~40 条 rule + fix_suggestion，全量加载到内存。
    k1=1.5, b=0.75 (标准参数)。
    """

    def __init__(
        self,
        session: AsyncSession,
        top_k: int = 5,
        k1: float = 1.5,
        b: float = 0.75,
    ) -> None:
        super().__init__(top_k)
        self.session = session
        self.k1 = k1
        self.b = b
        self._corpus: list[dict[str, Any]] = []
        self._doc_freqs: dict[str, int] = defaultdict(int)
        self._avg_dl: float = 0.0
        self._loaded = False

    _TOKEN_RE = re.compile(r"[一-鿿]+|[a-zA-Z0-9_]+")

    def _tokenize(self, text: str) -> list[str]:
        return self._TOKEN_RE.findall(text.lower())

    async def build_index(self) -> None:
        result = await self.session.execute(select(DocumentChunk))
        chunks = result.scalars().all()

        self._corpus = []
        self._doc_freqs = defaultdict(int)
        total_len = 0

        for chunk in chunks:
            tokens = self._tokenize(chunk.chunk_text)
            self._corpus.append({
                "id": str(chunk.id),
                "text": chunk.chunk_text,
                "source_id": chunk.source_id,
                "source_type": chunk.source_type,
                "dimension": chunk.dimension,
                "severity": chunk.severity,
                "meta": chunk.meta or {},
                "tokens": tokens,
                "len": len(tokens),
            })
            for token in set(tokens):
                self._doc_freqs[token] += 1
            total_len += len(tokens)

        self._avg_dl = total_len / max(len(self._corpus), 1)
        self._loaded = True

    async def retrieve(
        self, query: str, top_k: int | None = None
    ) -> list[RetrievalResult]:
        if not self._loaded:
            await self.build_index()

        k = top_k or self.top_k
        query_tokens = self._tokenize(query)
        if not query_tokens:
            return []

        N = len(self._corpus)
        scores: list[tuple[int, float]] = []

        for i, doc in enumerate(self._corpus):
            score = 0.0
            tf_map: dict[str, int] = defaultdict(int)
            for t in doc["tokens"]:
                tf_map[t] += 1

            for token in set(query_tokens):
                tf = tf_map.get(token, 0)
                if tf == 0:
                    continue
                df = self._doc_freqs.get(token, 0)
                idf = math.log((N - df + 0.5) / (df + 0.5) + 1)
                numerator = tf * (self.k1 + 1)
                denominator = tf + self.k1 * (
                    1 - self.b + self.b * (doc["len"] / self._avg_dl)
                )
                score += idf * (numerator / denominator)

            if score > 0:
                scores.append((i, score))

        scores.sort(key=lambda x: x[1], reverse=True)

        results: list[RetrievalResult] = []
        for i, score in scores[:k]:
            doc = self._corpus[i]
            results.append(
                RetrievalResult(
                    chunk_id=doc["id"],
                    chunk_text=doc["text"],
                    source_id=doc["source_id"],
                    source_type=doc["source_type"],
                    dimension=doc["dimension"],
                    severity=doc["severity"],
                    score=score,
                    meta=doc["meta"],
                )
            )
        return results

    async def add(self, chunk_id: str, text: str, metadata: dict[str, Any]) -> None:
        tokens = self._tokenize(text)
        doc = {
            "id": chunk_id,
            "text": text,
            "source_id": metadata.get("source_id", ""),
            "source_type": metadata.get("source_type", ""),
            "dimension": metadata.get("dimension"),
            "severity": metadata.get("severity"),
            "meta": metadata,
            "tokens": tokens,
            "len": len(tokens),
        }
        self._corpus.append(doc)
        for token in set(tokens):
            self._doc_freqs[token] += 1
        total_len = sum(d["len"] for d in self._corpus)
        self._avg_dl = total_len / max(len(self._corpus), 1)
        self._loaded = True
