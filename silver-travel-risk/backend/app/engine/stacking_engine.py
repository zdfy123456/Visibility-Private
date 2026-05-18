"""风险叠加引擎 — 多条件组合风险检测."""

from app.engine.rule_loader import RuleLoader
from app.engine.condition_matcher import match_condition


class StackingEngine:
    def __init__(self, rule_loader: RuleLoader):
        self.rule_loader = rule_loader

    def evaluate(self, structured_data: dict) -> list[dict]:
        rules = self.rule_loader.load().get("stacking_rules", [])
        triggered = []
        for rule in rules:
            if all(match_condition(cond, structured_data) for cond in rule["conditions"]):
                triggered.append({
                    "conditions": rule["conditions"],
                    "bonus_score": rule["bonus_score"],
                    "description": rule.get("description", ""),
                })
        return triggered
