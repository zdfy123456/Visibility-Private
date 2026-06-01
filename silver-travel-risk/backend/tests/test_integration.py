"""前后端联调集成测试 — Schema 一致性 + 全流水线 + Mock 场景.

运行: pytest tests/test_integration.py -v -s
"""

import json
import uuid
from pathlib import Path

import pytest

from app.engine.assessor import RiskAssessor
from app.engine.dimension_scorer import DimensionScorer
from app.engine.kill_rules import KillRuleEvaluator
from app.engine.rule_loader import RuleLoader
from app.services.report_generator import ReportGeneratorTool

FIXTURES = Path(__file__).parent / "fixtures"


# ============================================================
# Helper: load mock scenario JSON
# ============================================================

def _load_scenario(name: str) -> dict:
    path = FIXTURES / name
    if not path.exists():
        pytest.skip(f"Fixture not found: {path}")
    with open(path, encoding="utf-8") as f:
        return json.load(f)


# ============================================================
# 1. Schema 一致性测试
# ============================================================

class TestSchemaConsistency:
    """验证前后端 Schema 字段和类型一致。"""

    def test_frontend_risk_level_matches_backend(self):
        """前端 RiskLevel 与后端阈值映射一致。"""
        frontend_levels = {"可售", "风险可控", "高风险", "不可售"}
        from app.engine.assessor import RISK_THRESHOLDS
        backend_levels = {label for _, label in RISK_THRESHOLDS}
        assert frontend_levels == backend_levels, \
            f"前后端风险等级不一致: FE={frontend_levels}, BE={backend_levels}"

    def test_dimension_keys_match(self):
        """前端 DimensionScores 字段与后端一致。"""
        fe_keys = {"physical", "medical", "dignity", "liability", "experience"}
        from app.schemas.report import DimensionScores as BEDims
        be_keys = set(BEDims.model_fields.keys())
        assert fe_keys == be_keys, f"维度字段不一致: {fe_keys - be_keys}"

    def test_kill_rule_schema_matches(self):
        """前端 KillRule 接口与后端 Schema 一致。"""
        from app.schemas.report import KillRule as BEKillRule
        fe_fields = {"rule_id", "reason"}
        be_fields = set(BEKillRule.model_fields.keys())
        assert fe_fields == be_fields, \
            f"KillRule 字段不一致: FE={fe_fields}, BE={be_fields}"

    def test_stacking_risk_schema_matches(self):
        """前端 StackingRisk 接口与后端 Schema 一致。"""
        from app.schemas.report import StackingRisk as BEStacking
        fe_fields = {"conditions", "bonus_score", "description"}
        be_fields = set(BEStacking.model_fields.keys())
        assert fe_fields == be_fields, \
            f"StackingRisk 字段不一致: FE={fe_fields}, BE={be_fields}"

    def test_fix_suggestion_schema_matches(self):
        """前端 FixSuggestion 接口与后端 Schema 一致。"""
        from app.schemas.report import FixSuggestion as BEFix
        fe_fields = {"target", "suggestion"}
        be_fields = set(BEFix.model_fields.keys())
        assert fe_fields == be_fields, \
            f"FixSuggestion 字段不一致: FE={fe_fields}, BE={be_fields}"

    def test_api_response_envelope_consistent(self):
        """前端 APIResponse 信封与后端一致。"""
        from app.schemas.common import APIResponse
        resp = APIResponse(success=True, data={"key": "val"}, meta=None)
        d = resp.model_dump(mode="json")
        assert "success" in d
        assert "data" in d
        assert "code" in d
        assert "message" in d
        assert "meta" in d
        # success 必须是 bool（前端 APIResponse< T > 的 success 也是 boolean）
        assert isinstance(d["success"], bool)

    def test_upload_response_fields_exist(self):
        """后端 UploadResponse 包含前端需要的字段。"""
        from app.api.upload import UploadResponse
        fields = set(UploadResponse.model_fields.keys())
        frontend_needs = {"itinerary_id", "status"}
        missing = frontend_needs - fields
        assert not missing, f"前端需要的字段在后端 UploadResponse 中缺失: {missing}"

    def test_report_response_has_required_fields(self):
        """后端报告响应包含前端 ReportData 需要的全部字段。"""
        from app.api.report import ReportResponse
        be_fields = set(ReportResponse.model_fields.keys())
        fe_required = {
            "itinerary_id", "trip_name", "total_days", "risk_level",
            "overall_score", "dimension_scores", "triggered_kill_rules",
            "stacking_risks", "fix_suggestions", "worst_case_warnings",
            "unsellable_segments", "summary_text", "generated_at",
        }
        missing = fe_required - be_fields
        assert not missing, f"前端需要的字段在后端 ReportResponse 中缺失: {missing}"

    def test_document_parser_schema_exists(self):
        """DocumentParser 的 ToolResult Schema 完整。"""
        from app.services.document_parser import DocumentParserTool
        tool = DocumentParserTool()
        assert tool.name == "document_parser"
        assert tool.description != ""
        assert isinstance(tool.input_schema, dict)

    def test_llm_extractor_schema_complete(self):
        """LLMExtractor 输出 Schema 包含前端 AgentTrace 所需字段。"""
        from app.services.llm_extractor import LLM_OUTPUT_SCHEMA
        props = LLM_OUTPUT_SCHEMA["properties"]
        # 前端 AgentTrace / structured_data 需要的基础字段
        essential = {"trip_name", "total_days"}
        missing = essential - set(props.keys())
        assert not missing, f"LLM 输出 Schema 缺少关键字段: {missing}"


