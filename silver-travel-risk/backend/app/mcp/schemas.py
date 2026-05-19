"""MCP Tool 结构化的输入/输出 Schema — Pydantic 模型."""

from __future__ import annotations

from typing import Any

from pydantic import BaseModel, Field


# ═══════════════════════════════════════════════════════════════
# 通用
# ═══════════════════════════════════════════════════════════════

class MCPToolInput(BaseModel):
    """MCP 工具调用请求 (JSON-RPC)."""

    server: str                     # MCP server 名称
    tool: str                       # 工具名称
    arguments: dict[str, Any] = Field(default_factory=dict)


class GeoCoordinate(BaseModel):
    """经纬度."""

    lat: float = Field(..., ge=-90, le=90)
    lng: float = Field(..., ge=-180, le=180)


# ═══════════════════════════════════════════════════════════════
# get_altitude
# ═══════════════════════════════════════════════════════════════

class AltitudeRequest(BaseModel):
    """海拔查询请求."""

    lat: float = Field(..., ge=-90, le=90, description="纬度")
    lng: float = Field(..., ge=-180, le=180, description="经度")


class AltitudeResult(BaseModel):
    """海拔查询结果."""

    success: bool
    elevation_meters: float | None = None
    data_source: str = "unknown"     # "api" | "cache" | "fallback"
    resolution: str = "unknown"      # 数据精度
    error: str | None = None


# ═══════════════════════════════════════════════════════════════
# get_weather_history
# ═══════════════════════════════════════════════════════════════

class WeatherRequest(BaseModel):
    """天气历史查询请求."""

    lat: float = Field(..., ge=-90, le=90)
    lng: float = Field(..., ge=-180, le=180)
    date: str = Field(..., description="日期 YYYY-MM-DD")


class WeatherResult(BaseModel):
    """天气历史查询结果."""

    success: bool
    temperature_celsius: float | None = None
    humidity_pct: float | None = None
    wind_speed_kmh: float | None = None
    precipitation_mm: float | None = None
    weather_condition: str = "unknown"
    data_source: str = "unknown"
    risk_tags: list[str] = Field(default_factory=list)
    error: str | None = None


# ═══════════════════════════════════════════════════════════════
# find_nearest_hospital
# ═══════════════════════════════════════════════════════════════

class HospitalRequest(BaseModel):
    """医院查询请求."""

    lat: float = Field(..., ge=-90, le=90)
    lng: float = Field(..., ge=-180, le=180)
    radius_km: float = Field(default=50.0, ge=1, le=200)


class HospitalInfo(BaseModel):
    """医院信息."""

    name: str
    address: str = ""
    lat: float
    lng: float
    distance_km: float
    phone: str = ""
    emergency: bool = False
    level: str = ""                 # 三级甲等 / 二级 / etc.


class HospitalResult(BaseModel):
    """医院查询结果."""

    success: bool
    hospitals: list[HospitalInfo] = Field(default_factory=list)
    data_source: str = "unknown"
    error: str | None = None
