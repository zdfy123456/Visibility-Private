"""5 维评分器 — 体力/医疗/尊严/责任/体验."""

from app.engine.rule_loader import RuleLoader

DIMENSION_WEIGHTS = {
    "physical": 0.25,
    "medical": 0.30,
    "dignity": 0.20,
    "liability": 0.15,
    "experience": 0.10,
}


class DimensionScorer:
    def __init__(self, rule_loader: RuleLoader):
        self.rule_loader = rule_loader

    def score(self, structured_data: dict, health_tags: list[str] = None) -> dict:
        health_tags = health_tags or []
        rules = self.rule_loader.load().get("dimension_rules", {})
        scores = {}
        for dim in DIMENSION_WEIGHTS:
            dim_rules = rules.get(dim, [])
            dim_score = 0
            for rule in dim_rules:
                if self._match(rule["condition"], structured_data):
                    dim_score += rule.get("score", 0)
                    for chronic, bonus in rule.get("chronic_bonus", {}).items():
                        if chronic in health_tags:
                            dim_score += bonus
            scores[dim] = min(dim_score, 100)
        return scores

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
        }
        return ops.get(op, lambda a, v: False)(actual, value)
