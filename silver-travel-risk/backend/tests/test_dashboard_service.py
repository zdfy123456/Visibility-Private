"""Dashboard aggregation service tests."""

from datetime import UTC, datetime
from types import SimpleNamespace
from uuid import uuid4

from app.application.dashboard.service import summarize_dashboard_records


def _make_record(
    *,
    title: str,
    status: str,
    risk_level: str | None,
    overall_score: float | None,
    dimension_scores: dict | None,
    remediation_records: list | None = None,
):
    report = None
    if risk_level is not None:
        report = SimpleNamespace(
            risk_level=risk_level,
            overall_score=overall_score,
            dimension_scores=dimension_scores or {},
        )
    return SimpleNamespace(
        id=uuid4(),
        title=title,
        original_filename=f"{title}.docx",
        status=status,
        created_at=datetime.now(UTC),
        structured_data={
            "trip_name": title,
            "total_days": 5,
            "max_daily_walking_meters": 4200,
            "nearest_hospital_km": 18,
        },
        risk_report=report,
        remediation_records=remediation_records or [],
    )


def test_summarize_dashboard_records_for_agency_scope():
    records = [
        _make_record(
            title="九寨沟5日游",
            status="completed",
            risk_level="高风险",
            overall_score=65,
            dimension_scores={"physical": 70, "medical": 55, "dignity": 40, "liability": 30, "experience": 20},
            remediation_records=[
                SimpleNamespace(status="closed", retest_status="passed"),
                SimpleNamespace(status="open", retest_status="failed"),
            ],
        ),
        _make_record(
            title="黄山3日游",
            status="processing",
            risk_level=None,
            overall_score=None,
            dimension_scores=None,
        ),
    ]

    summary = summarize_dashboard_records(
        records,
        {"user_id": str(uuid4()), "role": "user", "agency_id": str(uuid4())},
        limit=6,
    )

    assert summary["scope"]["mode"] == "agency"
    assert summary["metrics"]["total_itineraries"] == 2
    assert summary["metrics"]["pending_count"] == 1
    assert summary["metrics"]["high_risk_count"] == 1
    assert summary["metrics"]["remediation_data_source"] == "database"
    assert summary["metrics"]["remediation_closure_rate_pct"] == 50.0
    assert summary["metrics"]["retest_pass_rate_pct"] == 50.0
    assert summary["portfolio"]["top_dimension"] == "physical"
    assert summary["view_strategy"]["can_manage_templates"] is True
    assert summary["template_config_entry"]["enabled"] is True
    assert summary["recent_itineraries"][0]["title"] == "九寨沟5日游"
    assert summary["recent_itineraries"][0]["peak_day"].startswith("D")


def test_summarize_dashboard_records_for_empty_scope():
    summary = summarize_dashboard_records(
        [],
        {"user_id": str(uuid4()), "role": "user", "agency_id": None},
        limit=6,
    )

    assert summary["scope"]["mode"] == "personal"
    assert summary["metrics"]["total_itineraries"] == 0
    assert summary["metrics"]["remediation_data_source"] == "database_empty"
    assert summary["template_config_entry"]["enabled"] is False
    assert summary["alerts"][0]["severity"] == "info"
