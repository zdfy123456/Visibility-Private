"""检索抽象基类."""

from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Any


@dataclass
class RetrievalResult:
    """单条检索结果."""

    chunk_id: str = ""
    chunk_text: str = ""
    source_id: str = ""
    source_type: str = ""
    dimension: str | None = None
    severity: str | None = None
    score: float = 0.0
    meta: dict[str, Any] = field(default_factory=dict)


class BaseRetriever(ABC):
    """检索器抽象基类."""

    def __init__(self, top_k: int = 5) -> None:
        self.top_k = top_k

    @abstractmethod
    async def retrieve(self, query: str, top_k: int | None = None) -> list[RetrievalResult]:
        """查询 → Top-K 结果."""
        ...

    @abstractmethod
    async def add(self, chunk_id: str, text: str, metadata: dict[str, Any]) -> None:
        """添加文档到索引."""
        ...

    @abstractmethod
    async def build_index(self) -> None:
        """构建/重建索引."""
        ...
