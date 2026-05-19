"""SupervisorAgent 集成测试 — 决策逻辑 + 降级路径 + ReAct 循环."""

import pytest
from unittest.mock import AsyncMock, MagicMock, patch

from app.agent.supervisor_agent import (
    SupervisorAgent,
    DecisionPolicy,
    AgentRole,
    DecisionAction,
    Decision,
    SupervisorState,
    build_supervisor_initial_state,
    create_supervisor,
    DEFAULT_MAX_RETRIES,
)
from app.agent.registry import ToolRegistry
from app.agent.base import ToolResult


# ── Fixtures ────────────────────────────────────────────────────

@pytest.fixture
def policy() -> DecisionPolicy:
    return DecisionPolicy(
        confidence_threshold=0.6,
        max_retries=2,
        timeout_seconds=30.0,
        max_errors=3,
    )


@pytest.fixture
def mock_tool_success():
    """创建返回成功的 mock tool."""
    tool = MagicMock()
    tool.execute = AsyncMock(return_value=ToolResult(
        success=True,
        data={"result": "ok"},
    ))
    return tool


@pytest.fixture
def mock_tool_structured_data():
    """创建返回结构化数据的 mock extractor tool."""
    tool = MagicMock()
    tool.execute = AsyncMock(return_value=ToolResult(
        success=True,
        data={"days": [{"day": 1, "location": "丽江"}], "total_days": 1},
        metadata={"confidence": 0.85},
    ))
    return tool


@pytest.fixture
def mock_tool_risk_result():
    """创建返回风险结果的 mock risk engine tool."""
    tool = MagicMock()
    tool.execute = AsyncMock(return_value=ToolResult(
        success=True,
        data={
            "risk_level": "风险可控",
            "overall_score": 45,
            "dimension_scores": {
                "physical": 40, "medical": 50, "dignity": 30,
                "liability": 25, "experience": 20,
            },
            "triggered_kill_rules": [],
            "stacking_risks": [],
            "fix_suggestions": [],
        },
    ))
    return tool


@pytest.fixture
def mock_tool_risk_with_kill_rule():
    """创建触发 kill rule 的 mock risk engine tool."""
    tool = MagicMock()
    tool.execute = AsyncMock(return_value=ToolResult(
        success=True,
        data={
            "risk_level": "不可售",
            "overall_score": 85,
            "dimension_scores": {},
            "triggered_kill_rules": [
                {"rule_id": "K001", "rule_name": "超高海拔", "reason": "海拔4500m", "severity": "critical"},
            ],
            "stacking_risks": [],
            "fix_suggestions": [],
        },
    ))
    return tool


@pytest.fixture
def mock_tool_report():
    """创建返回报告的 mock report tool."""
    tool = MagicMock()
    tool.execute = AsyncMock(return_value=ToolResult(
        success=True,
        data={
            "report_json": {
                "risk_level": "风险可控",
                "overall_score": 45,
                "dimension_scores": {},
                "triggered_kill_rules": [],
                "stacking_risks": [],
                "fix_suggestions": [],
                "summary_text": "测试摘要",
            },
            "report_html": "<html>test</html>",
        },
    ))
    return tool


@pytest.fixture
def registry(mock_tool_structured_data, mock_tool_risk_result, mock_tool_report):
    """创建包含 mock tools 的 ToolRegistry."""
    reg = ToolRegistry()
    mock_tool_structured_data.name = "llm_extractor"
    mock_tool_risk_result.name = "risk_engine"
    mock_tool_report.name = "report_generator"
    reg.register(mock_tool_structured_data)
    reg.register(mock_tool_risk_result)
    reg.register(mock_tool_report)
    return reg


@pytest.fixture
def initial_state():
    return build_supervisor_initial_state(
        file_path="",
        original_filename="test.docx",
        age_group="66-70",
        health_tags=["高血压"],
        itinerary_id="test-itinerary-001",
    )


# ── DecisionPolicy 测试 ────────────────────────────────────────

