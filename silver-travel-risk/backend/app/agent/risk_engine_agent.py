"""风险引擎 Agent — 5 阶段流水线 (Phase 0-4), 调试接口.

⚠ DEPRECATED: 此模块已被 RiskEngineTool (risk_engine_tool.py) 取代。
   新代码请使用 ToolRegistry + RiskEngineTool 模式。
   保留仅用于 test_integration.py 向后兼容, 将在 V3 移除.
"""

from dataclasses import dataclass, field


@dataclass
class PhaseResult:
    success: bool
    data: dict | None = None
    error: str | None = None
    phase: int = 0


class RiskEngineAgent:
    """规则引擎 Agent, 支持逐步执行 5 阶段流水线."""

    def __init__(self, rules_path: str):
        from app.engine.rule_loader import RuleLoader
        self._loader = RuleLoader(rules_path)

    def run_phase(self, phase: int, data: dict, health_tags: list) -> PhaseResult:
        if phase == 0:
            # Phase 0: 数据加载 (validate structured_data)
            if not data or not data.get("trip_name"):
                return PhaseResult(success=False, error="Missing trip_name", phase=0)
            return PhaseResult(success=True, data={"phase": 0, "structured_data": data}, phase=0)

        if phase == 1:
            # Phase 1: Kill Rules (一票否决)
            from app.engine.kill_rules import KillRuleEvaluator
            try:
                evaluator = KillRuleEvaluator(self._loader)
                triggered = evaluator.evaluate(data)
                return PhaseResult(success=True, data={"triggered_kill_rules": triggered}, phase=1)
            except Exception as e:
                return PhaseResult(success=False, error=str(e), phase=1)

        if phase == 2:
            # Phase 2: 维度评分
            from app.engine.dimension_scorer import DimensionScorer
            try:
                scorer = DimensionScorer(self._loader)
                scores = scorer.score(data, health_tags or [])
                return PhaseResult(success=True, data={"dimension_scores": scores}, phase=2)
            except Exception as e:
                return PhaseResult(success=False, error=str(e), phase=2)

        if phase == 3:
            # Phase 3: 风险叠加
            from app.engine.stacking_engine import StackingEngine
            try:
                engine = StackingEngine(self._loader)
                risks = engine.evaluate(data)
                return PhaseResult(success=True, data={"stacking_risks": risks}, phase=3)
            except Exception as e:
                return PhaseResult(success=False, error=str(e), phase=3)

        return PhaseResult(success=False, error=f"Unknown phase: {phase}", phase=phase)
