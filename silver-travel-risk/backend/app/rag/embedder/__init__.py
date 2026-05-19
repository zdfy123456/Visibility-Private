"""嵌入生成模块."""

from app.rag.embedder.base import BaseEmbedder
from app.rag.embedder.dashscope_embedder import DashScopeEmbedder

__all__ = ["BaseEmbedder", "DashScopeEmbedder"]
