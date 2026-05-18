"""Deploy report generator implementation."""
import os

TARGET = os.path.join(os.path.dirname(__file__), "..", "backend", "app", "services", "report_generator.py")

CODE = r'''
"""报告生成服务 -- risk_result -> JSON/HTML 报告."""
from app.agent.base import BaseTool, ToolResult

DIMENSION_LABELS = {
    "physical": "体力风险", "medical": "医疗风险",
    "dignity": "尊严风险", "liability": "责任风险",
    "experience": "体验风险"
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
        return ToolResult(success=True, data={
            "report_json": report, "report_html": html})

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
        suggestions = []
        dim_rules = risk_result.get("triggered_dimension_rules", [])
        if not dim_rules:
            return suggestions

        by_dim = {}
        for r in dim_rules:
            d = r.get("dimension", "")
            by_dim.setdefault(d, []).append(r)

        SUGGESTION_MAP = {
            "physical": [
                ("减少单日最大步行距离至3000m以内", 10),
                ("将最长连续活动天数控制在3天以内", 8),
            ],
            "medical": [
                ("确保最近医院距离在10km以内", 10),
                ("配备随团医护人员", 8),
            ],
            "dignity": [
                ("取消强制拼房安排", 10),
                ("提供适老餐食选择", 8),
            ],
            "liability": [
                ("确保旅游保险覆盖全部行程", 10),
                ("建立应急预案", 8),
            ],
            "experience": [
                ("减少日均景点数量", 5),
                ("推迟最早出发时间至8:00后", 5),
            ],
        }

        for dim, rules in by_dim.items():
            candidates = SUGGESTION_MAP.get(dim, [])
            high_score = any(r.get("score", 0) > 10 for r in rules)
            for text, reduction in candidates[:2]:
                suggestions.append({
                    "target": dim,
                    "suggestion": text,
                    "expected_score_reduction": reduction if high_score else reduction // 2,
                })

        suggestions.sort(key=lambda x: -x["expected_score_reduction"])
        return suggestions[:5]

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
                + "".join(f"<li><strong>{k['rule_id']}</strong>: {k.get('reason','')}</li>" for k in kills)
                + "</ul>")

        fix_html = ""
        if fixes:
            fix_html = (
                "<h2>改进建议</h2><ul>"
                + "".join(f"<li>{f.get('suggestion','')}（预计降低{f.get('expected_score_reduction',0)}分）</li>" for f in fixes)
                + "</ul>")

        return (
            f'<!DOCTYPE html>\n<html lang="zh-CN">\n<head><meta charset="utf-8">'
            f'<title>风险评估报告 - {report["trip_name"]}</title></head>\n'
            f'<body style="font-family:-apple-system,sans-serif;max-width:800px;margin:40px auto;padding:0 20px">\n'
            f'<h1>银发行程风险评估报告</h1>\n'
            f'<p><strong>行程名称：</strong>{report["trip_name"]}</p>\n'
            f'<p><strong>总天数：</strong>{report["total_days"]} 天</p>\n'
            f'<h2>评估结果</h2>\n'
            f'<p><strong>风险等级：</strong><span style="font-size:24px">{level}</span></p>\n'
            f'<p><strong>总分：</strong>{score}/100</p>\n'
            f'{dim_bars}\n{kill_html}\n{fix_html}\n'
            f'<h2>风险摘要</h2>\n<p>{summary}</p>\n'
            f'<hr><p style="color:#9ca3af">银发行程风险裁判系统 - AI 辅助评估，仅供参考</p>\n'
            f'</body></html>')
'''


def main():
    with open(TARGET, "w", encoding="utf-8") as f:
        f.write(CODE.lstrip())
    print(f"OK: wrote {len(CODE)} bytes to {TARGET}")


if __name__ == "__main__":
    main()
