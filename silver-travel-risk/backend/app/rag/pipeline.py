"""RAG 索引构建流水线 — 从 YAML/文本 到 pgvector.

用法:
    from app.rag.pipeline import IngestionPipeline
    pipeline = IngestionPipeline(session, embedder)
    stats = await pipeline.ingest_rules(rules_yaml_text)
    stats = await pipeline.ingest_text(text, metadata)
"""

from __future__ import annotations

import time
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.rag import DocumentChunk, RuleEmbedding
from app.rag.chunker.base import Chunk
from app.rag.chunker.rule_chunker import RuleChunker
from app.rag.embedder.base import BaseEmbedder


@dataclass
class IngestionStats:
    source_type: str = ""
    chunks_created: int = 0
    embeddings_generated: int = 0
    elapsed_ms: float = 0.0
    errors: list[str] = None

    def __post_init__(self) -> None:
        if self.errors is None:
            self.errors = []


class IngestionPipeline:
    """索引入库流水线: 分块 → 嵌入 → 写库."""

    def __init__(
        self,
        session: AsyncSession,
        embedder: BaseEmbedder,
        chunk_size: int = 500,
        overlap: int = 50,
    ) -> None:
        self.session = session
        self.embedder = embedder
        self.chunker = RuleChunker(chunk_size=chunk_size, overlap=overlap)

    async def ingest_rules(self, rules_yaml: str, version: str = "1.0") -> IngestionStats:
        """入库 rules.yaml 内容."""
        return await self._ingest(
            text=rules_yaml,
            metadata={"source_type": "rule", "version": version},
            stats_factory=lambda: IngestionStats(source_type="rule"),
        )

    async def ingest_text(
        self,
        text: str,
        metadata: dict[str, Any],
    ) -> IngestionStats:
        """入库通用文本 (法规、医学指南等)."""
        source_type = metadata.get("source_type", "unknown")
        return await self._ingest(
            text=text,
            metadata=metadata,
            stats_factory=lambda: IngestionStats(source_type=source_type),
        )

    async def ingest_file(self, filepath: Path, metadata: dict[str, Any]) -> IngestionStats:
        """入库文件内容."""
        text = filepath.read_text(encoding="utf-8")
        return await self.ingest_text(text, metadata)

    async def _ingest(
        self,
        text: str,
        metadata: dict[str, Any],
        stats_factory: callable,
    ) -> IngestionStats:
        stats = stats_factory()
        t0 = time.perf_counter()

        try:
            chunks = await self.chunker.chunk(text, metadata)
            stats.chunks_created = len(chunks)
            if not chunks:
                stats.elapsed_ms = (time.perf_counter() - t0) * 1000
                return stats

            texts = [c.chunk_text for c in chunks]
            vectors = await self.embedder.embed(texts)
            stats.embeddings_generated = len(vectors)

            for chunk_data, vector in zip(chunks, vectors, strict=True):
                await self._write_chunk(chunk_data, vector)

            await self.session.commit()
        except Exception as e:
            await self.session.rollback()
            stats.errors.append(str(e))

        stats.elapsed_ms = (time.perf_counter() - t0) * 1000
        return stats

    async def _write_chunk(self, chunk: Chunk, vector: list[float]) -> None:
        doc = DocumentChunk(
            source_type=chunk.source_type,
            source_id=chunk.source_id,
            source_version=chunk.source_version,
            chunk_index=chunk.chunk_index,
            chunk_text=chunk.chunk_text,
            token_count=chunk.token_count,
            dimension=chunk.dimension,
            severity=chunk.severity,
            meta=chunk.meta,
        )
        self.session.add(doc)
        await self.session.flush()

        emb = RuleEmbedding(
            chunk_id=doc.id,
            embedding=vector,
            model_name=self.embedder.model_name,
        )
        self.session.add(emb)

    async def clear_index(self) -> int:
        """清空知识库 (用于重建索引)."""
        from sqlalchemy import delete

        count_result = await self.session.execute(delete(RuleEmbedding))
        chunk_result = await self.session.execute(delete(DocumentChunk))
        await self.session.commit()
        return count_result.rowcount + chunk_result.rowcount
