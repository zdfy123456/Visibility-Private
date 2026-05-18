"""Kill Rules 评估器 — 一票否决规则."""

from app.engine.rule_loader import RuleLoader
from app.engine.condition_matcher import match_condition


class KillRuleEvaluator:
    def __init__(self, rule_loader: RuleLoader):
        self.rule_loader = rule_loader

    def evaluate(self, structured_data: dict) -> list[dict]:
        rules = self.rule_loader.load().get("kill_rules", [])
        triggered = []
        for rule in rules:
            if match_condition(rule["condition"], structured_data):
                triggered.append({"rule_id": rule["id"], "reason": rule["reason"]})
        return triggered
