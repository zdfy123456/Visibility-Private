"""Kill Rules 评估器单元测试."""

import pytest
from app.engine.rule_loader import RuleLoader
from app.engine.kill_rules import KillRuleEvaluator


class TestKillRules:
    def test_high_altitude_triggers_kill(self, rules_path, sample_structured_data):
        loader = RuleLoader(rules_path)
        evaluator = KillRuleEvaluator(loader)
        data = {**sample_structured_data, "max_altitude": 4000}
        result = evaluator.evaluate(data)
        assert len(result) >= 1
        assert any(r["rule_id"] == "K001" for r in result)

    def test_safe_itinerary_returns_empty(self, rules_path, sample_structured_data):
        loader = RuleLoader(rules_path)
        evaluator = KillRuleEvaluator(loader)
        result = evaluator.evaluate(sample_structured_data)
        assert result == []

    def test_forced_shopping_triggers_kill(self, rules_path, sample_structured_data):
        loader = RuleLoader(rules_path)
        evaluator = KillRuleEvaluator(loader)
        data = {**sample_structured_data, "has_forced_shopping": True}
        result = evaluator.evaluate(data)
        assert any(r["rule_id"] == "K002" for r in result)
