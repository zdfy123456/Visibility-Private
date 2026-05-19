"""get_weather_history — 查询指定日期和位置的天气历史.

数据源: Open-Meteo Historical Weather API (免费, 无需 API key)
MCP Server: fetch
Fallback: 本地中国主要旅游城市月度气候表
Cache TTL: 604800s (7 天, 历史天气不变)
"""

from __future__ import annotations

from datetime import date

from app.mcp.schemas import WeatherRequest, WeatherResult

# 中国主要旅游城市月度平均气候 (temp°C, humidity%, wind_kmh, precip_mm, condition)
_MONTHLY_CLIMATE: dict[str, dict[int, tuple[float, float, float, float, str]]] = {
    "lijiang": {
        1: (8, 50, 10, 3, "晴"), 2: (10, 48, 12, 5, "晴"),
        3: (13, 50, 15, 10, "多云"), 4: (16, 55, 15, 15, "多云"),
        5: (19, 60, 12, 40, "多云"), 6: (21, 70, 10, 80, "雨"),
        7: (21, 75, 8, 120, "雨"), 8: (20, 78, 8, 110, "雨"),
        9: (18, 72, 10, 60, "多云"), 10: (15, 65, 12, 25, "晴"),
        11: (11, 55, 10, 8, "晴"), 12: (8, 52, 10, 3, "晴"),
    },
    "shangri-la": {
        1: (-2, 45, 15, 5, "晴"), 2: (0, 43, 18, 8, "晴"),
        3: (3, 45, 18, 15, "多云"), 4: (6, 50, 15, 20, "多云"),
        5: (10, 55, 12, 35, "多云"), 6: (13, 65, 10, 70, "雨"),
        7: (14, 70, 8, 100, "雨"), 8: (13, 72, 8, 90, "雨"),
        9: (11, 68, 10, 55, "多云"), 10: (7, 60, 12, 20, "晴"),
        11: (2, 50, 12, 8, "晴"), 12: (-1, 48, 12, 3, "晴"),
    },
    "lhasa": {
        1: (-2, 28, 12, 1, "晴"), 2: (1, 25, 15, 2, "晴"),
        3: (5, 25, 15, 3, "晴"), 4: (8, 28, 15, 5, "多云"),
        5: (12, 30, 12, 15, "多云"), 6: (16, 35, 10, 35, "雨"),
        7: (16, 45, 8, 60, "雨"), 8: (15, 45, 8, 55, "雨"),
        9: (13, 40, 10, 30, "多云"), 10: (8, 32, 12, 5, "晴"),
        11: (2, 28, 12, 1, "晴"), 12: (-1, 28, 10, 1, "晴"),
    },
    "sanya": {
        1: (22, 78, 12, 10, "多云"), 2: (23, 80, 12, 15, "多云"),
        3: (25, 82, 12, 20, "多云"), 4: (27, 82, 10, 35, "多云"),
        5: (29, 83, 10, 60, "雨"), 6: (30, 83, 8, 90, "雨"),
        7: (30, 82, 8, 80, "雨"), 8: (29, 83, 8, 100, "雨"),
        9: (28, 82, 10, 120, "雨"), 10: (26, 78, 12, 60, "多云"),
        11: (24, 76, 12, 20, "多云"), 12: (22, 75, 12, 10, "多云"),
    },
    "beijing": {
        1: (-3, 45, 15, 3, "晴"), 2: (0, 42, 15, 5, "多云"),
        3: (7, 40, 15, 10, "多云"), 4: (15, 42, 15, 20, "多云"),
        5: (21, 45, 12, 35, "多云"), 6: (26, 55, 10, 70, "雨"),
        7: (28, 70, 8, 120, "雨"), 8: (27, 72, 8, 100, "雨"),
        9: (22, 60, 10, 40, "晴"), 10: (14, 52, 12, 15, "晴"),
        11: (5, 48, 15, 8, "晴"), 12: (-1, 48, 15, 3, "雪"),
    },
}

_LOCATION_KEYWORDS: dict[str, str] = {
    "丽江": "lijiang", "大理": "dali", "香格里拉": "shangri-la",
    "昆明": "kunming", "西双版纳": "xishuangbanna",
    "拉萨": "lhasa", "纳木错": "lhasa",
    "成都": "chengdu", "九寨沟": "jiuzhaigou", "稻城": "daocheng",
    "北京": "beijing", "西安": "xi_an", "上海": "shanghai",
    "三亚": "sanya", "海口": "haikou", "万宁": "wanning",
    "杭州": "hangzhou", "厦门": "xiamen", "桂林": "guilin",
    "张家界": "zhangjiajie", "黄山": "huangshan", "泰山": "taishan",
    "乌鲁木齐": "urumqi", "喀什": "kashgar",
}

