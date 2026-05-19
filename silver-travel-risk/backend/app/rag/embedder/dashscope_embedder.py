"""DashScope 文本嵌入 — 通过 OpenAI 兼容 SDK 调用."""

from __future__ import annotations

from openai import AsyncOpenAI

from app.config import settings
from app.rag.embedder.base import BaseEmbedder


class DashScopeEmbedder(BaseEmbedder):
    """阿里云 DashScope text-embedding-v3.

    通过 OpenAI 兼容接口调用，复用项目现有 SDK。
    维度: 1024 (默认), 支持 512/768/1024/1536/2048。
    """

    ENDPOINT = "https://dashscope.aliyuncs.com/compatible-mode/v1"

    def __init__(
        self,
        model_name: str = "text-embedding-v3",
        dimensions: int = 1024,
        batch_size: int = 20,
    ) -> None:
        super().__init__(model_name, dimensions)
        self.batch_size = batch_size
        self._client: AsyncOpenAI | None = None

    @property
    def client(self) -> AsyncOpenAI:
        if self._client is None:
            self._client = AsyncOpenAI(
                api_key=settings.DASHSCOPE_API_KEY,
                base_url=self.ENDPOINT,
                timeout=30.0,
            )
        return self._client

    async def embed(self, texts: list[str]) -> list[list[float]]:
        if not texts:
            return []
        results: list[list[float]] = []
        for i in range(0, len(texts), self.batch_size):
            batch = texts[i : i + self.batch_size]
            results.extend(await self._embed_batch(batch))
        return results

    async def embed_single(self, text: str) -> list[float]:
        results = await self.embed([text])
        return results[0]

    async def _embed_batch(self, texts: list[str]) -> list[list[float]]:
        response = await self.client.embeddings.create(
            model=self.model_name,
            input=texts,
            dimensions=self.dimensions,
            encoding_format="float",
        )
        return [item.embedding for item in response.data]