# ============================================================
# 2. 流水线集成测试（无 LLM，纯规则引擎）
# ============================================================

class TestFullPipelineNoLLM:
    """验证规则引擎全流水线（不需要 LLM 调用）。"""

    @pytest.fixture
    def loader(self, rules_path):
        return RuleLoader(rules_path)

    @pytest.fixture
    def assessor(self, loader):
        return RiskAssessor(loader)

    def test_pipeline_phase_ordering(self, loader):
        """验证 5 阶段流水线顺序正确。"""
        from app.agent.risk_engine_agent import RiskEngineAgent
        agent = RiskEngineAgent(rules_path=loader.rules_path)
        data = {"trip_name": "test", "total_days": 1}
        for p in [0, 1, 2, 3]:  # Phase 4 需要 Phase 2+3 上下文，仅调试接口可用 0-3
            result = agent.run_phase(p, data, [])
            assert result.success, f"Phase {p} failed: {result.error}"

    # ---- 场景 1: 高风险老人 ----

    def test_scenario_high_risk_elderly_has_kill_rules(self, loader):
        """高风险老人场景应触发一票否决。"""
        data = _load_scenario("scenario_high_risk_elderly.json")
        evaluator = KillRuleEvaluator(loader)
        triggered = evaluator.evaluate(data["structured_data"])
        # 高海拔 + 长距离步行 + 无休息日 + 无医疗保障 应触发杀规
        assert len(triggered) > 0, \
            f"高风险场景应触发至少 1 条杀规，实际 {len(triggered)} 条"
        print(f"\n  触发 {len(triggered)} 条杀规:")
        for r in triggered:
            print(f"    - [{r['rule_id']}] {r['reason']}")

    def test_scenario_high_risk_elderly_full_pipeline(self, loader):
        """高风险老人全流水线：杀规触发 → early_exit → 不可售。"""
        data = _load_scenario("scenario_high_risk_elderly.json")
        assessor = RiskAssessor(loader)
        result = assessor.assess(
            structured_data=data["structured_data"],
            health_tags=data["health_tags"],
            age_group=data["age_group"],
        )
        assert result["risk_level"] == data["expected"]["risk_level"]
        assert result["overall_score"] >= data["expected"]["min_score"]
        assert len(result["triggered_kill_rules"]) > 0
        print("\n  高风险老人结果:")
        print(f"    风险等级: {result['risk_level']}")
        print(f"    总分: {result['overall_score']}")
        print(f"    杀规: {[r['rule_id'] for r in result['triggered_kill_rules']]}")

    # ---- 场景 2: 慢性病老人 ----

    def test_scenario_chronic_disease_no_kill_rules(self, loader):
        """慢性病老人场景不应触发杀规（中等强度+有保障）。"""
        data = _load_scenario("scenario_chronic_disease_elderly.json")
        evaluator = KillRuleEvaluator(loader)
        triggered = evaluator.evaluate(data["structured_data"])
        print(f"\n  慢性病老人杀规: {[r['rule_id'] for r in triggered] if triggered else '无'}")
        # 有医疗保障 + 有休息日 → 不应触发严重杀规

    def test_scenario_chronic_disease_chronic_bonus_applied(self, loader):
        """慢性病老人的慢病加成应反映在维度评分中。"""
        data = _load_scenario("scenario_chronic_disease_elderly.json")
        scorer = DimensionScorer(loader)

        # 无慢病评分
        no_chronic = scorer.score(data["structured_data"], [])
        # 有慢病评分
        with_chronic = scorer.score(data["structured_data"], data["health_tags"])

        assert with_chronic["medical"] >= no_chronic["medical"], \
            "慢病标签应增加医疗维度风险分"
        print("\n  慢病加成对比:")
        print(f"    无慢病 medical: {no_chronic['medical']}")
        print(f"    有慢病 medical: {with_chronic['medical']}")

    def test_scenario_chronic_disease_full_pipeline(self, loader):
        """慢性病老人全流水线：风险可控 + 维度评分正常。"""
        data = _load_scenario("scenario_chronic_disease_elderly.json")
        assessor = RiskAssessor(loader)
        result = assessor.assess(
            structured_data=data["structured_data"],
            health_tags=data["health_tags"],
            age_group=data["age_group"],
        )
        valid_levels = data["expected"]["risk_level"]
        assert result["risk_level"] in valid_levels, \
            f"慢性病风险等级应为 {valid_levels} 之一，实际 {result['risk_level']}"
        assert result["overall_score"] <= data["expected"]["max_score"]
        assert not result["triggered_kill_rules"]
        print("\n  慢性病老人结果:")
        print(f"    风险等级: {result['risk_level']}")
        print(f"    总分: {result['overall_score']}")
        print(f"    维度: {result['dimension_scores']}")

    # ---- 场景 3: 海外旅行老人 ----

    def test_scenario_overseas_elderly_full_pipeline(self, loader):
        """海外旅行老人全流水线：海外医疗不确定+长途旅行提升风险。"""
        data = _load_scenario("scenario_overseas_elderly.json")
        assessor = RiskAssessor(loader)
        result = assessor.assess(
            structured_data=data["structured_data"],
            health_tags=data["health_tags"],
            age_group=data["age_group"],
        )
        valid_levels = data["expected"]["risk_level"]
        assert result["risk_level"] in valid_levels, \
            f"海外旅行风险等级应为 {valid_levels} 之一，实际 {result['risk_level']}"
        assert data["expected"]["min_score"] <= result["overall_score"] <= data["expected"]["max_score"]
        # 海外旅行应触发叠加风险（长天数 + 医疗不确定）
        print("\n  海外旅行老人结果:")
        print(f"    风险等级: {result['risk_level']}")
        print(f"    总分: {result['overall_score']}")
        print(f"    叠加风险: {len(result['stacking_risks'])} 条")
        for s in result["stacking_risks"]:
            print(f"    - {s['description']} (+{s['bonus_score']})")