# 风险标签映射
_RISK_TAGS: dict[str, list[str]] = {
    "雨": ["路面湿滑", "能见度降低"],
    "雪": ["路面结冰", "低温风险"],
    "晴": [],
    "多云": [],
}

# 温度风险阈值
_TEMP_HIGH_THRESHOLD = 35.0
_TEMP_LOW_THRESHOLD = 5.0
_HUMIDITY_HIGH_THRESHOLD = 85.0
_WIND_HIGH_THRESHOLD = 30.0


async def get_weather_history(
    router=None,
    lat: float = 0.0,
    lng: float = 0.0,
    date_str: str = "",
    location_hint: str = "",
) -> WeatherResult:
    """查询历史天气数据.

    调用链: MCP fetch → Open-Meteo Historical Weather API
    失败时降级到本地月度气候表.
    """
    # 1. 优先 MCP fetch
    if router is not None:
        try:
            url = (
                f"https://archive-api.open-meteo.com/v1/archive"
                f"?latitude={lat}&longitude={lng}"
                f"&start_date={date_str}&end_date={date_str}"
                f"&daily=temperature_2m_mean,relative_humidity_2m_mean,"
                f"wind_speed_10m_max,precipitation_sum,weather_code"
            )
            from app.mcp.client import MCPCallResult
            result: MCPCallResult = await router.call(
                server_name="fetch",
                tool_name="fetch",
                arguments={"url": url, "maxLength": 10000},
            )
            if result.success and isinstance(result.data, dict):
                daily = result.data.get("daily", {})
                if daily:
                    temp = (daily.get("temperature_2m_mean") or [None])[0]
                    hum = (daily.get("relative_humidity_2m_mean") or [None])[0]
                    wind = (daily.get("wind_speed_10m_max") or [None])[0]
                    precip = (daily.get("precipitation_sum") or [None])[0]
                    risk_tags = []
                    if temp is not None and temp > _TEMP_HIGH_THRESHOLD:
                        risk_tags.append("高温风险")
                    if temp is not None and temp < _TEMP_LOW_THRESHOLD:
                        risk_tags.append("低温风险")
                    if wind is not None and wind > _WIND_HIGH_THRESHOLD:
                        risk_tags.append("大风风险")
                    return WeatherResult(
                        success=True,
                        temperature_celsius=float(temp) if temp is not None else None,
                        humidity_pct=float(hum) if hum is not None else None,
                        wind_speed_kmh=float(wind) if wind is not None else None,
                        precipitation_mm=float(precip) if precip is not None else None,
                        weather_condition="historical",
                        data_source="api",
                        risk_tags=risk_tags,
                    )
        except Exception:
            pass

    # 2. 降级: 地理位置关键词匹配月度气候
    city_key = _resolve_city(lat, lng, location_hint)
    if city_key and city_key in _MONTHLY_CLIMATE:
        try:
            d = date.fromisoformat(date_str)
            month = d.month
        except (ValueError, TypeError):
            month = 6  # 默认 6 月

        month_data = _MONTHLY_CLIMATE[city_key].get(
            month, _MONTHLY_CLIMATE[city_key].get(6, (20, 60, 10, 0, "未知"))
        )
        temp, hum, wind, precip, condition = month_data
        risk_tags = list(_RISK_TAGS.get(condition, []))
        if temp < _TEMP_LOW_THRESHOLD:
            risk_tags.append("低温风险")
        if temp > _TEMP_HIGH_THRESHOLD:
            risk_tags.append("高温风险")
        if hum > _HUMIDITY_HIGH_THRESHOLD:
            risk_tags.append("高湿风险")
        if wind > _WIND_HIGH_THRESHOLD:
            risk_tags.append("大风风险")

        return WeatherResult(
            success=True,
            temperature_celsius=temp,
            humidity_pct=hum,
            wind_speed_kmh=wind,
            precipitation_mm=precip,
            weather_condition=condition,
            data_source="fallback",
            risk_tags=risk_tags,
        )

    return WeatherResult(
        success=False,
        error=f"未找到天气数据 (lat={lat}, lng={lng}, date={date_str})",
    )


def _resolve_city(lat: float, lng: float, hint: str) -> str | None:
    """根据经纬度或名称提示解析城市 key."""
    if hint:
        for kw, city in _LOCATION_KEYWORDS.items():
            if kw in hint:
                return city
    # 按最近已知城市匹配
    city_coords = {
        "lijiang": (26.88, 100.23),
        "lhasa": (29.65, 91.10),
        "sanya": (18.25, 109.50),
        "beijing": (39.90, 116.40),
        "shangri-la": (27.83, 99.70),
    }
    best, best_dist = None, float("inf")
    for city, (clat, clng) in city_coords.items():
        dist = (clat - lat) ** 2 + (clng - lng) ** 2
        if dist < best_dist:
            best, best_dist = city, dist
    if best and best_dist < 25.0:
        return best
    return None