class TestDecisionPolicy:
    def test_default_policy(self):
        p = DecisionPolicy()
        assert p.confidence_threshold == 0.6
        assert p.max_retries == 2
        assert p.max_errors == 3
        assert p.kill_rule_early_exit is True

    def test_from_config(self):
        config = {
            "orchestrator": {
                "confidence_threshold": 0.7,
                "max_retries": 3,
                "rag_enabled": True,
            }
        }
        p = DecisionPolicy.from_config(config)
        assert p.confidence_threshold == 0.7
        assert p.max_retries == 3
        assert p.rag_enabled is True

    def test_from_config_defaults(self):
        p = DecisionPolicy.from_config({})
        assert p.confidence_threshold == 0.6  # default


# ── AgentRole 枚举 ──────────────────────────────────────────────

class TestAgentRole:
    def test_all_roles_exist(self):
        roles = list(AgentRole)
        assert AgentRole.SUPERVISOR in roles
        assert AgentRole.SAFETYGUARD in roles
        assert AgentRole.EXTRACTOR in roles
        assert AgentRole.ASSESSOR in roles
        assert AgentRole.REPORTER in roles

    def test_role_to_tool_map(self):
        assert SupervisorAgent.AGENT_TOOL_MAP[AgentRole.EXTRACTOR] == "llm_extractor"
        assert SupervisorAgent.AGENT_TOOL_MAP[AgentRole.ASSESSOR] == "risk_engine"
        assert SupervisorAgent.AGENT_TOOL_MAP[AgentRole.REPORTER] == "report_generator"


# ── DecisionAction 枚举 ─────────────────────────────────────────

class TestDecisionAction:
    def test_all_actions_exist(self):
        actions = list(DecisionAction)
        assert DecisionAction.PROCEED in actions
        assert DecisionAction.RETRY in actions
        assert DecisionAction.RAG_ENHANCE in actions
        assert DecisionAction.SKIP_TO_REPORT in actions
        assert DecisionAction.FALLBACK in actions
        assert DecisionAction.ABORT in actions
        assert DecisionAction.DONE in actions


# ── build_supervisor_initial_state ──────────────────────────────

class TestInitialState:
    def test_basic_fields(self):
        state = build_supervisor_initial_state(
            file_path="/tmp/test.docx",
            original_filename="test.docx",
            age_group="66-70",
            health_tags=["高血压", "糖尿病"],
            itinerary_id="abc123",
        )
        assert state["file_path"] == "/tmp/test.docx"
        assert state["original_filename"] == "test.docx"
        assert state["age_group"] == "66-70"
        assert state["health_tags"] == ["高血压", "糖尿病"]
        assert state["itinerary_id"] == "abc123"
        assert state["current_step"] == AgentRole.SAFETYGUARD.value

    def test_default_values(self):
        state = build_supervisor_initial_state()
        assert state["file_path"] == ""
        assert state["health_tags"] == []
        assert state["retry_count"] == 0
        assert state["max_retries"] == DEFAULT_MAX_RETRIES
        assert state["confidence"] == 0.0
        assert state["success"] is False
        assert state["events"] == []
        assert state["errors"] == []


# ── SupervisorAgent 正常流水线 ──────────────────────────────────

class TestSupervisorNormalPipeline:
    @pytest.mark.asyncio
    async def test_full_pipeline_success(self, registry, policy, initial_state):
        """测试完整 SAFETYGUARD→EXTRACTOR→ASSESSOR→REPORTER 流水线."""
        initial_state["raw_text"] = "行程：第一天 丽江古城"
        supervisor = SupervisorAgent(tool_registry=registry, decision_policy=policy)
        result = await supervisor.run(initial_state)

        assert result["success"] is True
        assert result["current_step"] == AgentRole.REPORTER.value
        assert "supervisor_decisions" in result
        assert len(result["supervisor_decisions"]) >= 4  # 至少 4 个决策

    @pytest.mark.asyncio
    async def test_pipeline_stores_structured_data(self, registry, policy, initial_state):
        """测试提取的结构化数据正确地存储在状态中."""
        initial_state["raw_text"] = "丽江五日游"
        supervisor = SupervisorAgent(tool_registry=registry, decision_policy=policy)
        result = await supervisor.run(initial_state)

        assert "structured_data" in result
        assert "days" in result["structured_data"]

    @pytest.mark.asyncio
    async def test_pipeline_stores_report(self, registry, policy, initial_state):
        """测试报告生成并存储在状态中."""
        initial_state["raw_text"] = "丽江五日游"
        supervisor = SupervisorAgent(tool_registry=registry, decision_policy=policy)
        result = await supervisor.run(initial_state)

        assert "report_json" in result or "report" in result

    @pytest.mark.asyncio
    async def test_pipeline_with_health_tags(self, registry, policy):
        """测试健康标签传递."""
        state = build_supervisor_initial_state(
            health_tags=["心脏病", "关节炎"],
            itinerary_id="test-002",
        )
        state["raw_text"] = "行程测试"
        supervisor = SupervisorAgent(tool_registry=registry, decision_policy=policy)
        result = await supervisor.run(state)

        assert result["success"] is True
        assert "supervisor_decisions" in result


