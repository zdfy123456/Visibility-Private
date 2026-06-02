"""RiskEngine BaseTool 包装器 — 将 RiskAssessor 适配为工具接口.

这是连接规则引擎和 Agent 注册表的关键适配层:
  - Agent 层通过 ToolRegistry 发现 risk_engine 工具
  - 工具内部委托给 RiskAssessor.assess()
  - 支持 RAG 上下文注入 (传给 assess 方法的 rag_context kwarg)
"""

from __future__ import annotations

from pathlib import Path
from typing import Any, ClassVar

from app.agent.base import BaseTool, ToolResult
from app.engine.assessor import RiskAssessor
from app.engine.rule_loader import RuleLoader


class RiskEngineTool(BaseTool):
    """风险评估引擎工具 — 包装 RiskAssessor 为 BaseTool 接口."""

    name = "risk_engine"
    description = (
        "执行行程风险评估: Phase 1 Kill Rules (一票否决) → "
        "Phase 2 5维评分 → Phase 3 风险叠加 → Phase 4 等级映射."
    )

    input_schema: ClassVar[dict[str, object]] = {
        "type": "object",
        "properties": {
            "structured_data": {"type": "object", "description": "LLM 提取的结构化行程数据"},
            "age_group": {"type": "string", "description": "游客年龄段 (可选)"},
            "health_tags": {"type": "array", "items": {"type": "string"}},
            "enable_enhanced_analysis": {"type": "boolean", "default": False},
            "rag_context": {"type": "string", "description": "RAG 检索上下文 (可选)"},
        },
        "required": ["structured_data"],
    }

    def __init__(self, rules_path: str | Path | None = None,
                 rule_loader: RuleLoader | None = None) -> None:
        if rule_loader is not None:
            self._rule_loader = rule_loader
        else:
            if rules_path is None:
                rules_path = Path(__file__).parent.parent.parent / "data" / "rules.yaml"
            self._rule_loader = RuleLoader(rules_path=rules_path)
        self._assessor = RiskAssessor(rule_loader=self._rule_loader)

    async def execute(self, **kwargs: Any) -> ToolResult:
        structured_data: dict = kwargs.get("structured_data", {})
        age_group: str | None = kwargs.get("age_group")
        health_tags: list[str] = kwargs.get("health_tags", [])
        enable_enhanced: bool = kwargs.get("enable_enhanced_analysis", False)
        rag_context: str | None = kwargs.get("rag_context")

        try:
            result: dict = self._assessor.assess(
                structured_data=structured_data,
                health_tags=health_tags,
                age_group=age_group,
            )

            if rag_context and enable_enhanced:
                result["rag_context"] = rag_context
                self._inject_rag_suggestions(result, rag_context)

            return ToolResult(
                success=True,
                data=result,
                metadata={
                    "risk_level": result.get("risk_level"),
                    "overall_score": result.get("overall_score"),
                    "kill_rules_count": len(result.get("triggered_kill_rules", [])),
                    "stacking_risks_count": len(result.get("stacking_risks", [])),
                    "rag_enhanced": bool(rag_context and enable_enhanced),
                },
            )
        except Exception as exc:
            return ToolResult(
                success=False,
                data={},
                error=f"风险评估失败: {exc}",
            )

    @staticmethod
    def _inject_rag_suggestions(result: dict, rag_context: str) -> None:
        """将 RAG 检索结果注入到 fix_suggestions 中."""
        suggestions: list[dict] = result.get("fix_suggestions", [])
        suggestions.append({
            "category": "rag_reference",
            "severity": "info",
            "suggestion": rag_context[:2000],
            "source": "knowledge_base",
        })
        result["fix_suggestions"] = suggestions
