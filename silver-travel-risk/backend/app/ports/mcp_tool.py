"""MCP tool port."""

from typing import Any, Protocol


class MCPToolPort(Protocol):
    name: str

    async def execute(self, **kwargs: Any):
        ...

