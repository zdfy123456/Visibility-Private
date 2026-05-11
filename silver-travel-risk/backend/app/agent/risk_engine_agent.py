"""RiskEngineAgent — 规则引擎 5 阶段流水线 Agent。

封装 RiskAssessor + 子引擎，提供按 JSON Spec 分阶段调用的接口。
规则引擎为权威，LLM 仅作建议。

对应 Spec: specs/interfaces/risk_engine.json
"""

import json
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from app.agent.base import BaseTool, ToolResult
from app.engine.rule_loader import RuleLoader
from app.engine.kill_rules import KillRuleEvaluator
from app.engine.dimension_scorer import DimensionScorer, DIMENSION_WEIGHTS
from app.engine.stacking_engine import StackingEngine
from app.engine.assessor import RISK_THRESHOLDS


@dataclass
class PhaseResult:
    """单阶段评估结果。"""
    phase: int
    name: str
    success: bool
    data: dict = field(default_factory=dict)
    error: str | None = None
    early_exit: bool = False


class RiskEngineAgent(BaseTool):
    """规则引擎 Agent — 5 阶段风险流水线。

    Phase 0: _phase0_load_rules       → rules_dict
    Phase 1: _phase1_evaluate_kill    → triggered_kill_rules[] (early_exit)
    Phase 2: _phase2_score_dimensions → dimension_scores{}
    Phase 3: _phase3_detect_stacking  → stacking_risks[]
    Phase 4: _phase4_compute_final    → overall_score + risk_level
    Phase 5: _phase5_enhanced_analysis → worst_case + unsellable + fix_suggestions
    """

    name = "risk_engine"
    description = "5 阶段规则引擎 — 一票否决 → 5 维评分 → 叠加检测 → 等级映射 → 增强分析"
    input_schema = {
        "type": "object",
        "required": ["structured_data"],
        "properties": {
            "structured_data": {"type": "object"},
            "health_tags": {"type": "array", "items": {"type": "string"}, "default": []},
            "enable_enhanced_analysis": {"type": "boolean", "default": False},
        },
    }

    def __init__(self, rules_path: str | Path = "data/rules.yaml",
                 llm_client=None):
        self.rules_path = Path(rules_path)
        self.rule_loader = RuleLoader(self.rules_path)
        self.kill_evaluator = KillRuleEvaluator(self.rule_loader)
        self.dimension_scorer = DimensionScorer(self.rule_loader)
        self.stacking_engine = StackingEngine(self.rule_loader)
        self.llm_client = llm_client

    # ---- 主入口 ----

    async def execute(self, structured_data: dict = None,
                      health_tags: list[str] = None,
                      enable_enhanced_analysis: bool = False,
                      **kwargs) -> ToolResult:
        """执行完整风险引擎流水线。"""
        health_tags = health_tags or []
        phases: list[PhaseResult] = []

        try:
            p0 = self._phase0_load_rules()
            phases.append(p0)
            if not p0.success:
                return ToolResult(success=False, error=p0.error, metadata={"phases": phases})

            p1 = self._phase1_evaluate_kill(structured_data)
            phases.append(p1)
            if p1.early_exit:
                return ToolResult(
                    success=True,
                    data=self._build_output(structured_data, phases),
                    metadata={"phases": phases, "early_exit": "kill_rule_triggered"},
                )

            p2 = self._phase2_score_dimensions(structured_data, health_tags)
            phases.append(p2)

            p3 = self._phase3_detect_stacking(structured_data)
            phases.append(p3)

            p4 = self._phase4_compute_final(p2.data, p3.data)
            phases.append(p4)

            if enable_enhanced_analysis:
                p5 = await self._phase5_enhanced_analysis(structured_data, health_tags, phases)
                phases.append(p5)

            return ToolResult(
                success=True,
                data=self._build_output(structured_data, phases),
                metadata={"phases": phases},
            )
        except Exception as e:
            return ToolResult(success=False, error=str(e), metadata={"phases": phases})

    # ---- Phase 0: 数据加载 ----

    def _phase0_load_rules(self) -> PhaseResult:
        """加载 rules.yaml 并校验顶层结构。"""
        try:
            rules = self.rule_loader.load()
            required = ["kill_rules", "dimension_rules", "stacking_rules"]
            missing = [k for k in required if k not in rules]
            if missing:
                return PhaseResult(0, "数据加载", False,
                                   error=f"rules.yaml 缺少顶层键: {missing}")
            counts = {
                "kill_rules": len(rules.get("kill_rules", [])),
                "dimension_count": sum(
                    len(v) for v in rules.get("dimension_rules", {}).values()),
                "stacking_rules": len(rules.get("stacking_rules", [])),
            }
            return PhaseResult(0, "数据加载", True, data={"rules": rules, "rule_counts": counts})
        except FileNotFoundError:
            return PhaseResult(0, "数据加载", False, error=f"规则文件不存在: {self.rules_path}")
        except Exception as e:
            return PhaseResult(0, "数据加载", False, error=str(e))

    # ---- Phase 1: Kill Rules 一票否决 ----

    def _phase1_evaluate_kill(self, structured_data: dict) -> PhaseResult:
        """评估一票否决规则。任一条触发 → early_exit。"""
        triggered = self.kill_evaluator.evaluate(structured_data)
        return PhaseResult(1, "Kill Rules 一票否决", True,
                           data={"triggered_kill_rules": triggered},
                           early_exit=bool(triggered))

    # ---- Phase 2: 5 维评分 ----

    def _phase2_score_dimensions(self, structured_data: dict,
                                 health_tags: list[str]) -> PhaseResult:
        """计算 5 维风险评分 + 慢性病加成。"""
        scores = self.dimension_scorer.score(structured_data, health_tags)
        triggered = self._get_triggered_dimension_rules(structured_data, health_tags)
        return PhaseResult(2, "5 维评分 + 慢病加成", True, data={
            "dimension_scores": scores,
            "weights": DIMENSION_WEIGHTS,
            "triggered_dimension_rules": triggered,
        })

    def _get_triggered_dimension_rules(self, structured_data: dict,
                                       health_tags: list[str]) -> list[dict]:
        """收集触发的维度规则明细（含慢性病加成标记）。"""
        rules = self.rule_loader.load().get("dimension_rules", {})
        triggered = []
        for dim, dim_rules in rules.items():
            for rule in dim_rules:
                if self.dimension_scorer._match(rule["condition"], structured_data):
                    entry = {
                        "rule_id": rule.get("id", ""), "dimension": dim,
                        "score": rule.get("score", 0), "chronic_bonus_applied": False,
                    }
                    for chronic, bonus in rule.get("chronic_bonus", {}).items():
                        if chronic in health_tags:
                            entry["chronic_bonus_applied"] = True
                            entry["chronic_bonus_tag"] = chronic
                            entry["chronic_bonus"] = bonus
                    triggered.append(entry)
        return triggered

    # ---- Phase 3: 风险叠加 ----

    def _phase3_detect_stacking(self, structured_data: dict) -> PhaseResult:
        """检测多条件组合风险叠加。"""
        stacking = self.stacking_engine.evaluate(structured_data)
        total_bonus = sum(r["bonus_score"] for r in stacking)
        return PhaseResult(3, "风险叠加检测", True, data={
            "stacking_risks": stacking, "total_stacking_bonus": total_bonus,
        })

    # ---- Phase 4: 总分 + 等级映射 ----

    def _phase4_compute_final(self, dim_data: dict,
                              stacking_data: dict) -> PhaseResult:
        """加权计算总分，映射到风险等级。

        阈值: 0-20→可售  21-45→风险可控  46-70→高风险  71-100→不可售
        """
        scores = dim_data["dimension_scores"]
        weighted = sum(scores[d] * DIMENSION_WEIGHTS[d] for d in DIMENSION_WEIGHTS)
        bonus = stacking_data["total_stacking_bonus"]
        overall = min(weighted + bonus, 100)

        risk_level = "不可售"
        for threshold, label in RISK_THRESHOLDS:
            if overall <= threshold:
                risk_level = label
                break

        return PhaseResult(4, "总分 + 等级映射", True, data={
            "overall_score": overall, "weighted_score": weighted,
            "stacking_bonus": bonus, "risk_level": risk_level,
        })

    # ---- Phase 5: LLM 增强分析 (可选) ----

    async def _phase5_enhanced_analysis(self, structured_data: dict,
                                        health_tags: list[str],
                                        phases: list[PhaseResult]) -> PhaseResult:
        """LLM 增强分析: 最坏情况、不可售段、改进建议。

        需注入 llm_client 且 enable_enhanced_analysis=True。
        Prompt: prompts/risk_analysis/enhanced_analysis.md
        """
        if self.llm_client is None:
            return PhaseResult(5, "LLM 增强分析", False,
                               error="LLM client 未注入，跳过增强分析")

        p1 = next((p for p in phases if p.phase == 1), None)
        p2 = next((p for p in phases if p.phase == 2), None)
        p3 = next((p for p in phases if p.phase == 3), None)
        p4 = next((p for p in phases if p.phase == 4), None)

        risk_result = {
            "risk_level": p4.data.get("risk_level") if p4 else None,
            "overall_score": p4.data.get("overall_score") if p4 else 0,
            "dimension_scores": p2.data.get("dimension_scores", {}) if p2 else {},
            "triggered_kill_rules": p1.data.get("triggered_kill_rules", []) if p1 else [],
            "stacking_risks": p3.data.get("stacking_risks", []) if p3 else [],
        }

        from app.data.llm_prompts import PromptLoader
        loader = PromptLoader()
        prompt = loader.load_template("risk_analysis/enhanced_analysis.md")

        try:
            messages = [
                {"role": "user", "content": prompt.format(
                    risk_result=json.dumps(risk_result, ensure_ascii=False, indent=2),
                    structured_data=json.dumps(structured_data, ensure_ascii=False, indent=2),
                    health_tags=json.dumps(health_tags, ensure_ascii=False),
                )},
            ]
            response = await self.llm_client.chat(messages)
            enhanced = json.loads(response)
            return PhaseResult(5, "LLM 增强分析", True, data=enhanced)
        except Exception as e:
            return PhaseResult(5, "LLM 增强分析", False, error=str(e))

    # ---- 输出构建 ----

    def _build_output(self, structured_data: dict,
                      phases: list[PhaseResult]) -> dict:
        """聚合所有 Phase 结果为 RiskEngineOutput。"""
        p1 = next((p for p in phases if p.phase == 1), None)
        p2 = next((p for p in phases if p.phase == 2), None)
        p3 = next((p for p in phases if p.phase == 3), None)
        p4 = next((p for p in phases if p.phase == 4), None)
        p5 = next((p for p in phases if p.phase == 5), None)

        if p1 and p1.early_exit:
            return {
                "risk_level": "不可售", "overall_score": 100,
                "dimension_scores": {},
                "triggered_kill_rules": p1.data.get("triggered_kill_rules", []),
                "triggered_dimension_rules": [], "stacking_risks": [],
                "worst_case_warnings": [], "unsellable_segments": [],
                "fix_suggestions": [],
            }

        output = {
            "risk_level": p4.data.get("risk_level") if p4 else "未知",
            "overall_score": p4.data.get("overall_score") if p4 else 0,
            "dimension_scores": p2.data.get("dimension_scores", {}) if p2 else {},
            "triggered_kill_rules": p1.data.get("triggered_kill_rules", []) if p1 else [],
            "triggered_dimension_rules": p2.data.get("triggered_dimension_rules", []) if p2 else [],
            "stacking_risks": p3.data.get("stacking_risks", []) if p3 else [],
            "worst_case_warnings": [], "unsellable_segments": [],
            "fix_suggestions": [],
        }

        if p5 and p5.success:
            output.update({
                "worst_case_warnings": p5.data.get("worst_case_warnings", []),
                "unsellable_segments": p5.data.get("unsellable_segments", []),
                "fix_suggestions": p5.data.get("fix_suggestions", []),
            })

        return output

    # ---- 单阶段调试接口 ----

    def run_phase(self, phase: int, structured_data: dict,
                  health_tags: list[str] = None) -> PhaseResult:
        """单独执行指定阶段（调试/测试用）。"""
        health_tags = health_tags or []
        phases = {
            0: lambda: self._phase0_load_rules(),
            1: lambda: self._phase1_evaluate_kill(structured_data),
            2: lambda: self._phase2_score_dimensions(structured_data, health_tags),
            3: lambda: self._phase3_detect_stacking(structured_data),
        }
        if phase in phases:
            return phases[phase]()
        raise ValueError(f"无效阶段: {phase}，有效值: 0-3")