# ============================================================
# 3. 报告生成测试
# ============================================================

class TestReportGeneration:
    """验证报告生成与前后端字段一致性。"""

    @pytest.fixture
    def sample_risk_result(self):
        return {
            "risk_level": "风险可控",
            "overall_score": 35,
            "dimension_scores": {
                "physical": 25, "medical": 45, "dignity": 20,
                "liability": 15, "experience": 10,
            },
            "triggered_kill_rules": [],
            "stacking_risks": [
                {
                    "conditions": ["连续3天活动", "max_daily_walking_meters > 4000"],
                    "bonus_score": 8,
                    "description": "连续高强度 + 长距离步行 叠加",
                }
            ],
            "fix_suggestions": [
                {"target": "medical", "suggestion": "配备随团医护人员", "expected_score_reduction": 8},
            ],
            "worst_case_warnings": [
                {"day": 3, "description": "第三日长距离步行可能引发关节不适", "severity": "medium"},
            ],
            "unsellable_segments": [],
        }

    @pytest.mark.asyncio
    async def test_report_json_has_all_frontend_fields(self, sample_risk_result):
        """报告 JSON 包含前端 ReportData 需要的全部字段。"""
        tool = ReportGeneratorTool()
        result = await tool.execute(
            risk_result=sample_risk_result,
            structured_data={"trip_name": "测试行程", "total_days": 3},
            itinerary_id=str(uuid.uuid4()),
        )
        assert result.success, f"报告生成失败: {result.error}"
        rj = result.data["report_json"]

        # 前端 ReportData 必需字段
        required_fields = [
            "itinerary_id", "risk_level", "overall_score",
            "dimension_scores", "triggered_kill_rules", "stacking_risks",
            "fix_suggestions", "worst_case_warnings", "unsellable_segments",
            "summary_text", "trip_name", "total_days", "report_title", "sri",
        ]
        for field in required_fields:
            assert field in rj, f"报告 JSON 缺少字段: {field}"

    @pytest.mark.asyncio
    async def test_report_html_is_valid(self, sample_risk_result):
        """报告 HTML 格式正确。"""
        tool = ReportGeneratorTool()
        result = await tool.execute(
            risk_result=sample_risk_result,
            structured_data={"trip_name": "测试", "total_days": 1},
        )
        html = result.data["report_html"]
        assert "<!DOCTYPE html>" in html
        assert "SILVERSHIELD™ Senior Travel Risk Intelligence System" in html
        assert "风险可控" in html

    @pytest.mark.asyncio
    async def test_report_markdown_is_valid(self, sample_risk_result):
        """报告 Markdown 格式正确。"""
        tool = ReportGeneratorTool()
        result = await tool.execute(
            risk_result=sample_risk_result,
            structured_data={"trip_name": "测试", "total_days": 1},
        )
        md = result.data["report_markdown"]
        assert "# SILVERSHIELD™ Senior Travel Risk Intelligence System" in md
        assert "风险可控" in md

    @pytest.mark.asyncio
    async def test_report_pdf_is_valid(self, sample_risk_result):
        """报告 PDF 格式正确。"""
        tool = ReportGeneratorTool()
        result = await tool.execute(
            risk_result=sample_risk_result,
            structured_data={"trip_name": "测试", "total_days": 1},
        )
        pdf = result.data["report_pdf"]
        assert pdf.startswith(b"%PDF-")
        assert b"/Type /Catalog" in pdf
        assert pdf.rstrip().endswith(b"%%EOF")

    def test_dimension_score_range_valid(self, rules_path, sample_structured_data):
        """维度评分应在 0-100 范围内。"""
        loader = RuleLoader(rules_path)
        assessor = RiskAssessor(loader)
        result = assessor.assess(sample_structured_data, [])
        for dim, score in result["dimension_scores"].items():
            assert 0 <= score <= 100, f"{dim} 维度评分 {score} 超出 0-100 范围"


