"""get_altitude — 查询指定经纬度的海拔高度.

数据源: Open-Meteo Elevation API (免费, 无需 API key)
MCP Server: fetch
Fallback: 本地中国主要旅游城市海拔表
Cache TTL: 86400s (海拔数据极少变化)
"""

from __future__ import annotations

from app.mcp.schemas import AltitudeRequest, AltitudeResult

FALLBACK_ALTITUDES: dict[str, float] = {
    # 云南
    "lijiang": 2418, "dali": 1976, "shangri-la": 3459, "kunming": 1891,
    "xishuangbanna": 550,
    # 四川
    "chengdu": 500, "jiuzhaigou": 2000, "huanglong": 3500, "daocheng": 3750,
    "emeishan": 3099, "kangding": 2560,
    # 西藏
    "lhasa": 3650, "namtso": 4718, "everest_bc": 5200,
    # 新疆
    "urumqi": 800, "kashgar": 1289, "tianchi": 1910,
    # 其他
    "beijing": 43, "shanghai": 4, "guilin": 153, "zhangjiajie": 338,
    "sanya": 2, "hangzhou": 10, "xiamen": 63, "xi_an": 400,
    "huangshan": 1864, "taishan": 1545, "wudalianchi": 280,
    # 海南
    "haikou": 15, "wanning": 8,
    # 广西
    "yangshuo": 130,
    # 青海
    "xining": 2275, "qinghai_lake": 3260,
}

# 中国热门旅游目的地经纬度 → 海拔
LOCATION_ALTITUDES: dict[tuple[float, float], float] = {
    # (lat, lng): elevation_m
    (26.88, 100.23): 2418,   # 丽江
    (25.61, 100.27): 1976,   # 大理
    (27.83, 99.70): 3459,    # 香格里拉
    (25.04, 102.70): 1891,   # 昆明
    (30.57, 104.07): 500,    # 成都
    (29.65, 91.10): 3650,    # 拉萨
    (39.90, 116.40): 43,     # 北京
    (31.23, 121.47): 4,      # 上海
    (18.25, 109.50): 2,      # 三亚
    (30.27, 120.15): 10,     # 杭州
    (24.48, 118.08): 63,     # 厦门
    (34.26, 108.95): 400,    # 西安
    (25.27, 110.28): 338,    # 张家界
    (30.13, 118.17): 1864,   # 黄山
    (36.25, 117.13): 1545,   # 泰山
}


async def get_altitude(
    router=None,
    lat: float = 0.0,
    lng: float = 0.0,
) -> AltitudeResult:
    """查询经纬度海拔高度.

    调用链: MCP fetch → Open-Meteo API → 结构化输出
    失败时降级到本地海拔表.
    """
    # 1. 优先 MCP fetch
    if router is not None:
        try:
            from app.mcp.client import MCPCallResult
            result: MCPCallResult = await router.call(
                server_name="fetch",
                tool_name="fetch",
                arguments={
                    "url": f"https://api.open-meteo.com/v1/elevation?latitude={lat}&longitude={lng}",
                    "maxLength": 5000,
                },
            )
            if result.success and isinstance(result.data, dict):
                elevation = result.data.get("elevation")
                if elevation is not None and isinstance(elevation, (int, float, list)):
                    if isinstance(elevation, list) and len(elevation) > 0:
                        elevation = float(elevation[0])
                    return AltitudeResult(
                        success=True,
                        elevation_meters=float(elevation),
                        data_source="api",
                        resolution="90m",
                    )
        except Exception:
            pass

    # 2. 精确经纬度匹配
    key = (round(lat, 2), round(lng, 2))
    if key in LOCATION_ALTITUDES:
        return AltitudeResult(
            success=True,
            elevation_meters=LOCATION_ALTITUDES[key],
            data_source="fallback",
            resolution="精确匹配",
        )

    # 3. 模糊匹配 (找最近已知点)
    if LOCATION_ALTITUDES:
        nearest = min(
            LOCATION_ALTITUDES.items(),
            key=lambda kv: (kv[0][0] - lat) ** 2 + (kv[0][1] - lng) ** 2,
        )
        dist = ((nearest[0][0] - lat) ** 2 + (nearest[0][1] - lng) ** 2) ** 0.5
        if dist < 2.0:  # ~200km 范围内视为有效
            return AltitudeResult(
                success=True,
                elevation_meters=nearest[1],
                data_source="fallback",
                resolution=f"近似匹配 (距离 ~{dist:.0f}°)",
            )

    return AltitudeResult(
        success=False,
        error=f"未找到海拔数据 (lat={lat}, lng={lng})",
    )
