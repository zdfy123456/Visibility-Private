"""5维评分器单元测试."""

from app.engine.rule_loader import RuleLoader
from app.engine.dimension_scorer import DimensionScorer


class TestDimensionScorer:
    def test_safe_itinerary_low_scores(self, rules_path, sample_structured_data):
        loader = RuleLoader(rules_path)
        scorer = DimensionScorer(loader)
        scores = scorer.score(sample_structured_data)
        assert all(v <= 30 for v in scores.values())

    def test_chronic_bonus_increases_score(self, rules_path, sample_structured_data):
        loader = RuleLoader(rules_path)
        scorer = DimensionScorer(loader)
        base = scorer.score(sample_structured_data)
        with_chronic = scorer.score(sample_structured_data, health_tags=["心脏病"])
        assert with_chronic["medical"] >= base["medical"]
