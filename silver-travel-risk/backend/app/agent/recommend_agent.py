"""AI 行程改进建议 Agent — 规则驱动 + 可选 LLM 增强."""

import json
from typing import Any

from app.agent.base import ToolResult

RECOMMENDATION_TEMPLATES: list[dict[str, Any]] = [
    {
        "target": "行程",
        "keywords": ["physical", "altitude", "walk"],
        "suggestion": "将每天景点控制在 3 个以内，穿插 1-2 次休息站",
        "expected_score_reduction": 15,
    },
    {
        "target": "行程",
        "keywords": ["long_bus", "drive"],
        "suggestion": "单次车程不超过 2.5 小时，连续乘车天数 ≤ 2 天",
        "expected_score_reduction": 12,
    },
    {
        "target": "医疗",
        "keywords": ["medical", "hospital", "emergency"],
        "suggestion": "提前查询沿途医院，确保距最近急诊 ≤ 30 分钟车程",
        "expected_score_reduction": 18,
    },
    {
        "target": "医疗",
        "keywords": ["altitude", "oxygen"],
        "suggestion": "高海拔行程中每天安排 1 次血氧检测",
        "expected_score_reduction": 16,
    },
    {
        "target": "住宿",
        "keywords": ["hotel", "sleep", "toilet"],
        "suggestion": "确认酒店提供无障碍卫生间、电梯和紧急呼叫按钮",
        "expected_score_reduction": 10,
    },
    {
        "target": "餐饮",
        "keywords": ["food", "meal", "water"],
        "suggestion": "安排固定用餐时间，避免因赶行程跳餐",
        "expected_score_reduction": 8,
    },
    {
        "target": "导游",
        "keywords": ["guide", "staff", "escort"],
        "suggestion": "配备有急救资质的导游或随行医护人员",
        "expected_score_reduction": 14,
    },
    {
        "target": "保险",
        "keywords": ["insurance", "liability"],
        "suggestion": "确认旅行保险覆盖高海拔、猝死和紧急转运",
        "expected_score_reduction": 12,
    },
    {
        "target": "沟通",
        "keywords": ["dignity", "elder", "respect"],
        "suggestion": "提前与长者沟通每日行程量，尊重自主选择权",
        "expected_score_reduction": 6,
    },
    {
        "target": "体验",
        "keywords": ["experience", "photo", "shop"],
        "suggestion": "确保每个景点至少有 60 分钟自由活动时间",
        "expected_score_reduction": 5,
    },
]


class RecommendAgent:
    """规则驱动优先 + LLM 增强的行程改进建议 Agent."""

    def __init__(self, llm_client: Any = None, model: str | None = None) -> None:
        self._llm = llm_client
        self._model = model or "qwen-plus"

    async def execute(
        self,
        risk_result: dict[str, Any] | None = None,
        use_llm: bool = False,
        structured_data: dict[str, Any] | None = None,
        **kwargs: Any,
    ) -> ToolResult:
        if not risk_result:
            risk_result = {}

        if use_llm and self._llm:
            return await self._llm_recommend(risk_result, structured_data or {})
        return self._rule_recommend(risk_result)

    def _rule_recommend(self, risk_result: dict[str, Any]) -> ToolResult:
        dimension_scores = risk_result.get("dimension_scores", {})
        triggered = risk_result.get("triggered_kill_rules", [])
        stacking = risk_result.get("stacking_risks", [])

        if not dimension_scores and not triggered and not stacking:
            return ToolResult(
                success=True,
                data={"recommendations": [], "confidence": 0.70, "source": "rule_based"},
            )

        scored = []
        for tmpl in RECOMMENDATION_TEMPLATES:
            score = tmpl["expected_score_reduction"]
            if any(kw in str(triggered).lower() for kw in tmpl["keywords"]):
                score += 5
            if any(kw in str(stacking).lower() for kw in tmpl["keywords"]):
                score += 3
            scored.append((score, tmpl))

        scored.sort(key=lambda x: x[0], reverse=True)
        recommendations = [
            {
                "target": t["target"],
                "suggestion": t["suggestion"],
                "expected_score_reduction": s,
            }
            for s, t in scored[:5]
        ]
        return ToolResult(
            success=True,
            data={
                "recommendations": recommendations,
                "confidence": 0.70,
                "source": "rule_based",
            },
        )

    async def _llm_recommend(
        self, risk_result: dict[str, Any], structured_data: dict[str, Any]
    ) -> ToolResult:
        prompt = self._build_llm_prompt(risk_result, structured_data)
        try:
            resp = await self._llm.chat.completions.create(
                model=self._model,
                messages=[{"role": "user", "content": prompt}],
                temperature=0.3,
                max_tokens=800,
            )
            raw = resp.choices[0].message.content
            items = json.loads(raw)
        except (json.JSONDecodeError, Exception):
            return self._rule_recommend(risk_result)

        recommendations = [
            {
                "target": r.get("target", ""),
                "suggestion": r.get("suggestion", ""),
                "expected_score_reduction": int(r.get("expected_score_reduction", 0)),
            }
            for r in items[:5]
        ]
        return ToolResult(
            success=True,
            data={
                "recommendations": recommendations,
                "confidence": 0.85,
                "source": "llm",
            },
        )

    def _build_llm_prompt(
        self, risk_result: dict[str, Any], structured_data: dict[str, Any]
    ) -> str:
        return (
            "你是一位银发旅游风险管理专家。根据以下风险评估结果，"
            "提供最多 5 条可执行的行程改进建议。\n\n"
            f"风险评估结果：\n{json.dumps(risk_result, ensure_ascii=False, indent=2)}\n\n"
            "返回一个 JSON 数组，每项包含：\n"
            '  - target: 改进对象（如"行程"/"医疗"/"住宿"/"餐饮"）\n'
            '  - suggestion: 具体改进建议\n'
            '  - expected_score_reduction: 预期降低风险分数（整数 1-30）\n\n'
            "只返回 JSON 数组，不要其他内容。"
        )
