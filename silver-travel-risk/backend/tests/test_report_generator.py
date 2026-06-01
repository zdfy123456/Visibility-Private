"""报告生成器测试 — TDD RED phase."""
import pytest

from app.services.report_generator import ReportGeneratorTool

pytestmark = pytest.mark.asyncio

RISK_RESULT = {
    "risk_level": "风险可控", "overall_score": 35,
    "dimension_scores": {"physical": 25, "medical": 10, "dignity": 0, "liability": 0, "experience": 0},
    "triggered_kill_rules": [],
    "triggered_dimension_rules": [
        {"rule_id": "P001", "dimension": "physical", "score": 15},
        {"rule_id": "M001", "dimension": "medical", "score": 10},
    ],
    "stacking_risks": [],
    "fix_suggestions": [
        {"target": "physical", "suggestion": "reduce walking", "expected_score_reduction": 10},
    ],
}

STRUCTURED_DATA = {
    "trip_name": "云南丽江五日游", "total_days": 5,
    "max_altitude": 2400, "max_daily_walking_meters": 3500,
}

KILL_RESULT = {
    "risk_level": "不可售", "overall_score": 85,
    "dimension_scores": {"physical": 40, "medical": 60, "dignity": 30, "liability": 20, "experience": 10},
    "triggered_kill_rules": [{"rule_id": "K001", "reason": "海拔超过4000m"}],
    "triggered_dimension_rules": [],
    "stacking_risks": [{"bonus_score": 20, "description": "高海拔+长步行+连续3天"}],
    "fix_suggestions": [],
}


class TestReportGeneratorHappyPath:

    async def test_generates_json_report(self):
        tool = ReportGeneratorTool()
        result = await tool.execute(risk_result=RISK_RESULT, structured_data=STRUCTURED_DATA)
        assert result.success
        rpt = result.data["report_json"]
        assert rpt["risk_level"] == "风险可控"
        assert rpt["overall_score"] == 35
        assert rpt["report_title"] == "SILVERSHIELD™ Senior Travel Risk Intelligence System"
        assert "sri" in rpt
        assert "report_html" in result.data
        assert "report_pdf" in result.data

    async def test_null_trip_name_uses_fallback(self):
        tool = ReportGeneratorTool()
        result = await tool.execute(
            risk_result=RISK_RESULT,
            structured_data={**STRUCTURED_DATA, "trip_name": None, "total_days": None},
            formats=["json"],
        )
        rpt = result.data["report_json"]
        assert rpt["trip_name"] == "未知行程"
        assert rpt["total_days"] == 0

    async def test_generates_summary_text(self):
        tool = ReportGeneratorTool()
        result = await tool.execute(risk_result=RISK_RESULT, structured_data=STRUCTURED_DATA)
        rpt = result.data["report_json"]
        assert "summary_text" in rpt
        assert len(rpt["summary_text"]) > 20

    async def test_generates_sri_profile(self):
        tool = ReportGeneratorTool()
        result = await tool.execute(risk_result=RISK_RESULT, structured_data=STRUCTURED_DATA)
        sri = result.data["report_json"]["sri_profile"]
        assert sri["risk_level"] == "风险可控"
        assert sri["heatmap"]["rows"]
        assert sri["portfolio"]["peak_day"].startswith("D")

    async def test_can_generate_json_without_heavy_artifacts(self):
        tool = ReportGeneratorTool()
        result = await tool.execute(
            risk_result=RISK_RESULT,
            structured_data=STRUCTURED_DATA,
            formats=["json"],
        )
        assert result.success
        assert "report_json" in result.data
        assert "report_pdf" not in result.data
        assert "report_html" not in result.data

    async def test_handles_null_optional_numeric_fields(self):
        tool = ReportGeneratorTool()
        structured_data = {
            **STRUCTURED_DATA,
            "max_consecutive_active_days": None,
            "max_daily_walking_meters": None,
            "nearest_hospital_km": None,
        }

        result = await tool.execute(
            risk_result=RISK_RESULT,
            structured_data=structured_data,
            formats=["json"],
        )

        assert result.success
        assert result.data["report_json"]["risk_heatmap"]

    async def test_passes_fix_suggestions(self):
        tool = ReportGeneratorTool()
        result = await tool.execute(risk_result=RISK_RESULT, structured_data=STRUCTURED_DATA)
        rpt = result.data["report_json"]
        assert len(rpt["fix_suggestions"]) >= 1


class TestReportGeneratorKillMode:

    async def test_kill_report_includes_rules(self):
        tool = ReportGeneratorTool()
        result = await tool.execute(risk_result=KILL_RESULT, structured_data=STRUCTURED_DATA)
        rpt = result.data["report_json"]
        assert rpt["risk_level"] == "不可售"
        assert len(rpt["triggered_kill_rules"]) == 1

    async def test_kill_summary_mentions_reason(self):
        tool = ReportGeneratorTool()
        result = await tool.execute(risk_result=KILL_RESULT, structured_data=STRUCTURED_DATA)
        summary = result.data["report_json"]["summary_text"]
        assert any(w in summary for w in ["K001", "海拔", "不可售"])


class TestReportGeneratorErrors:

    async def test_fails_on_none(self):
        tool = ReportGeneratorTool()
        result = await tool.execute(risk_result=None)
        assert not result.success

    async def test_fails_on_empty(self):
        tool = ReportGeneratorTool()
        result = await tool.execute(risk_result={})
        assert not result.success


class TestReportGeneratorHTML:

    async def test_html_contains_risk_level(self):
        tool = ReportGeneratorTool()
        result = await tool.execute(risk_result=RISK_RESULT, structured_data=STRUCTURED_DATA)
        assert "风险可控" in result.data["report_html"]
        assert "Executive Summary" in result.data["report_html"]

    async def test_html_structure(self):
        tool = ReportGeneratorTool()
        result = await tool.execute(risk_result=RISK_RESULT, structured_data=STRUCTURED_DATA)
        html = result.data["report_html"]
        assert any(t in html for t in ["<html", "<body", "<div"])
        assert "Residual Risk Heatmap" in html


class TestReportGeneratorPDF:

    async def test_pdf_is_valid_pdf_bytes(self):
        tool = ReportGeneratorTool()
        result = await tool.execute(risk_result=RISK_RESULT, structured_data=STRUCTURED_DATA)
        pdf = result.data["report_pdf"]
        assert isinstance(pdf, bytes)
        assert pdf.startswith(b"%PDF-")
        assert pdf.rstrip().endswith(b"%%EOF")

    async def test_pdf_font_candidates_include_linux_cjk_fonts(self):
        candidates = ReportGeneratorTool._pdf_font_candidates()
        assert "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc" in candidates
