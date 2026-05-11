"""RiskAssessor 集成测试."""

from app.engine.rule_loader import RuleLoader
from app.engine.assessor import RiskAssessor


class TestRiskAssessor:
    def test_kill_rule_stops_pipeline(self, rules_path, sample_structured_data):
        loader = RuleLoader(rules_path)
        assessor = RiskAssessor(loader)
        data = {**sample_structured_data, "max_altitude": 4000}
        result = assessor.assess(data)
        assert result["risk_level"] == "不可售"
        assert result["overall_score"] == 100

    def test_safe_itinerary_is_sellable(self, rules_path, sample_structured_data):
        loader = RuleLoader(rules_path)
        assessor = RiskAssessor(loader)
        result = assessor.assess(sample_structured_data)
        assert result["risk_level"] == "可售"
        assert result["overall_score"] <= 20
