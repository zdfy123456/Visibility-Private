"""风险叠加引擎单元测试."""

from app.engine.rule_loader import RuleLoader
from app.engine.stacking_engine import StackingEngine


class TestStackingEngine:
    def test_no_stack_for_safe_itinerary(self, rules_path, sample_structured_data):
        loader = RuleLoader(rules_path)
        engine = StackingEngine(loader)
        result = engine.evaluate(sample_structured_data)
        assert result == []

    def test_stack_triggered_for_combined_risk(self, rules_path, sample_structured_data):
        loader = RuleLoader(rules_path)
        engine = StackingEngine(loader)
        data = {
            **sample_structured_data,
            "max_altitude": 3000,
            "max_daily_walking_meters": 6000,
            "max_consecutive_active_days": 4,
        }
        result = engine.evaluate(data)
        assert len(result) >= 1
