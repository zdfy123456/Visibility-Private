"""Kill Rules 评估器 — 一票否决规则."""

from app.engine.rule_loader import RuleLoader


class KillRuleEvaluator:
    def __init__(self, rule_loader: RuleLoader):
        self.rule_loader = rule_loader

    def evaluate(self, structured_data: dict) -> list[dict]:
        rules = self.rule_loader.load().get("kill_rules", [])
        triggered = []
        for rule in rules:
            if self._match(rule["condition"], structured_data):
                triggered.append({"rule_id": rule["id"], "reason": rule["reason"]})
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
            "neq": lambda a, v: a != v,
            "in": lambda a, v: a in v,
            "contains": lambda a, v: v in a if isinstance(a, str) else False,
        }
        return ops.get(op, lambda a, v: False)(actual, value)
