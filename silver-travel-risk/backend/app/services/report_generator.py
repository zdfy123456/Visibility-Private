"""报告生成服务 -- risk_result -> JSON/HTML 报告.

改进建议从 rules.yaml 的 fix_suggestions 节加载 (零代码新增维度/建议)。
"""
import html as _html_module
from pathlib import Path

from app.agent.base import BaseTool, ToolResult
from app.engine.rule_loader import RuleLoader

DIMENSION_LABELS = {
    "physical": "体力风险", "medical": "医疗风险",
    "dignity": "尊严风险", "liability": "责任风险",
    "experience": "体验风险"
}


def _h(text: str) -> str:
    """HTML-escape user-supplied text to prevent XSS."""
    return _html_module.escape(str(text), quote=True)


# 内置回退 — 当 RuleLoader 不可用或 rules.yaml 缺少 fix_suggestions 时使用
_FALLBACK_SUGGESTION_MAP = {
    "physical": [
        {"suggestion": "减少单日最大步行距离至 3000m 以内", "expected_score_reduction": 10},
        {"suggestion": "将最长连续活动天数控制在 3 天以内", "expected_score_reduction": 8},
    ],
    "medical": [
        {"suggestion": "确保最近医院距离在 10km 以内", "expected_score_reduction": 10},
        {"suggestion": "配备随团医护人员", "expected_score_reduction": 8},
    ],
    "dignity": [
        {"suggestion": "取消强制拼房安排", "expected_score_reduction": 10},
        {"suggestion": "提供适老餐食选择", "expected_score_reduction": 8},
    ],
    "liability": [
        {"suggestion": "确保旅游保险覆盖全部行程", "expected_score_reduction": 10},
        {"suggestion": "建立应急预案 (含急救联系人)", "expected_score_reduction": 8},
    ],
    "experience": [
        {"suggestion": "减少日均景点数量至 3 个以内", "expected_score_reduction": 5},
        {"suggestion": "推迟最早出发时间至 8:00 后", "expected_score_reduction": 5},
    ],
}


