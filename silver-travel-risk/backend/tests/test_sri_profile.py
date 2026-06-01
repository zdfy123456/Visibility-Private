"""SRI reporting profile tests."""

from app.application.reporting import build_sri_profile


def test_build_sri_profile_with_daily_heatmap():
    risk_result = {
        "risk_level": "高风险",
        "overall_score": 68,
        "dimension_scores": {
            "physical": 35,
            "medical": 20,
            "dignity": 5,
            "liability": 5,
            "experience": 3,
        },
    }
    structured_data = {
        "trip_name": "青藏高原探险七日游",
        "total_days": 7,
        "max_altitude": 4500,
        "max_daily_walking_meters": 5000,
        "max_consecutive_active_days": 5,
        "avg_free_time_hours": 1,
        "daily_avg_sites": 4,
        "earliest_departure_time": "06:00",
        "has_rest_day": False,
        "nearest_hospital_km": 25,
        "medical_access_guaranteed": False,
        "has_emergency_procedure": False,
        "has_forced_shopping": False,
        "room_sharing_forced": True,
        "has_senior_meal_option": False,
        "insurance_included": False,
        "has_24h_service": False,
        "daily_schedules": [
            {"day": 1, "activities": "抵达西宁，适应高原", "walking_meters": 2000, "start_time": "08:00"},
            {"day": 2, "activities": "青海湖骑行", "walking_meters": 5000, "start_time": "06:00"},
            {"day": 4, "activities": "昆仑山口（海拔 4768m）", "walking_meters": 3000, "start_time": "07:00"},
        ],
    }

    sri = build_sri_profile(risk_result, structured_data)

    assert sri["score"] == 68.0
    assert sri["portfolio"]["coverage_gap_count"] >= 4
    assert sri["portfolio"]["high_risk_day_count"] >= 1
    assert len(sri["heatmap"]["rows"]) == 3
    assert sri["dimension_rank"][0]["dimension"] == "physical"
    assert sri["baseline_segmentation"]["segment"] == "plateau"
    assert sri["agency_dimension_comparison"]["source"] == "internal_baseline_only"
    assert any("热力图按日展开" in line for line in sri["narrative"])


def test_build_sri_profile_without_daily_schedule_falls_back_to_summary_row():
    sri = build_sri_profile(
        {
            "risk_level": "风险可控",
            "overall_score": 35,
            "dimension_scores": {
                "physical": 25,
                "medical": 10,
                "dignity": 0,
                "liability": 0,
                "experience": 0,
            },
        },
        {
            "trip_name": "云南丽江五日游",
            "total_days": 5,
            "max_altitude": 2400,
            "max_daily_walking_meters": 3500,
            "daily_avg_sites": 3,
            "avg_free_time_hours": 2,
            "earliest_departure_time": "07:30",
        },
    )

    assert len(sri["heatmap"]["rows"]) == 1
    assert sri["portfolio"]["peak_day"] == "D1"
    assert sri["heatmap"]["rows"][0]["title"] == "整段行程总览"
    assert sri["baseline_segmentation"]["segment"] == "standard_senior"


def test_build_sri_profile_with_agency_dimension_comparison():
    sri = build_sri_profile(
        {
            "risk_level": "高风险",
            "overall_score": 62,
            "dimension_scores": {
                "physical": 70,
                "medical": 45,
                "dignity": 20,
                "liability": 18,
                "experience": 22,
            },
        },
        {"trip_name": "长白山五日游", "max_daily_walking_meters": 4300},
        {"dimension_averages": {"physical": 52, "medical": 40, "dignity": 18, "liability": 21, "experience": 30}, "report_count": 8},
    )

    comparison = sri["agency_dimension_comparison"]
    assert comparison["source"] == "agency_database_fact"
    assert comparison["report_count"] == 8
    assert comparison["rows"][0]["agency_average"] == 52.0
    assert comparison["rows"][0]["status"] == "worse"
