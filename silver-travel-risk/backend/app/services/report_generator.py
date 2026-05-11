"""报告生成服务 — risk_result → JSON/HTML 报告.

将 RiskAssessor 输出渲染为用户可读的风险评估报告，
支持 JSON (API) 和 HTML (人类阅读) 两种格式。
"""

from app.agent.base import BaseTool, ToolResult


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

    def __init__(self):
        pass

    async def execute(self, risk_result: dict = None, structured_data: dict = None,
                      **kwargs) -> ToolResult:
        """将评估结果渲染为完整报告。

        Args:
            risk_result: RiskAssessor.assess() 的输出
                {risk_level, overall_score, dimension_scores,
                 triggered_kill_rules, stacking_risks, fix_suggestions}
            structured_data: 原始结构化行程数据 (用于上下文引用)

        Returns:
            ToolResult.data = {
                "report_json": dict,   # 完整报告 JSON (API 响应格式)
                "report_html": str,    # HTML 渲染 (人类阅读)
            }
        """
        raise NotImplementedError

    def _build_summary_text(self, risk_result: dict) -> str:
        """生成风险摘要文案."""
        raise NotImplementedError

    def _generate_fix_suggestions(self, risk_result: dict, structured_data: dict) -> list[dict]:
        """根据触发的规则生成改进建议."""
        raise NotImplementedError

    def _render_html(self, report: dict) -> str:
        """将完整报告渲染为 HTML."""
        raise NotImplementedError
