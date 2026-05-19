"""RAG 流水线测试 — 纯逻辑，无 DB 依赖."""

import pytest

from app.rag.chunker.rule_chunker import RuleChunker
from app.rag.retrieval_pipeline import RetrievalPipeline, RAGResult
from app.rag.retriever.base import RetrievalResult


class TestChunkerPipeline:
    async def test_full_rule_chunking(self, sample_rules_yaml):
        chunker = RuleChunker(chunk_size=500, overlap=50)
        chunks = await chunker.chunk(sample_rules_yaml)

        categories = {}
        for c in chunks:
            categories.setdefault(c.source_type, 0)
            categories[c.source_type] += 1

        assert categories.get("rule", 0) >= 3
        assert categories.get("fix_suggestion", 0) >= 1

    async def test_rule_ids_unique(self, sample_rules_yaml):
        chunker = RuleChunker()
        chunks = await chunker.chunk(sample_rules_yaml)

        rule_ids = [c.source_id for c in chunks if c.source_type == "rule"]
        assert len(rule_ids) == len(set(rule_ids)), f"Duplicate IDs: {rule_ids}"

    async def test_chunk_text_not_empty(self, sample_rules_yaml):
        chunker = RuleChunker()
        chunks = await chunker.chunk(sample_rules_yaml)
        for chunk in chunks:
            assert len(chunk.chunk_text.strip()) > 0

    async def test_severity_distribution(self, sample_rules_yaml):
        chunker = RuleChunker()
        chunks = await chunker.chunk(sample_rules_yaml)
        severities = {c.severity for c in chunks if c.severity}
        assert "high" in severities


class TestRetrievalPipeline:
    def test_pipeline_creation(self, mock_embedder):
        pipeline = RetrievalPipeline(
            session=None, embedder=mock_embedder, top_k=5, enable_rerank=False
        )
        assert pipeline.top_k == 5
        assert pipeline.enable_rerank is False

    def test_format_context_empty(self, mock_embedder):
        pipeline = RetrievalPipeline(session=None, embedder=mock_embedder)
        result = RAGResult(query="测试")
        ctx = pipeline.format_context(result)
        assert ctx == ""

    def test_format_context_with_regulations(self, mock_embedder):
        pipeline = RetrievalPipeline(session=None, embedder=mock_embedder)
        result = RAGResult(
            query="高原",
            regulations=[
                RetrievalResult(
                    source_id="K001",
                    chunk_text="海拔超过3500米禁止",
                    score=0.95,
                )
            ],
        )
        ctx = pipeline.format_context(result)
        assert "K001" in ctx
        assert "海拔超过3500米" in ctx
        assert "相关法规" in ctx

    def test_format_context_with_suggestions(self, mock_embedder):
        pipeline = RetrievalPipeline(session=None, embedder=mock_embedder)
        result = RAGResult(
            query="改进",
            fix_suggestions=[
                RetrievalResult(
                    source_id="FIX_physical_0",
                    chunk_text="减少步行距离",
                    score=0.8,
                )
            ],
        )
        ctx = pipeline.format_context(result)
        assert "改进建议" in ctx
        assert "减少步行距离" in ctx

    def test_format_context_with_all_sections(self, mock_embedder):
        pipeline = RetrievalPipeline(session=None, embedder=mock_embedder)
        result = RAGResult(
            query="综合",
            regulations=[
                RetrievalResult(source_id="K001", chunk_text="规则1", score=0.9)
            ],
            similar_cases=[
                RetrievalResult(source_id="CASE_1", chunk_text="案例1", score=0.8)
            ],
            fix_suggestions=[
                RetrievalResult(source_id="FIX_1", chunk_text="建议1", score=0.7)
            ],
        )
        ctx = pipeline.format_context(result)
        assert "相关法规" in ctx
        assert "类似历史案例" in ctx
        assert "改进建议" in ctx


class TestRetrievalResult:
    def test_default_values(self):
        r = RetrievalResult()
        assert r.score == 0.0
        assert r.source_id == ""
        assert r.chunk_text == ""

    def test_custom_values(self):
        r = RetrievalResult(
            chunk_id="c1",
            source_id="K001",
            chunk_text="测试内容",
            score=0.95,
            dimension="kill",
        )
        assert r.chunk_id == "c1"
        assert r.source_id == "K001"
        assert r.score == 0.95
        assert r.dimension == "kill"