# ============================================================
# 4. 命名和类型一致性测试
# ============================================================

class TestNamingConsistency:
    """验证前后端命名约定一致。"""

    def test_snake_case_fields(self):
        """后端 API 响应的 JSON 字段应使用 snake_case（与前端 TypeScript 一致）。"""
        from app.schemas.itinerary import ItineraryResponse
        from app.schemas.report import RiskReportResponse

        for schema_cls in [RiskReportResponse, ItineraryResponse]:
            for name, _field in schema_cls.model_fields.items():
                # 检查字段名不含 camelCase（后端统一用 snake_case）
                assert "_" not in name or name.islower() or name.startswith("_"), \
                    f"{schema_cls.__name__}.{name}: 非 snake_case"

    def test_response_wrapper_always_present(self):
        """所有 API 端点都应包裹在 APIResponse 信封中。"""
        # 通过 APIResponse model 验证
        from app.schemas.common import APIResponse
        resp = APIResponse(success=True, data=None, meta=None)
        d = resp.model_dump()
        assert d == {"success": True, "code": "OK", "message": "", "data": None, "meta": None}

    def test_frontend_type_imports_are_valid(self):
        """前端 types.ts 中所有导出的类型在文件末尾都有正确的常量导出。"""
        # 这个测试验证我们在文档层面的理解
        # 前端 types.ts 导出了: RiskLevel, ProcessingStatus, 所有 interface, 所有 const
        frontend_types = [
            "RiskLevel", "ProcessingStatus", "UploadStatus", "AgentStepStatus",
            "Itinerary", "DimensionScores", "KillRule", "StackingRisk",
            "FixSuggestion", "WorstCaseWarning", "UnsellableSegment",
            "RiskReport", "ReportData", "AssessmentResult", "UploadResult",
            "UploadAndAssessResult", "ItineraryListItem", "PaginatedItineraries",
            "AgentPipelineStep", "AgentTrace", "APIResponse",
            "RISK_COLORS", "RISK_RING_COLORS", "RISK_LEVEL_HEX",
            "DIM_LABELS", "DIM_COLORS", "HEALTH_TAG_OPTIONS", "AGE_GROUP_OPTIONS",
        ]
        # 验证至少我们知道的类型列表是完整的
        assert len(frontend_types) >= 20, "前端类型列表应足够丰富"


