"""LLM Cross-Encoder 重排序 — 用 Qwen 做逐条相关性打分."""

from __future__ import annotations

import asyncio

from openai import AsyncOpenAI

from app.config import settings
from app.rag.reranker.base import BaseReranker
from app.rag.retriever.base import RetrievalResult


RERANK_PROMPT = """评估以下文档与查询的相关性。
查询: {query}
文档: {document}

仅返回 0 到 1 之间的一个数字，表示相关程度:
- 1.0: 完全相关，直接回答问题
- 0.5: 部分相关，提供背景信息
- 0.0: 不相关

仅返回数字:"""


class LLMCrossEncoder(BaseReranker):
    """用 LLM 对 (query, chunk) 逐对打分.

    适合规则库规模 (~40 chunks)；大规模用 Cross-Encoder 模型。
    """

    ENDPOINT = "https://dashscope.aliyuncs.com/compatible-mode/v1"

    def __init__(
        self,
        top_k: int = 5,
        model_name: str = "qwen-turbo",
        concurrency: int = 5,
    ) -> None:
        super().__init__(top_k)
        self.model_name = model_name
        self.concurrency = concurrency
        self._client: AsyncOpenAI | None = None

    @property
    def client(self) -> AsyncOpenAI:
        if self._client is None:
            self._client = AsyncOpenAI(
                api_key=settings.DASHSCOPE_API_KEY,
                base_url=self.ENDPOINT,
                timeout=15.0,
            )
        return self._client

    async def rerank(
        self, query: str, candidates: list[RetrievalResult]
    ) -> list[RetrievalResult]:
        if not candidates:
            return []

        semaphore = asyncio.Semaphore(self.concurrency)

        async def score_one(candidate: RetrievalResult) -> tuple[RetrievalResult, float]:
            async with semaphore:
                prompt = RERANK_PROMPT.format(
                    query=query, document=candidate.chunk_text[:1500]
                )
                try:
                    response = await self.client.chat.completions.create(
                        model=self.model_name,
                        messages=[{"role": "user", "content": prompt}],
                        max_tokens=10,
                        temperature=0.0,
                    )
                    raw = response.choices[0].message.content.strip()
                    score = float(raw)
                except (ValueError, Exception):
                    score = candidate.score
                return candidate, max(0.0, min(1.0, score))

        tasks = [score_one(c) for c in candidates]
        scored = await asyncio.gather(*tasks)
        scored.sort(key=lambda x: x[1], reverse=True)

        return [
            RetrievalResult(
                chunk_id=c.chunk_id,
                chunk_text=c.chunk_text,
                source_id=c.source_id,
                source_type=c.source_type,
                dimension=c.dimension,
                severity=c.severity,
                score=round(s, 4),
                meta=c.meta,
            )
            for c, s in scored[: self.top_k]
        ]