class ReportGeneratorTool(BaseTool):
    name = "report_generator"
    description = "生成 JSON 和 HTML 格式的风险评估报告"
    input_schema = {
        "type": "object",
        "properties": {
            "risk_result": {"type": "object"},
            "structured_data": {"type": "object"},
        },
        "required": ["risk_result"],
    }

    def __init__(self, rule_loader: RuleLoader | None = None):
        self._rule_loader = rule_loader

    @property
    def rule_loader(self) -> RuleLoader | None:
        return self._rule_loader

    @rule_loader.setter
    def rule_loader(self, loader: RuleLoader) -> None:
        self._rule_loader = loader

    async def execute(self, risk_result=None, structured_data=None, **kwargs):
        if not risk_result:
            return ToolResult(success=False, error="risk_result is required")
        if not isinstance(risk_result, dict) or not risk_result.get("risk_level"):
            return ToolResult(success=False, error="risk_result missing risk_level")

        sd = structured_data or {}
        trip_name = sd.get("trip_name", "未知行程")
        total_days = sd.get("total_days", 0)

        summary = self._build_summary_text(risk_result)
        suggestions = risk_result.get("fix_suggestions", [])
        if not suggestions:
            suggestions = self._generate_fix_suggestions(risk_result, sd)

        report = {
            "itinerary_id": kwargs.get("itinerary_id", ""),
            "trip_name": trip_name,
            "total_days": total_days,
            "risk_level": risk_result.get("risk_level", "未知"),
            "overall_score": risk_result.get("overall_score", 0),
            "dimension_scores": risk_result.get("dimension_scores", {}),
            "triggered_kill_rules": risk_result.get("triggered_kill_rules", []),
            "stacking_risks": risk_result.get("stacking_risks", []),
            "worst_case_warnings": risk_result.get("worst_case_warnings", []),
            "unsellable_segments": risk_result.get("unsellable_segments", []),
            "fix_suggestions": suggestions,
            "summary_text": summary,
            "generated_at": "",
        }

        html = self._render_html(report)
        markdown = self._render_markdown(report)
        return ToolResult(success=True, data={
            "report_json": report,
            "report_html": html,
            "report_markdown": markdown,
        })

    def _build_summary_text(self, risk_result):
        level = risk_result.get("risk_level", "未知")
        score = risk_result.get("overall_score", 0)
        dims = risk_result.get("dimension_scores", {})
        kills = risk_result.get("triggered_kill_rules", [])
        stacks = risk_result.get("stacking_risks", [])

        parts = [f"行程风险等级：{level}（总评分 {score}/100）"]

        if dims:
            worst = max(dims.items(), key=lambda x: x[1])
            label = DIMENSION_LABELS.get(worst[0], worst[0])
            parts.append(f"最突出的风险维度为{label}（{worst[1]}分）")

        for k in kills:
            parts.append(f"触发一票否决规则 {k.get('rule_id','')}：{k.get('reason','')}")

        for s in stacks:
            parts.append(f"风险叠加：{s.get('description','')}（+{s.get('bonus_score',0)}分）")

        if level == "可售":
            parts.append("该行程风险在可控范围内，适合银发客群出行")
        elif level == "风险可控":
            parts.append("该行程存在一定风险，建议根据改进建议优化后再售")
        elif level == "高风险":
            parts.append("该行程风险较高，强烈建议优化行程设计或调整客群定位")
        elif level == "不可售":
            parts.append("该行程触发了一票否决规则，无法向银发客群销售。请先解决否决项后重新评估")

        return "。".join(parts) + "。"

    def _generate_fix_suggestions(self, risk_result, structured_data):
        """从 rules.yaml 的 fix_suggestions 节加载改进建议 (零代码新增)."""
        suggestions = []
        dim_rules = risk_result.get("triggered_dimension_rules", [])
        if not dim_rules:
            return suggestions

        # 加载建议映射 (优先 RuleLoader, 回退内置默认配置)
        suggestion_map = self._load_suggestion_map()

        by_dim = {}
        for r in dim_rules:
            d = r.get("dimension", "")
            by_dim.setdefault(d, []).append(r)

        for dim, rules in by_dim.items():
            candidates = suggestion_map.get(dim, [])
            if not candidates:
                continue
            high_score = any(r.get("score", 0) > 10 for r in rules)
            for entry in candidates[:2]:
                reduction = entry.get("expected_score_reduction", 5)
                suggestions.append({
                    "target": dim,
                    "suggestion": entry["suggestion"],
                    "expected_score_reduction": reduction if high_score else max(reduction // 2, 1),
                })

        suggestions.sort(key=lambda x: -x["expected_score_reduction"])
        return suggestions[:5]

    def _load_suggestion_map(self) -> dict:
        """从 RuleLoader 加载 fix_suggestions, 不可用时回退内置默认。"""
        if self._rule_loader is not None:
            try:
                rules = self._rule_loader.load()
                return rules.get("fix_suggestions", _FALLBACK_SUGGESTION_MAP)
            except Exception:
                pass
        return _FALLBACK_SUGGESTION_MAP

    def _render_markdown(self, report: dict) -> str:
        """生成 Markdown 格式报告."""
        level = report["risk_level"]
        score = report["overall_score"]
        dims = report.get("dimension_scores", {})
        kills = report.get("triggered_kill_rules", [])
        fixes = report.get("fix_suggestions", [])
        summary = report.get("summary_text", "")

        lines = [
            f"# 银发行程风险评估报告",
            "",
            f"**行程名称**: {report['trip_name']}  ",
            f"**总天数**: {report['total_days']} 天  ",
            f"**风险等级**: **{level}**  ",
            f"**总分**: {score}/100  ",
            "",
            "---",
            "",
            "## 五维评分",
            "",
        ]

        for dim, label in DIMENSION_LABELS.items():
            val = int(dims.get(dim, 0))
            bar = "█" * (val // 5) + "░" * (20 - val // 5)
            lines.append(f"- **{label}**: {val}/100 `{bar}`")

        lines.append("")

        if kills:
            lines.append("---")
            lines.append("")
            lines.append("## ⚠️ 一票否决规则")
            lines.append("")
            for k in kills:
                lines.append(f"- **{k.get('rule_id', '')}**: {k.get('reason', '')}")
            lines.append("")

        if fixes:
            lines.append("---")
            lines.append("")
            lines.append("## 改进建议")
            lines.append("")
            for i, f in enumerate(fixes, 1):
                reduction = f.get("expected_score_reduction", 0)
                lines.append(f"{i}. {f.get('suggestion', '')}（预期降 {reduction} 分）")
            lines.append("")

        if summary:
            lines.append("---")
            lines.append("")
            lines.append("## 风险摘要")
            lines.append("")
            lines.append(summary)
            lines.append("")

        lines.extend([
            "---",
            "",
            "*银发行程风险裁判系统 — AI 辅助评估，仅供参考*",
        ])

        return "\n".join(lines)

    def _render_html(self, report):
        level = report["risk_level"]
        score = report["overall_score"]
        dims = report.get("dimension_scores", {})
        kills = report.get("triggered_kill_rules", [])
        fixes = report.get("fix_suggestions", [])
        summary = report.get("summary_text", "")

        dim_bars = ""
        for dim, label in DIMENSION_LABELS.items():
            val = int(dims.get(dim, 0))
            color = "#16a34a" if val < 20 else ("#d97706" if val < 50 else "#dc2626")
            dim_bars += (
                f'<div style="margin-bottom:8px">'
                f'<div style="display:flex;justify-content:space-between">'
                f'<span>{label}</span><span>{val}/100</span></div>'
                f'<div style="background:#e5e7eb;border-radius:4px;height:8px">'
                f'<div style="width:{val}%;background:{color};border-radius:4px;height:8px"></div>'
                f'</div></div>')

        kill_html = ""
        if kills:
            kill_html = (
                '<h2 style="color:#dc2626">一票否决规则</h2><ul>'
                + "".join(f"<li><strong>{_h(k['rule_id'])}</strong>: {_h(k.get('reason',''))}</li>" for k in kills)
                + "</ul>")

        fix_html = ""
        if fixes:
            fix_html = (
                "<h2>改进建议</h2><ul>"
                + "".join(f"<li>{_h(f.get('suggestion',''))}（预计降低{f.get('expected_score_reduction',0)}分）</li>" for f in fixes)
                + "</ul>")

        return (
            f'<!DOCTYPE html>\n<html lang="zh-CN">\n<head><meta charset="utf-8">'
            f'<title>风险评估报告 - {_h(report["trip_name"])}</title></head>\n'
            f'<body style="font-family:-apple-system,sans-serif;max-width:800px;margin:40px auto;padding:0 20px">\n'
            f'<h1>银发行程风险评估报告</h1>\n'
            f'<p><strong>行程名称：</strong>{_h(report["trip_name"])}</p>\n'
            f'<p><strong>总天数：</strong>{report["total_days"]} 天</p>\n'
            f'<h2>评估结果</h2>\n'
            f'<p><strong>风险等级：</strong><span style="font-size:24px">{_h(level)}</span></p>\n'
            f'<p><strong>总分：</strong>{score}/100</p>\n'
            f'{dim_bars}\n{kill_html}\n{fix_html}\n'
            f'<h2>风险摘要</h2>\n<p>{_h(summary)}</p>\n'
            f'<hr><p style="color:#9ca3af">银发行程风险裁判系统 - AI 辅助评估，仅供参考</p>\n'
            f'</body></html>')
