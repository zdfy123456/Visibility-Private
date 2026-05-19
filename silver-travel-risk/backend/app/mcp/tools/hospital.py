"""find_nearest_hospital — 查询指定经纬度附近的医院.

数据源: 高德地图周边搜索 API (需 key) / Nominatim (免费, 需 rate-limit)
MCP Server: fetch
Fallback: 本地中国主要旅游城市医院表
Cache TTL: 2592000s (30 天, 医院数据变化缓慢)
"""

from __future__ import annotations

import math

from app.mcp.schemas import HospitalInfo, HospitalRequest, HospitalResult

# 中国主要旅游城市/区域 三甲医院预置数据
_PRESET_HOSPITALS: dict[str, list[tuple[str, str, float, float, str, bool, str]]] = {
    "lijiang": [
        ("丽江市人民医院", "古城区福慧路526号", 26.88, 100.23, "0888-5122337", True, "三级甲等"),
        ("玉龙县人民医院", "玉龙县黄山镇", 26.82, 100.24, "0888-5188100", True, "二级甲等"),
        ("丽江创伤医院", "古城区香格里大道", 26.87, 100.22, "", True, "二级"),
    ],
    "dali": [
        ("大理州人民医院", "大理市下关人民南路35号", 25.61, 100.27, "0872-2125465", True, "三级甲等"),
        ("大理市第一人民医院", "大理市古城叶榆路", 25.68, 100.16, "0872-2671100", True, "二级甲等"),
    ],
    "shangri-la": [
        ("迪庆州人民医院", "香格里拉市建塘镇", 27.83, 99.70, "0887-8223523", True, "三级甲等"),
        ("香格里拉市人民医院", "香格里拉市独克宗古城", 27.82, 99.70, "", True, "二级"),
    ],
    "lhasa": [
        ("西藏自治区人民医院", "拉萨市林廓北路18号", 29.66, 91.13, "0891-6371462", True, "三级甲等"),
        ("拉萨市人民医院", "拉萨市北京东路1号", 29.65, 91.12, "0891-6323300", True, "三级甲等"),
        ("西藏军区总医院", "拉萨市娘热路", 29.67, 91.11, "0891-6352383", True, "三级甲等"),
    ],
    "kunming": [
        ("云南省第一人民医院", "昆明市金碧路157号", 25.04, 102.71, "0871-63638724", True, "三级甲等"),
        ("昆明医科大学第一附属医院", "昆明市西昌路295号", 25.05, 102.70, "0871-65324888", True, "三级甲等"),
    ],
    "chengdu": [
        ("四川大学华西医院", "成都市武侯区国学巷37号", 30.65, 104.07, "028-85422287", True, "三级甲等"),
        ("四川省人民医院", "成都市一环路西二段32号", 30.67, 104.05, "028-87769981", True, "三级甲等"),
    ],
    "beijing": [
        ("北京协和医院", "北京市东城区帅府园1号", 39.91, 116.41, "010-69156114", True, "三级甲等"),
        ("北京大学第三医院", "北京市海淀区花园北路49号", 39.98, 116.35, "010-82266699", True, "三级甲等"),
    ],
    "sanya": [
        ("三亚市人民医院", "三亚市解放路558号", 18.25, 109.51, "0898-88259975", True, "三级甲等"),
        ("解放军总医院海南分院", "三亚市海棠湾", 18.29, 109.73, "0898-38831234", True, "三级甲等"),
    ],
    "xian": [
        ("西安交通大学第一附属医院", "西安市雁塔西路277号", 34.22, 108.94, "029-85323112", True, "三级甲等"),
        ("第四军医大学西京医院", "西安市长乐西路127号", 34.27, 108.99, "029-84775507", True, "三级甲等"),
    ],
    "zhangjiajie": [
        ("张家界市人民医院", "张家界市永定区古庸路", 29.12, 110.48, "0744-8232925", True, "三级甲等"),
    ],
    "guilin": [
        ("桂林市人民医院", "桂林市文明路12号", 25.28, 110.29, "0773-2823336", True, "三级甲等"),
        ("桂林医学院附属医院", "桂林市乐群路15号", 25.28, 110.28, "0773-2804388", True, "三级甲等"),
    ],
}

