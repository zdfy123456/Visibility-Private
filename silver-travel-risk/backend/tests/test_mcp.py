"""MCP 工具系统单元测试 — altitude fallback, registry, config."""

from unittest.mock import AsyncMock, MagicMock

import pytest

from app.agent.base import ToolResult
from app.mcp.schemas import AltitudeRequest, AltitudeResult
from app.mcp.tools.altitude import (
    FALLBACK_ALTITUDES,
    LOCATION_ALTITUDES,
    get_altitude,
)
from app.mcp.tools.weather import get_weather_history, WeatherResult
from app.mcp.tools.hospital import find_nearest_hospital, HospitalResult
from app.mcp.registry import MCPBridgeTool, MCPToolRegistry
from app.mcp.config import MCPServerConfig, MCPConfig, load_config as load_mcp_config


# ═════════════════════════════════════════════════════════════
# Altitude
# ═════════════════════════════════════════════════════════════

class TestAltitudeFallback:
    @pytest.mark.asyncio
    async def test_exact_coordinate_match(self):
        """精确经纬度匹配 (丽江)."""
        result = await get_altitude(router=None, lat=26.88, lng=100.23)
        assert result.success is True
        assert result.elevation_meters == 2418
        assert result.data_source == "fallback"

    @pytest.mark.asyncio
    async def test_approximate_match(self):
        """近似经纬度匹配 (距丽江 ~1°)."""
        result = await get_altitude(router=None, lat=26.5, lng=100.5)
        assert result.success is True
        assert result.data_source == "fallback"
        assert "近似匹配" in result.resolution

    @pytest.mark.asyncio
    async def test_no_match(self):
        """无匹配经纬度返回错误."""
        result = await get_altitude(router=None, lat=-33.87, lng=151.21)  # Sydney
        assert result.success is False
        assert result.error

    def test_key_locations_present(self):
        """验证关键旅游目的地在回退表中."""
        assert FALLBACK_ALTITUDES["lhasa"] == 3650
        assert FALLBACK_ALTITUDES["shangri-la"] == 3459
        assert FALLBACK_ALTITUDES["lijiang"] == 2418

    def test_location_altitudes_count(self):
        """LOCATION_ALTITUDES 至少有 10 个中国主要目的地."""
        assert len(LOCATION_ALTITUDES) >= 10


class TestAltitudeWithRouter:
    @pytest.mark.asyncio
    async def test_api_success_takes_priority(self):
        """MCP fetch 成功时使用 API 数据."""
        mock_router = AsyncMock()
        mock_router.call = AsyncMock(return_value=MagicMock(
            success=True,
            data={"elevation": [123.45]},
            server_name="fetch",
            tool_name="fetch",
            duration_ms=100.0,
        ))
        result = await get_altitude(router=mock_router, lat=26.88, lng=100.23)
        assert result.success is True
        assert result.elevation_meters == 123.45
        assert result.data_source == "api"

    @pytest.mark.asyncio
    async def test_api_fails_fallback_to_local(self):
        """MCP fetch 失败时回退到本地表."""
        mock_router = AsyncMock()
        mock_router.call = AsyncMock(side_effect=Exception("network error"))
        result = await get_altitude(router=mock_router, lat=26.88, lng=100.23)
        assert result.success is True
        assert result.elevation_meters == 2418
        assert result.data_source == "fallback"


# ═════════════════════════════════════════════════════════════
# Weather
# ═════════════════════════════════════════════════════════════

class TestWeatherFallback:
    @pytest.mark.asyncio
    async def test_no_router_returns_fallback(self):
        """无路由时返回本地气候表数据."""
        result = await get_weather_history(router=None, lat=26.88, lng=100.23,
                                           date_str="2026-05-01")
        assert isinstance(result, WeatherResult)
        assert result.success is True
        assert result.data_source == "fallback"

    @pytest.mark.asyncio
    async def test_api_fails_returns_fallback(self):
        mock_router = AsyncMock()
        mock_router.call = AsyncMock(side_effect=Exception("network error"))
        result = await get_weather_history(router=mock_router, lat=26.88, lng=100.23,
                                           date_str="2026-05-01")
        assert result.success is True
        assert result.data_source == "fallback"


