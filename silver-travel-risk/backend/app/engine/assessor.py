"""RiskEngine 主编排器 — 所有评估阶段的统一入口."""

from app.engine.dimension_scorer import DIMENSION_WEIGHTS, DimensionScorer
from app.engine.kill_rules import KillRuleEvaluator
from app.engine.rule_loader import RuleLoader
from app.engine.stacking_engine import StackingEngine

RISK_THRESHOLDS = [
    (20, "可售"),
    (45, "风险可控"),
    (70, "高风险"),
    (float("inf"), "不可售"),
]


class RiskAssessor:
    def __init__(self, rule_loader: RuleLoader):
        self.rule_loader = rule_loader
        self.kill_evaluator = KillRuleEvaluator(rule_loader)
        self.dimension_scorer = DimensionScorer(rule_loader)
        self.stacking_engine = StackingEngine(rule_loader)

    def assess(
        self,
        structured_data: dict,
        health_tags: list[str] | None = None,
        age_group: str | None = None,
    ) -> dict:
        if age_group and not structured_data.get("age_group"):
            structured_data = {**structured_data, "age_group": age_group}

        # Phase 1: Kill Rules (一票否决)
        dim_scores = self.dimension_scorer.score(structured_data, health_tags)
        stacking_risks = self.stacking_engine.evaluate(structured_data)
        kill_rules = self.kill_evaluator.evaluate(structured_data)
        if kill_rules:
            return {
                "risk_level": "不可售",
                "overall_score": 100,
                "dimension_scores": dim_scores,
                "triggered_kill_rules": kill_rules,
                "stacking_risks": stacking_risks,
                "fix_suggestions": [],
            }

        # Phase 2: 5维评分
        weighted_score = sum(
            dim_scores[d] * DIMENSION_WEIGHTS[d] for d in DIMENSION_WEIGHTS
        )

        # Phase 3: 风险叠加
        bonus = sum(r["bonus_score"] for r in stacking_risks)
        overall = min(weighted_score + bonus, 100)

        # Phase 4: 等级映射
        risk_level = "可售"
        for threshold, label in RISK_THRESHOLDS:
            if overall <= threshold:
                risk_level = label
                break

        return {
            "risk_level": risk_level,
            "overall_score": overall,
            "dimension_scores": dim_scores,
            "triggered_kill_rules": [],
            "stacking_risks": stacking_risks,
            "fix_suggestions": [],
        }
