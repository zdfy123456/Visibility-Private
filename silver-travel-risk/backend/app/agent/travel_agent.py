"""TravelAgent — 全链路行程风险评估编排 Agent。

⚠ DEPRECATED: 此模块已被 LangGraphOrchestrator (langgraph_orchestrator.py) 取代。
   新代码请使用 assess.py 的 _run_langgraph_pipeline / _run_pipeline。
   保留仅作为架构参考和向后兼容, 将在 V3 移除.
"""
# ⚠ 已弃用 — 请使用 LangGraphOrchestrator
# 原功能: 接收行程文件 → 文档解析 → LLM 提取 → 风险引擎 → 报告生成。
# 对应 Spec: specs/interfaces/agent_pipeline.json (4 步流水线)。
#
# 与 AgentRunner 的关系:
#   AgentRunner — 通用顺序流水线执行器 (runner.py)
#   TravelAgent   — 业务语义封装层：安全门禁 + 上下文映射 + early-exit + 持久化
#
# API 层通过 TravelAgent.run() 调用，不直接接触 AgentRunner。

from dataclasses import dataclass, field
from typing import Any, ClassVar

from app.agent.base import ToolResult
from app.agent.registry import ToolRegistry
from app.agent.safety import check_rate_limit, strip_pii, validate_file

# ---- 请求/响应数据结构 ----

@dataclass
class TravelAssessRequest:
    """一次行程风险评估请求的完整上下文。

    对应 spec: agent_pipeline.json → example.input
    """
    file_path: str
    original_filename: str
    age_group: str = ""
    health_tags: list[str] = field(default_factory=list)
    client_ip: str = "127.0.0.1"
    enable_enhanced_analysis: bool = False


@dataclass
class TravelAssessResult:
    """一次风险评估的完整输出。

    对应 spec: agent_pipeline.json → example.output
    """
    success: bool
    itinerary_id: str | None = None
    risk_level: str = "未知"
    overall_score: float = 0
    dimension_scores: dict = field(default_factory=dict)
    triggered_kill_rules: list[dict] = field(default_factory=list)
    stacking_risks: list[dict] = field(default_factory=list)
    fix_suggestions: list[dict] = field(default_factory=list)
    worst_case_warnings: list[dict] = field(default_factory=list)
    unsellable_segments: list[dict] = field(default_factory=list)
    summary_text: str = ""
    report_json: dict | None = None
    report_html: str = ""
    error: str | None = None
    pipeline_trace: list[dict] = field(default_factory=list)


# ---- TravelAgent ----

