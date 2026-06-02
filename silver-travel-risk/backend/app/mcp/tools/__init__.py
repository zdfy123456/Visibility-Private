"""MCP 业务工具 — 基于 MCPRouter 的高层封装.

每个工具包含:
  - Pydantic Schema (结构化输入/输出)
  - 路由调用 (MCPRouter.call)
  - Fallback 数据 (本地 JSON, 降级时自动加载)
"""

from app.mcp.schemas import (
    AltitudeRequest,
    AltitudeResult,
    HospitalRequest,
    HospitalResult,
    WeatherRequest,
    WeatherResult,
)
from app.mcp.tools.altitude import get_altitude
from app.mcp.tools.hospital import find_nearest_hospital
from app.mcp.tools.weather import get_weather_history

__all__ = [
    "get_altitude",
    "AltitudeRequest",
    "AltitudeResult",
    "get_weather_history",
    "WeatherRequest",
    "WeatherResult",
    "find_nearest_hospital",
    "HospitalRequest",
    "HospitalResult",
]
