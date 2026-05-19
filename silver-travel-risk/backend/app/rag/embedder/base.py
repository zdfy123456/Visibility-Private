"""嵌入生成抽象基类."""

from abc import ABC, abstractmethod


class BaseEmbedder(ABC):
    """文本 → 向量嵌入."""

    def __init__(self, model_name: str = "text-embedding-v3", dimensions: int = 1024) -> None:
        self.model_name = model_name
        self.dimensions = dimensions

    @abstractmethod
    async def embed(self, texts: list[str]) -> list[list[float]]:
        """批量文本 → 向量列表."""
        ...

    @abstractmethod
    async def embed_single(self, text: str) -> list[float]:
        """单文本 → 向量."""
        ...
