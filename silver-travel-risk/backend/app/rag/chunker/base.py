"""分块抽象基类."""

from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Any


@dataclass
class Chunk:
    """通用分块数据结构."""

    chunk_index: int
    chunk_text: str
    token_count: int = 0
    source_id: str = ""
    source_type: str = "rule"
    source_version: str = "1.0"
    dimension: str | None = None
    severity: str | None = None
    meta: dict[str, Any] = field(default_factory=dict)

    def to_dict(self) -> dict[str, Any]:
        return {
            "chunk_index": self.chunk_index,
            "chunk_text": self.chunk_text,
            "token_count": self.token_count,
            "source_id": self.source_id,
            "source_type": self.source_type,
            "source_version": self.source_version,
            "dimension": self.dimension,
            "severity": self.severity,
            "meta": self.meta,
        }


class BaseChunker(ABC):
    """分块策略抽象基类."""

    def __init__(self, chunk_size: int = 500, overlap: int = 50) -> None:
        self.chunk_size = chunk_size
        self.overlap = overlap

    @abstractmethod
    async def chunk(self, text: str, metadata: dict[str, Any] | None = None) -> list[Chunk]:
        """将文本分块，返回 Chunk 列表."""
        ...

    def _estimate_tokens(self, text: str) -> int:
        """粗略估值: 中文 ~1.5 字/token, 英文 ~0.75 词/token."""
        stripped = text.strip()
        if not stripped:
            return 0
        chinese_chars = sum(1 for c in stripped if "一" <= c <= "鿿")
        other_chars = len(stripped) - chinese_chars
        return int(chinese_chars / 1.5 + other_chars / 3.5)
