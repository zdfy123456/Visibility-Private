"""Agent 编排器 — 顺序流水线执行模式 (含超时保护)."""

import asyncio

from app.agent.base import ToolResult
from app.agent.registry import ToolRegistry


class AgentRunner:
    def __init__(self, registry: ToolRegistry, tool_sequence: list[str],
                 default_timeout: float = 60.0):
        self.registry = registry
        self.tool_sequence = tool_sequence
        self.default_timeout = default_timeout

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

            timeout = getattr(tool, "timeout_seconds", self.default_timeout)
            try:
                result = await asyncio.wait_for(
                    tool.execute(**context), timeout=timeout
                )
            except asyncio.TimeoutError:
                result = ToolResult(
                    success=False,
                    error=f"Tool '{tool_name}' timed out after {timeout}s"
                )
            results.append(result)

            if not result.success:
                break

            if result.data and isinstance(result.data, dict):
                context.update(result.data)

        return results
