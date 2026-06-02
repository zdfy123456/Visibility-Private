"""AgentRunner 单元测试."""

import pytest

from app.agent.base import BaseTool, ToolResult
from app.agent.registry import ToolRegistry
from app.agent.runner import AgentRunner


class MockTool(BaseTool):
    name = "mock_tool"
    description = "测试工具"

    async def execute(self, **kwargs) -> ToolResult:
        return ToolResult(success=True, data={"result": "ok"})


class FailingTool(BaseTool):
    name = "failing_tool"
    description = "会失败的工具"

    async def execute(self, **kwargs) -> ToolResult:
        return ToolResult(success=False, error="expected failure")


class TestAgentRunner:
    @pytest.mark.asyncio
    async def test_run_tool_sequence(self):
        registry = ToolRegistry()
        registry.register(MockTool())
        runner = AgentRunner(registry, ["mock_tool"])
        results = await runner.run()
        assert len(results) == 1
        assert results[0].success

    @pytest.mark.asyncio
    async def test_stops_on_failure(self):
        registry = ToolRegistry()
        registry.register(FailingTool())
        registry.register(MockTool())
        runner = AgentRunner(registry, ["failing_tool", "mock_tool"])
        results = await runner.run()
        assert len(results) == 1
        assert not results[0].success
