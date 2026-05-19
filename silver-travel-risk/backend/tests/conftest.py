"""pytest 全局配置和共享 fixtures."""

import pytest
from pathlib import Path


@pytest.fixture
def sample_structured_data():
    return {
        "trip_name": "云南丽江五日游",
        "total_days": 5,
        "max_altitude": 2400,
        "max_daily_walking_meters": 3500,
        "max_consecutive_active_days": 3,
        "avg_free_time_hours": 2.5,
        "daily_avg_sites": 3,
        "earliest_departure_time": "07:30",
        "has_rest_day": True,
        "nearest_hospital_km": 5,
        "medical_access_guaranteed": True,
        "has_emergency_procedure": True,
        "has_forced_shopping": False,
        "room_sharing_forced": False,
        "has_senior_meal_option": True,
        "insurance_included": True,
        "has_24h_service": True,
    }


@pytest.fixture
def rules_path():
    return Path(__file__).parent.parent / "data" / "rules.yaml"


@pytest.fixture
def sample_rules_yaml():
    return """kill_rules:
  - id: K001
    condition: { field: max_altitude, op: gt, value: 3500 }
    reason: "海拔超过3500米，高原反应风险极高"
  - id: K002
    condition: { field: has_forced_shopping, op: eq, value: true }
    reason: "含强制购物安排"

dimension_rules:
  physical:
    - id: P001
      condition: { field: max_daily_walking_meters, op: gt, value: 3000 }
      score: 15
      chronic_bonus: { 关节炎: 5 }
  medical:
    - id: M001
      condition: { field: nearest_hospital_km, op: gt, value: 10 }
      score: 15
      chronic_bonus: { 心脏病: 10 }

stacking_rules:
  - id: S001
    conditions:
      - { field: max_altitude, op: gt, value: 2500 }
      - { field: max_daily_walking_meters, op: gt, value: 5000 }
    bonus_score: 20
    description: "高原+长步行"

fix_suggestions:
  physical:
    - { suggestion: "减少单日最大步行距离至 3000m 以内", expected_score_reduction: 10 }
"""


@pytest.fixture
def mock_embedder():
    """返回固定向量的 Mock Embedder."""
    class MockEmbedder:
        model_name = "mock"
        dimensions = 10

        async def embed(self, texts):
            import hashlib
            vectors = []
            for t in texts:
                h = hashlib.md5(t.encode()).digest()
                vec = [(b / 255.0) for b in h[:10]]
                s = sum(v * v for v in vec) ** 0.5
                vectors.append([v / s for v in vec] if s > 0 else [0.0] * 10)
            return vectors

        async def embed_single(self, text):
            return (await self.embed([text]))[0]

    return MockEmbedder()
