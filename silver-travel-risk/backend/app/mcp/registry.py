"""MCP Tool Registry — 桥接 MCP tools → BaseTool 接口.

将 MCP server 上的工具注册为符合 app.agent.base.BaseTool 接口的工具,
使其可被现有的 AgentRunner / LangGraph Orchestrator 使用.
"""

from __future__ import annotations

from collections.abc import Iterator
from typing import Any

from app.agent.base import BaseTool, ToolResult
from app.core.logging import get_logger
from app.mcp.client import MCPClient
from app.mcp.router import MCPRouter

logger = get_logger(__name__)


class MCPBridgeTool(BaseTool):
    """MCP 工具 → BaseTool 适配器.

    将单个 MCP tool 包装为 BaseTool 接口, 通过 MCPRouter 调用.
    """

    def __init__(
        self,
        name: str,
        description: str,
        input_schema: dict[str, Any],
        server_name: str,
        tool_name: str,
        router: MCPRouter,
    ) -> None:
        self.name = name
        self.description = description
        self.__dict__["input_schema"] = input_schema
        self._server_name = server_name
        self._tool_name = tool_name
        self._router = router

    async def execute(self, **kwargs: Any) -> ToolResult:
        result = await self._router.call(
            server_name=self._server_name,
            tool_name=self._tool_name,
            arguments=kwargs,
        )
        return ToolResult(
            success=result.success,
            data=result.data,
            error=result.error,
            metadata={
                "server": result.server_name,
                "tool": result.tool_name,
                "duration_ms": result.duration_ms,
            },
        )


class MCPToolRegistry:
    """MCP 工具注册中心.

    聚合多个 MCP server, 将所有可用工具注册为 BaseTool 接口.

    用法:
        registry = MCPToolRegistry(clients, router)
        await registry.discover_and_register()
        tool = registry.get("get_altitude")
        result = await tool.execute(lat=39.9, lng=116.4)
    """

    def __init__(
        self,
        clients: dict[str, MCPClient],
        router: MCPRouter,
    ) -> None:
        self._clients = clients
        self._router = router
        self._tools: dict[str, MCPBridgeTool] = {}

    async def discover_and_register(self) -> int:
        """从所有 MCP server 发现工具并注册."""
        count = 0
        for server_name, client in self._clients.items():
            tools = await client.list_tools()
            for tool in tools:
                # 工具名冲突: server_name 优先
                bridge_name = tool.name
                if bridge_name in self._tools:
                    logger.warning(
                        "mcp_tool_name_conflict",
                        name=bridge_name,
                        existing=self._tools[bridge_name]._server_name,
                        new=server_name,
                    )
                    bridge_name = f"{server_name}.{tool.name}"

                self._tools[bridge_name] = MCPBridgeTool(
                    name=bridge_name,
                    description=tool.description,
                    input_schema=tool.input_schema,
                    server_name=server_name,
                    tool_name=tool.name,
                    router=self._router,
                )
                count += 1

        logger.info("mcp_registry_loaded", tools=count, servers=list(self._clients.keys()))
        return count

    def get(self, name: str) -> MCPBridgeTool | None:
        return self._tools.get(name)

    def list_tools(self) -> list[str]:
        return list(self._tools.keys())

    def iter_tools(self) -> Iterator[MCPBridgeTool]:
        yield from self._tools.values()
