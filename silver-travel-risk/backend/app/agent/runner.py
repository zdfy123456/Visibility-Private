"""Agent 编排器 — 顺序流水线执行模式."""

from app.agent.base import ToolResult
from app.agent.registry import ToolRegistry


class AgentRunner:
    def __init__(self, registry: ToolRegistry, tool_sequence: list[str]):
        self.registry = registry
        self.tool_sequence = tool_sequence

    async def run(self, **initial_context) -> list[ToolResult]:
        context = dict(initial_context)
        results: list[ToolResult] = []

        for tool_name in self.tool_sequence:
            tool = self.registry.get(tool_name)
            if tool is None:
                results.append(ToolResult(
                    success=False,
                    error=f"Tool '{tool_name}' not found in registry"
                ))
                break

            result = await tool.execute(**context)
            results.append(result)

            if not result.success:
                break

            if result.data:
                context.update(result.data if isinstance(result.data, dict) else {"data": result.data})

        return results
