"""RAG 检索器/嵌入器单元测试 — 测试纯 Python 逻辑 (不依赖数据库).

测试范围: BM25 tokenizer, BaseRetriever/BaseEmbedder 契约, RetrievalResult.
"""

import math
import re
from unittest.mock import MagicMock

import pytest

from app.rag.retriever.base import BaseRetriever, RetrievalResult


# ═════════════════════════════════════════════════════════════
# BM25 Tokenizer (纯 Python, 无需 DB)
# ═════════════════════════════════════════════════════════════

_ZH_TOKEN_RE = re.compile(r"[一-鿿]+|[a-zA-Z0-9_]+")


def tokenize(text: str) -> list[str]:
    """BM25Retriever 同款分词逻辑."""
    return _ZH_TOKEN_RE.findall(text)


class TestBM25Tokenizer:
    def test_chinese_only(self):
        tokens = tokenize("高血压老人不适合高海拔行程")
        assert "高血压老人不适合高海拔行程" in tokens

    def test_mixed_cn_en(self):
        tokens = tokenize("丽江古城 Day1 玉龙雪山 Day2 海拔 2400m")
        assert "丽江古城" in tokens
        assert "Day1" in tokens
        assert "2400m" in tokens

    def test_english_only(self):
        tokens = tokenize("hello_world test123 camelCase")
        assert "hello_world" in tokens
        assert "test123" in tokens
        assert "camelCase" in tokens

    def test_special_chars_ignored(self):
        tokens = tokenize("风险!!! 老人!!! (重要)")
        assert "风险" in tokens
        assert "老人" in tokens
        assert "重要" in tokens

    def test_empty_string(self):
        tokens = tokenize("")
        assert tokens == []

    def test_numbers_only(self):
        tokens = tokenize("海拔 3650 米")
        assert "3650" in tokens

    @pytest.mark.parametrize("text,expected_min", [
        ("高血压 心脏病 关节炎", 3),
        ("丽江 大理 香格里拉 昆明", 4),
        ("elderly senior traveler", 3),
        ("", 0),
    ])
    def test_token_count(self, text, expected_min):
        tokens = tokenize(text)
        assert len(tokens) >= expected_min


# ═════════════════════════════════════════════════════════════
# RetrievalResult
# ═════════════════════════════════════════════════════════════

class TestRetrievalResult:
    def test_defaults(self):
        r = RetrievalResult()
        assert r.chunk_id == ""
        assert r.chunk_text == ""
        assert r.score == 0.0
        assert r.meta == {}

    def test_with_data(self):
        r = RetrievalResult(
            chunk_id="chunk-001",
            chunk_text="高原地区老年人注意事项...",
            source_id="R001",
            source_type="regulation",
            dimension="medical",
            severity="critical",
            score=0.95,
            meta={"rule_id": "M001"},
        )
        assert r.chunk_id == "chunk-001"
        assert r.score == 0.95
        assert r.source_type == "regulation"
        assert r.meta["rule_id"] == "M001"

    def test_top_k_sorting(self):
        """验证按 score 降序排序."""
        results = [
            RetrievalResult(chunk_id="a", score=0.5),
            RetrievalResult(chunk_id="b", score=0.95),
            RetrievalResult(chunk_id="c", score=0.7),
        ]
        sorted_results = sorted(results, key=lambda r: r.score, reverse=True)
        assert sorted_results[0].chunk_id == "b"
        assert sorted_results[1].chunk_id == "c"
        assert sorted_results[2].chunk_id == "a"


# ═════════════════════════════════════════════════════════════
# BaseRetriever Interface
# ═════════════════════════════════════════════════════════════

class TestBaseRetriever:
    def test_has_retrieve_method(self):
        assert hasattr(BaseRetriever, "retrieve")

    def test_has_add_method(self):
        assert hasattr(BaseRetriever, "add")

    def test_has_build_index_method(self):
        assert hasattr(BaseRetriever, "build_index")

    def test_default_top_k(self):
        class MinimalRetriever(BaseRetriever):
            async def retrieve(self, query, top_k=None):
                return []

            async def add(self, chunk_id, text, metadata):
                pass

            async def build_index(self):
                pass

        r = MinimalRetriever()
        assert r.top_k == 5

    def test_custom_top_k(self):
        class MinimalRetriever(BaseRetriever):
            async def retrieve(self, query, top_k=None):
                return []

            async def add(self, chunk_id, text, metadata):
                pass

            async def build_index(self):
                pass

        r = MinimalRetriever(top_k=10)
        assert r.top_k == 10


# ═════════════════════════════════════════════════════════════
# BaseEmbedder Interface
# ═════════════════════════════════════════════════════════════

class TestEmbedderInterface:
    def test_conftest_mock_embedder(self, mock_embedder):
        """验证 conftest 中的 mock embedder 符合契约."""
        assert mock_embedder.model_name == "mock"
        assert mock_embedder.dimensions == 10

    @pytest.mark.asyncio
    async def test_mock_embedder_produces_unit_vectors(self, mock_embedder):
        """embed 返回的向量应为归一化单位向量."""
        vectors = await mock_embedder.embed(["test", "test2"])
        assert len(vectors) == 2
        for v in vectors:
            norm = math.sqrt(sum(x * x for x in v))
            assert abs(norm - 1.0) < 0.001

    @pytest.mark.asyncio
    async def test_mock_embedder_deterministic(self, mock_embedder):
        """相同输入产生相同向量."""
        v1 = await mock_embedder.embed_single("hello")
        v2 = await mock_embedder.embed_single("hello")
        assert v1 == v2

    @pytest.mark.asyncio
    async def test_mock_embedder_different_inputs_different_outputs(self, mock_embedder):
        """不同输入产生不同向量."""
        v1 = await mock_embedder.embed_single("hello")
        v2 = await mock_embedder.embed_single("world")
        assert v1 != v2


# ═════════════════════════════════════════════════════════════
# BaseReranker Interface
# ═════════════════════════════════════════════════════════════

class TestRerankerInterface:
    def test_has_rerank_method(self):
        from app.rag.reranker.base import BaseReranker
        assert hasattr(BaseReranker, "rerank")