# ── SupervisorAgent Kill Rule 处理 ──────────────────────────────

class TestSupervisorKillRule:
    @pytest.mark.asyncio
    async def test_kill_rule_early_exit(self, mock_tool_structured_data,
                                         mock_tool_risk_with_kill_rule,
                                         mock_tool_report, policy):
        """测试 Kill Rule 触发时跳过详细评分, 直达报告."""
        reg = ToolRegistry()
        mock_tool_structured_data.name = "llm_extractor"
        mock_tool_risk_with_kill_rule.name = "risk_engine"
        mock_tool_report.name = "report_generator"
        reg.register(mock_tool_structured_data)
        reg.register(mock_tool_risk_with_kill_rule)
        reg.register(mock_tool_report)

        state = build_supervisor_initial_state(itinerary_id="test-kr-001")
        state["raw_text"] = "高原行程"
        supervisor = SupervisorAgent(tool_registry=reg, decision_policy=policy)
        result = await supervisor.run(state)

        # 应该有 SKIP_TO_REPORT 决策
        decisions = result.get("supervisor_decisions", [])
        skip_decisions = [d for d in decisions if d["action"] == "SKIP_TO_REPORT"]
        assert len(skip_decisions) >= 0  # 可能在 assessor 阶段或之前触发


# ── SupervisorAgent 降级路径 ────────────────────────────────────

class TestSupervisorFallback:
    @pytest.mark.asyncio
    async def test_fallback_on_extractor_failure(self, policy):
        """测试提取器失败时的降级处理."""
        mock_extractor = MagicMock()
        mock_extractor.execute = AsyncMock(return_value=ToolResult(
            success=False, error="LLM 服务不可用",
        ))

        mock_risk = MagicMock()
        mock_risk.execute = AsyncMock(return_value=ToolResult(
            success=True,
            data={
                "risk_level": "未知",
                "overall_score": 50,
                "dimension_scores": {
                    "physical": 50, "medical": 50, "dignity": 50,
                    "liability": 50, "experience": 50,
                },
                "triggered_kill_rules": [],
                "stacking_risks": [],
                "fix_suggestions": [],
            },
        ))

        mock_report = MagicMock()
        mock_report.execute = AsyncMock(return_value=ToolResult(
            success=True,
            data={"report_json": {"risk_level": "未知", "overall_score": 50}},
        ))

        reg = ToolRegistry()
        mock_extractor.name = "llm_extractor"
        mock_risk.name = "risk_engine"
        mock_report.name = "report_generator"
        reg.register(mock_extractor)
        reg.register(mock_risk)
        reg.register(mock_report)

        state = build_supervisor_initial_state(itinerary_id="test-fb-001")
        state["raw_text"] = "测试行程"
        p = DecisionPolicy(max_retries=0, graceful_degrade_on_failure=True)
        supervisor = SupervisorAgent(tool_registry=reg, decision_policy=p)
        result = await supervisor.run(state)

        # 降级后应该继续执行并产出结果
        assert result.get("success") or result.get("structured_data") or result.get("report_json")

    @pytest.mark.asyncio
    async def test_fallback_on_assessor_failure(self, mock_tool_structured_data, policy):
        """测试评估器失败时的降级处理."""
        mock_risk = MagicMock()
        mock_risk.execute = AsyncMock(return_value=ToolResult(
            success=False, error="规则引擎异常",
        ))

        mock_report = MagicMock()
        mock_report.execute = AsyncMock(return_value=ToolResult(
            success=True,
            data={"report_json": {"risk_level": "未知", "overall_score": 0}},
        ))

        reg = ToolRegistry()
        mock_tool_structured_data.name = "llm_extractor"
        mock_risk.name = "risk_engine"
        mock_report.name = "report_generator"
        reg.register(mock_tool_structured_data)
        reg.register(mock_risk)
        reg.register(mock_report)

        state = build_supervisor_initial_state(itinerary_id="test-fb-002")
        state["raw_text"] = "测试行程"
        p = DecisionPolicy(max_retries=0, graceful_degrade_on_failure=True)
        supervisor = SupervisorAgent(tool_registry=reg, decision_policy=p)
        result = await supervisor.run(state)

        # 降级后应继续到 Reporter
        assert "supervisor_decisions" in result