_CITY_COORDS: dict[str, tuple[float, float]] = {
    "lijiang": (26.88, 100.23),
    "dali": (25.61, 100.27),
    "shangri-la": (27.83, 99.70),
    "kunming": (25.04, 102.70),
    "lhasa": (29.65, 91.10),
    "chengdu": (30.57, 104.07),
    "beijing": (39.90, 116.40),
    "sanya": (18.25, 109.50),
    "xian": (34.26, 108.95),
    "zhangjiajie": (29.12, 110.48),
    "guilin": (25.27, 110.28),
}


def _haversine(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """Haversine 距离 (km)."""
    R = 6371.0
    dlat = math.radians(lat2 - lat1)
    dlng = math.radians(lng2 - lng1)
    a = (
        math.sin(dlat / 2) ** 2
        + math.cos(math.radians(lat1))
        * math.cos(math.radians(lat2))
        * math.sin(dlng / 2) ** 2
    )
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


async def find_nearest_hospital(
    router=None,
    lat: float = 0.0,
    lng: float = 0.0,
    radius_km: float = 50.0,
    location_hint: str = "",
) -> HospitalResult:
    """查询附近医院.

    调用链: MCP fetch → Nominatim/高德 API → 结构化输出
    失败时降级到本地预置医院表.
    """
    hospitals: list[HospitalInfo] = []

    # 1. 尝试 MCP fetch (Nominatim Overpass API — 免费, 无需 key)
    if router is not None:
        try:
            overpass_url = (
                f"https://overpass-api.de/api/interpreter"
                f"?data=[out:json];("
                f"node[amenity=hospital](around:{int(radius_km * 1000)},"
                f"{lat},{lng});"
                f"way[amenity=hospital](around:{int(radius_km * 1000)},"
                f"{lat},{lng});"
                f");out center 10;"
            )
            from app.mcp.client import MCPCallResult
            result: MCPCallResult = await router.call(
                server_name="fetch",
                tool_name="fetch",
                arguments={"url": overpass_url, "maxLength": 50000},
            )
            if result.success and isinstance(result.data, dict):
                elements = result.data.get("elements", [])
                for el in elements[:10]:
                    tags = el.get("tags", {})
                    center = el.get("center", el)
                    hlat = center.get("lat", lat)
                    hlng = center.get("lon", lng)
                    hospitals.append(HospitalInfo(
                        name=tags.get("name", "未知医院"),
                        address=tags.get("addr:full", tags.get("addr:street", "")),
                        lat=hlat,
                        lng=hlng,
                        distance_km=round(_haversine(lat, lng, hlat, hlng), 1),
                        phone=tags.get("phone", tags.get("contact:phone", "")),
                        emergency=tags.get("emergency") == "yes",
                        level="",
                    ))
                if hospitals:
                    return HospitalResult(success=True, hospitals=hospitals, data_source="api")
        except Exception:
            pass

    # 2. 降级: 本地预置数据
    nearest_city = None
    nearest_dist = float("inf")
    for city, (clat, clng) in _CITY_COORDS.items():
        d = _haversine(lat, lng, clat, clng)
        if d < nearest_dist:
            nearest_city, nearest_dist = city, d

    if nearest_city and nearest_city in _PRESET_HOSPITALS:
        for name, addr, hlat, hlng, phone, emergency, level in _PRESET_HOSPITALS[nearest_city]:
            dist = _haversine(lat, lng, hlat, hlng)
            if dist <= radius_km:
                hospitals.append(HospitalInfo(
                    name=name,
                    address=addr,
                    lat=hlat,
                    lng=hlng,
                    distance_km=round(dist, 1),
                    phone=phone,
                    emergency=emergency,
                    level=level,
                ))

        if hospitals:
            hospitals.sort(key=lambda h: h.distance_km)
            return HospitalResult(success=True, hospitals=hospitals, data_source="fallback")

    return HospitalResult(
        success=False,
        error=f"未在 {radius_km}km 范围内找到医院 (lat={lat}, lng={lng})",
    )
