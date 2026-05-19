"""重排序抽象基类."""

from abc import ABC, abstractmethod

from app.rag.retriever.base import RetrievalResult


class BaseReranker(ABC):
    """检索结果重排序."""

    def __init__(self, top_k: int = 5) -> None:
        self.top_k = top_k

    @abstractmethod
    async def rerank(
        self, query: str, candidates: list[RetrievalResult]
    ) -> list[RetrievalResult]:
        """对候选集重排序，返回 Top-K."""
        ...
