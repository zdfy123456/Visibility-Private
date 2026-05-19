"""规则分块器单元测试 — 纯 Python，无 DB 依赖."""

import pytest

from app.rag.chunker.rule_chunker import RuleChunker


class TestRuleChunker:
    async def test_chunk_yaml_rules_count(self, sample_rules_yaml):
        chunker = RuleChunker(chunk_size=500, overlap=50)
        chunks = await chunker.chunk(sample_rules_yaml)

        assert len(chunks) >= 6

    async def test_chunk_kill_rules(self, sample_rules_yaml):
        chunker = RuleChunker()
        chunks = await chunker.chunk(sample_rules_yaml)

        kill_chunks = [c for c in chunks if c.source_type == "rule" and c.dimension == "kill"]
        assert len(kill_chunks) == 2
        assert kill_chunks[0].severity == "high"
        assert "K001" in kill_chunks[0].source_id

    async def test_chunk_dimension_rules(self, sample_rules_yaml):
        chunker = RuleChunker()
        chunks = await chunker.chunk(sample_rules_yaml)

        physical = [c for c in chunks if c.dimension == "physical" and c.source_type == "rule"]
        medical = [c for c in chunks if c.dimension == "medical" and c.source_type == "rule"]
        assert len(physical) == 1
        assert len(medical) == 1

    async def test_chunk_stacking_rules(self, sample_rules_yaml):
        chunker = RuleChunker()
        chunks = await chunker.chunk(sample_rules_yaml)

        stacking = [c for c in chunks if c.dimension == "stacking"]
        assert len(stacking) == 1
        assert stacking[0].severity == "high"
        assert "S001" in stacking[0].source_id

    async def test_chunk_fix_suggestions(self, sample_rules_yaml):
        chunker = RuleChunker()
        chunks = await chunker.chunk(sample_rules_yaml)

        fixes = [c for c in chunks if c.source_type == "fix_suggestion"]
        assert len(fixes) == 1
        assert "减少" in fixes[0].chunk_text

    async def test_chunk_metadata_fields(self, sample_rules_yaml):
        chunker = RuleChunker()
        chunks = await chunker.chunk(sample_rules_yaml)

        for chunk in chunks:
            assert chunk.source_id
            assert chunk.source_type
            assert chunk.chunk_text
            assert chunk.token_count > 0
            assert isinstance(chunk.meta, dict)

    async def test_chunk_dimension_correctness(self, sample_rules_yaml):
        chunker = RuleChunker()
        chunks = await chunker.chunk(sample_rules_yaml)

        kill = [c for c in chunks if c.dimension == "kill"]
        assert all(c.severity == "high" for c in kill)

    async def test_text_fallback_chunking(self):
        chunker = RuleChunker(chunk_size=200, overlap=30)
        long_text = (
            "这是一段很长的文本。" * 5 + "用于测试滑动窗口分块。\n" + "第二句话。" * 5
        )
        chunks = await chunker.chunk(long_text)
        assert len(chunks) > 0
        for chunk in chunks:
            assert len(chunk.chunk_text) <= 300  # 200 + overlap buffer

    async def test_estimate_tokens_chinese(self):
        chunker = RuleChunker()
        text = "测试文本用于估算token数量"
        tokens = chunker._estimate_tokens(text)
        assert tokens > 0
        assert tokens < len(text) * 2

    async def test_estimate_tokens_english(self):
        chunker = RuleChunker()
        text = "This is a test sentence for token estimation purposes."
        tokens = chunker._estimate_tokens(text)
        assert tokens > 0

    async def test_estimate_tokens_empty(self):
        chunker = RuleChunker()
        assert chunker._estimate_tokens("") == 0
        assert chunker._estimate_tokens("   ") == 0

    async def test_empty_text(self):
        chunker = RuleChunker()
        chunks = await chunker.chunk("")
        assert len(chunks) == 0

    async def test_chunk_to_dict(self, sample_rules_yaml):
        chunker = RuleChunker()
        chunks = await chunker.chunk(sample_rules_yaml)
        for chunk in chunks:
            d = chunk.to_dict()
            assert "chunk_index" in d
            assert "chunk_text" in d
            assert "source_id" in d
            assert "source_type" in d

    async def test_all_kill_rules_have_ids(self, sample_rules_yaml):
        chunker = RuleChunker()
        chunks = await chunker.chunk(sample_rules_yaml)
        for c in chunks:
            if c.dimension == "kill":
                assert c.source_id.startswith("K")

    async def test_dimension_zh_names(self, sample_rules_yaml):
        chunker = RuleChunker()
        chunks = await chunker.chunk(sample_rules_yaml)
        texts = " ".join(c.chunk_text for c in chunks)
        for zh in ["体力", "医疗"]:
            assert zh in texts


class TestChunkSerialization:
    async def test_roundtrip(self, sample_rules_yaml):
        chunker = RuleChunker()
        chunks = await chunker.chunk(sample_rules_yaml)
        for chunk in chunks:
            d = chunk.to_dict()
            assert d["chunk_text"] == chunk.chunk_text
            assert d["source_id"] == chunk.source_id