# ═════════════════════════════════════════════════════════════
# Hospital
# ═════════════════════════════════════════════════════════════

class TestHospitalFallback:
    @pytest.mark.asyncio
    async def test_no_router_returns_fallback(self):
        result = await find_nearest_hospital(router=None, lat=26.88, lng=100.23)
        assert isinstance(result, HospitalResult)
        assert result.success is True
        assert result.data_source == "fallback"

    @pytest.mark.asyncio
    async def test_api_fails_returns_fallback(self):
        mock_router = AsyncMock()
        mock_router.call = AsyncMock(side_effect=Exception("network error"))
        result = await find_nearest_hospital(router=mock_router, lat=26.88, lng=100.23)
        assert result.success is True
        assert result.data_source == "fallback"


# ═════════════════════════════════════════════════════════════
# MCP Config
# ═════════════════════════════════════════════════════════════

class TestMCPConfig:
    def test_server_config_defaults(self):
        config = MCPServerConfig(name="test", command="npx")
        assert config.name == "test"
        assert config.command == "npx"
        assert config.timeout == 30.0
        assert config.enabled is True

    def test_server_config_full(self):
        config = MCPServerConfig(
            name="fetch", command="npx",
            args=["-y", "@modelcontextprotocol/server-fetch"],
            timeout=15.0, startup_timeout=10.0,
            enabled=False, description="HTTP fetch server",
        )
        assert config.args == ["-y", "@modelcontextprotocol/server-fetch"]
        assert config.full_command == ["npx", "-y", "@modelcontextprotocol/server-fetch"]
        assert config.enabled is False

    def test_load_config_returns_mcp_config(self):
        config = load_mcp_config()
        assert isinstance(config, MCPConfig)
        assert len(config.servers) >= 1
        assert all(isinstance(s, MCPServerConfig) for s in config.servers)

    def test_config_has_cache_params(self):
        config = load_mcp_config()
        assert config.cache_enabled is True
        assert config.cache_ttl_seconds > 0
        assert config.fallback_enabled is True


# ═════════════════════════════════════════════════════════════
# MCPBridgeTool
# ═════════════════════════════════════════════════════════════

class TestMCPBridgeTool:
    @pytest.mark.asyncio
    async def test_execute_delegates_to_router(self):
        mock_router = AsyncMock()
        mock_router.call = AsyncMock(return_value=MagicMock(
            success=True,
            data={"result": 42},
            error="",
            server_name="srv",
            tool_name="tool",
            duration_ms=100.0,
        ))
        tool = MCPBridgeTool(
            name="test_tool",
            description="A test tool",
            input_schema={"type": "object"},
            server_name="srv",
            tool_name="tool",
            router=mock_router,
        )
        result = await tool.execute(param1="value1")
        assert result.success is True
        assert result.data == {"result": 42}
        assert result.metadata["duration_ms"] == 100.0

    @pytest.mark.asyncio
    async def test_execute_error(self):
        mock_router = AsyncMock()
        mock_router.call = AsyncMock(return_value=MagicMock(
            success=False,
            data=None,
            error="connection refused",
            server_name="srv",
            tool_name="tool",
            duration_ms=0,
        ))
        tool = MCPBridgeTool(
            name="failing_tool",
            description="A failing tool",
            input_schema={},
            server_name="srv",
            tool_name="tool",
            router=mock_router,
        )
        result = await tool.execute()
        assert result.success is False
        assert "connection refused" in str(result.error)


# ═════════════════════════════════════════════════════════════
# MCPToolRegistry (不需要 MCPClient — 用 MagicMock)
# ═════════════════════════════════════════════════════════════

class TestMCPToolRegistry:
    @pytest.mark.asyncio
    async def test_get_nonexistent(self):
        registry = MCPToolRegistry(clients={}, router=MagicMock())
        assert registry.get("nonexistent") is None

    def test_iter_tools_empty(self):
        registry = MCPToolRegistry(clients={}, router=MagicMock())
        assert list(registry.iter_tools()) == []
