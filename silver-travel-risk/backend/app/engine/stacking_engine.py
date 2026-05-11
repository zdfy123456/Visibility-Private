"""风险叠加引擎 — 多条件组合风险检测."""

from app.engine.rule_loader import RuleLoader


class StackingEngine:
    def __init__(self, rule_loader: RuleLoader):
        self.rule_loader = rule_loader

    def evaluate(self, structured_data: dict) -> list[dict]:
        rules = self.rule_loader.load().get("stacking_rules", [])
        triggered = []
        for rule in rules:
            all_match = all(
                self._match(cond, structured_data)
                for cond in rule["conditions"]
            )
            if all_match:
                triggered.append({
                    "conditions": rule["conditions"],
                    "bonus_score": rule["bonus_score"],
                    "description": rule.get("description", ""),
                })
        return triggered

    def _match(self, condition: dict, data: dict) -> bool:
        field = condition["field"]
        op = condition["op"]
        value = condition["value"]
        actual = data.get(field)
        if actual is None:
            return False
        ops = {
            "gt": lambda a, v: a > v,
            "gte": lambda a, v: a >= v,
            "lt": lambda a, v: a < v,
            "lte": lambda a, v: a <= v,
            "eq": lambda a, v: a == v,
        }
        return ops.get(op, lambda a, v: False)(actual, value)
