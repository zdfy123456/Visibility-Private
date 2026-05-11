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