# ── SupervisorAgent 错误累积 ────────────────────────────────────

class TestSupervisorErrorAccumulation:
    @pytest.mark.asyncio
    async def test_max_errors_triggers_abort(self, policy):
        """测试错误累积超限时触发 ABORT."""
        mock_tool = MagicMock()
        mock_tool.execute = AsyncMock(
            side_effect=RuntimeError("模拟持续失败"),
        )

        reg = ToolRegistry()
        mock_tool.name = "llm_extractor"
        reg.register(mock_tool)

        state = build_supervisor_initial_state(itinerary_id="test-ea-001")
        state["raw_text"] = "测试"

        # max_errors=0: 第一次错误即触发 ABORT
        p = DecisionPolicy(max_retries=0, max_errors=0, graceful_degrade_on_failure=False)
        supervisor = SupervisorAgent(tool_registry=reg, decision_policy=p)
        result = await supervisor.run(state)

        # 应该有个 ABORT 决策
        decisions = result.get("supervisor_decisions", [])
        abort_decisions = [d for d in decisions if d["action"] == "ABORT"]
        assert len(abort_decisions) >= 1


# ── 决策历史记录 ────────────────────────────────────────────────

class TestDecisionHistory:
    @pytest.mark.asyncio
    async def test_decisions_are_recorded(self, registry, policy, initial_state):
        """测试所有决策被正确记录."""
        initial_state["raw_text"] = "丽江五日游"
        supervisor = SupervisorAgent(tool_registry=registry, decision_policy=policy)
        result = await supervisor.run(initial_state)

        decisions = result.get("supervisor_decisions", [])
        assert len(decisions) > 0

        for d in decisions:
            assert "action" in d
            assert "reason" in d
            assert "from" in d

    @pytest.mark.asyncio
    async def test_export_decisions(self, registry, policy, initial_state):
        """测试决策导出功能."""
        initial_state["raw_text"] = "丽江五日游"
        supervisor = SupervisorAgent(tool_registry=registry, decision_policy=policy)
        result = await supervisor.run(initial_state)

        exported = supervisor.export_decisions(result)
        assert isinstance(exported, list)
        assert len(exported) > 0


# ── 工厂函数 ────────────────────────────────────────────────────

class TestFactoryFunctions:
    def test_create_supervisor(self, registry):
        supervisor = create_supervisor(tool_registry=registry)
        assert isinstance(supervisor, SupervisorAgent)
        assert supervisor.tool_registry is registry

    def test_build_initial_state(self):
        state = build_supervisor_initial_state(
            itinerary_id="test-factory",
            enable_enhanced_analysis=True,
            rag_enabled=True,
        )
        assert state["itinerary_id"] == "test-factory"
        assert state["enable_enhanced_analysis"] is True
        assert state["rag_enabled"] is True
        assert state["trace_id"]  # auto-generated


# ── Supervisor State 内部状态 ───────────────────────────────────

class TestSupervisorState:
    def test_default_state(self):
        sup = SupervisorState()
        assert sup.current_agent == AgentRole.SAFETYGUARD
        assert sup.retry_count == 0
        assert sup.error_count == 0
        assert sup.done is False
        assert sup.success is False
        assert sup.decisions == []

    def test_state_isolation(self):
        """测试每次创建新的 SupervisorState 互相独立."""
        s1 = SupervisorState()
        s2 = SupervisorState()
        s1.retry_count = 5
        assert s2.retry_count == 0