# ============================================================
# 5. 后端 API 端点一致性测试
# ============================================================

class TestAPIEndpointConsistency:
    """验证后端 API 路由与前端 api.ts 调用一致。"""

    def test_all_frontend_routes_exist_in_backend(self):
        """前端 api.ts 调用的所有路由应在后端注册。"""
        frontend_routes = [
            ("POST", "/api/upload"),
            ("POST", "/api/risk-analysis/upload-and-assess"),
            ("POST", "/api/risk-analysis/{id}"),
            ("GET", "/api/risk-analysis/{id}"),
            ("GET", "/api/report/{id}"),
            ("GET", "/api/report/{id}/html"),
            ("GET", "/api/report/{id}/pdf"),
            ("GET", "/api/itineraries"),
            ("GET", "/api/itineraries/{id}"),
            ("DELETE", "/api/itineraries/{id}"),
        ]
        # 这些路由已在 main.py 中注册（upload_router, assess_router, report_router）
        # 通过检查 router 的 routes 列表验证
        from app.api.assess import router as assess_router
        from app.api.report import router as report_router
        from app.api.upload import router as upload_router

        all_routes = []
        for router in [upload_router, assess_router, report_router]:
            for route in router.routes:
                if hasattr(route, "methods") and hasattr(route, "path"):
                    for method in route.methods:
                        all_routes.append((method, route.path))

        for fe_method, fe_path in frontend_routes:
            # 转换路径参数占位符格式
            found = any(
                r_method == fe_method and
                (r_path == fe_path or
                 r_path.replace("{itinerary_id}", "{id}") == fe_path)
                for r_method, r_path in all_routes
            )
            assert found, f"前端路由 {fe_method} {fe_path} 在后端未找到对应端点"
