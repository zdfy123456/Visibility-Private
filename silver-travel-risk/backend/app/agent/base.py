"""Agent 工具基类 — 所有工具遵循统一接口."""

from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Any, ClassVar


@dataclass
class ToolResult:
    success: bool
    data: Any = None
    error: str | None = None
    metadata: dict = field(default_factory=dict)


class BaseTool(ABC):
    name: str = ""
    description: str = ""
    input_schema: ClassVar[dict[str, Any]] = {}

    @abstractmethod
    async def execute(self, **kwargs) -> ToolResult:
        ...