class TravelAgent:
    """银发行程风险分析 Agent — 全链路编排器。

    职责:
      1. 安全门禁: 文件验证 + 速率限制
      2. 工具编排: 按 agent_pipeline.json 顺序调用 4 个工具
      3. PII 剥离: Step 1→2 之间自动执行
      4. 上下文映射: 上一步输出 → 下一步输入
      5. early-exit: Kill Rule 触发时跳过后续评分
      6. 持久化: itineraries + risk_reports 双表写入

    用法:
        registry = ToolRegistry()
        registry.register(DocumentParserTool())
        registry.register(LLMExtractorTool(...))
        registry.register(RiskEngineAgent(...))
        registry.register(ReportGeneratorTool())

        agent = TravelAgent(registry, redis_client=redis, db_session_factory=session)
        result = await agent.run(TravelAssessRequest(
            file_path="/tmp/upload.docx",
            original_filename="云南五日游.docx",
            age_group="60-70",
            health_tags=["高血压", "关节炎"],
        ))
    """

    PIPELINE_STEPS: ClassVar[list[dict[str, object]]] = [
        {"step": 1, "tool": "document_parser",  "label": "解析文档"},
        {"step": 2, "tool": "llm_extractor",    "label": "AI 提取结构化数据"},
        {"step": 3, "tool": "risk_engine",       "label": "评估风险"},
        {"step": 4, "tool": "report_generator",  "label": "生成报告"},
    ]

    def __init__(self, registry: ToolRegistry,
                 redis_client=None,
                 db_session_factory=None):
        self.registry = registry
        self.redis = redis_client
        self.db_factory = db_session_factory

    # ---- 主入口 ----

    async def run(self, request: TravelAssessRequest) -> TravelAssessResult:
        """执行全链路评估流水线。

        Args:
            request: 包含文件路径、客群标签、安全参数的请求对象

        Returns:
            TravelAssessResult — 完整的风险评估结果
        """
        trace: list[dict] = []
        ctx: dict[str, Any] = {
            "file_path": request.file_path,
            "original_filename": request.original_filename,
            "health_tags": request.health_tags,
            "age_group": request.age_group,
        }

        # ==== Gate 0: 安全门禁 ====
        gate = await self._safety_gates(request)
        if not gate.success:
            return self._fail("安全门禁未通过", gate.error, trace)

        # ==== Step 1: 文档解析 ====
        s1 = await self._step1_parse_document(ctx)
        trace.append(s1)
        if not s1["success"]:
            return self._fail("文档解析失败", s1.get("error"), trace)
        ctx["raw_text"] = s1["data"]["raw_text"]

        # ==== PII 剥离 (Step 1→2 之间) ====
        ctx["raw_text"] = strip_pii(ctx["raw_text"])

        # ==== Step 2: LLM 提取 ====
        s2 = await self._step2_extract_with_llm(ctx)
        trace.append(s2)
        if not s2["success"]:
            return self._fail("LLM 提取失败", s2.get("error"), trace)
        ctx["structured_data"] = s2["data"]

        # ==== 数据库: 写入 itinerary ====
        itinerary_id = await self._save_itinerary(ctx)
        ctx["itinerary_id"] = itinerary_id

        # ==== Step 3: 风险引擎 ====
        s3 = await self._step3_assess_risk(ctx, request.enable_enhanced_analysis)
        trace.append(s3)
        if not s3["success"]:
            return self._fail("风险评估失败", s3.get("error"), trace)
        ctx["risk_result"] = s3["data"]

        # ==== Step 4: 报告生成 ====
        s4 = await self._step4_generate_report(ctx)
        trace.append(s4)
        if not s4["success"]:
            return self._fail("报告生成失败", s4.get("error"), trace)
        report = s4["data"]

        # ==== 数据库: 写入 risk_report ====
        await self._save_report(itinerary_id, ctx["risk_result"], report)

        # ==== 构建结果 ====
        risk = ctx["risk_result"]
        rpt = report.get("report_json", {})
        return TravelAssessResult(
            success=True,
            itinerary_id=itinerary_id,
            risk_level=risk.get("risk_level", "未知"),
            overall_score=risk.get("overall_score", 0),
            dimension_scores=risk.get("dimension_scores", {}),
            triggered_kill_rules=risk.get("triggered_kill_rules", []),
            stacking_risks=risk.get("stacking_risks", []),
            fix_suggestions=risk.get("fix_suggestions", []),
            worst_case_warnings=risk.get("worst_case_warnings", []),
            unsellable_segments=risk.get("unsellable_segments", []),
            summary_text=rpt.get("summary_text", ""),
            report_json=rpt,
            report_html=report.get("report_html", ""),
            pipeline_trace=trace,
        )

    # ---- 安全门禁 ----

    async def _safety_gates(self, request: TravelAssessRequest) -> ToolResult:
        """执行安全门禁。

        agent_pipeline.json safety_gates:
          before_1: 文件类型白名单 (.docx/.pdf) + 大小上限 10MB
          before_2: 速率限制 (单 IP 10次/分钟)
        """
        if not validate_file(request.file_path):
            return ToolResult(success=False, error="文件类型不支持或大小超限 (上限 10MB)")
        if self.redis and not await check_rate_limit(request.client_ip, self.redis):
            return ToolResult(success=False, error="请求过于频繁，请稍后重试")
        return ToolResult(success=True)

    # ---- 流水线步骤 ----

    async def _step1_parse_document(self, ctx: dict) -> dict:
        """Step 1: 文档解析 → raw_text。

        对应: agent_pipeline.json pipeline.steps[0]
        Spec:  interfaces/document_parser.json
        """
        return await self._invoke("document_parser", 1, file_path=ctx["file_path"])

    async def _step2_extract_with_llm(self, ctx: dict) -> dict:
        """Step 2: LLM 结构化提取 → structured_data。

        对应: agent_pipeline.json pipeline.steps[1]
        Spec:  interfaces/llm_extractor.json
        """
        return await self._invoke("llm_extractor", 2,
                                  raw_text=ctx["raw_text"],
                                  health_tags=ctx.get("health_tags", []))

    async def _step3_assess_risk(self, ctx: dict, enhanced: bool = False) -> dict:
        """Step 3: 风险引擎评估 → risk_result。

        对应: agent_pipeline.json pipeline.steps[2]
        Spec:  interfaces/risk_engine.json
        """
        return await self._invoke("risk_engine", 3,
                                  structured_data=ctx["structured_data"],
                                  health_tags=ctx.get("health_tags", []),
                                  enable_enhanced_analysis=enhanced)

    async def _step4_generate_report(self, ctx: dict) -> dict:
        """Step 4: 报告生成 → report_json + report_html。

        对应: agent_pipeline.json pipeline.steps[3]
        Spec:  interfaces/report_generator.json
        """
        return await self._invoke("report_generator", 4,
                                  risk_result=ctx["risk_result"],
                                  structured_data=ctx.get("structured_data", {}),
                                  itinerary_id=ctx.get("itinerary_id", ""),
                                  original_filename=ctx.get("original_filename", ""))

    async def _invoke(self, tool_name: str, step: int, **kwargs) -> dict:
        """统一工具调用包装。"""
        tool = self.registry.get(tool_name)
        if tool is None:
            return {"step": step, "tool": tool_name, "success": False,
                    "error": f"{tool_name} 未注册"}
        result = await tool.execute(**kwargs)
        return {
            "step": step, "tool": tool_name,
            "success": result.success,
            "data": result.data,
            "error": result.error,
            "metadata": result.metadata,
        }

    # ---- 持久化接口 (预留) ----

    async def _save_itinerary(self, ctx: dict) -> str:
        """保存行程数据到 itineraries 表。

        Returns: itinerary_id (UUID 字符串)

        TODO: 实现 — 当前返回 mock UUID。
        需要将 ctx.structured_data + raw_text + age_group + health_tags 写入 DB。
        """
        import uuid
        return str(uuid.uuid4())

    async def _save_report(self, itinerary_id: str,
                           risk_result: dict, report: dict) -> None:
        """保存评估报告到 risk_reports 表。

        TODO: 实现 — 需要将 risk_result 写入 DB，关联 itinerary_id 外键。
        """
        pass

    # ---- 辅助 ----

    def _fail(self, message: str, detail: object,
              trace: list[dict]) -> TravelAssessResult:
        return TravelAssessResult(success=False, error=f"{message}: {detail or ''}",
                                  pipeline_trace=trace)

    def get_pipeline_definition(self) -> list[dict]:
        """返回流水线步骤定义 (用于前端展示处理进度条)。"""
        return [{"step": s["step"], "tool": s["tool"], "label": s["label"]}
                for s in self.PIPELINE_STEPS]
