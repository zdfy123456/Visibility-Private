"""LangGraph Orchestrator 单元测试 — 6 节点 StateGraph + 条件边"""

import pytest
from unittest.mock import AsyncMock, MagicMock, patch

from app.agent.base import ToolResult
from app.agent.registry import ToolRegistry
from app.agent.agent_state import AgentState
from app.agent.risk_engine_tool import RiskEngineTool
from app.agent.langgraph_orchestrator import (
    LangGraphOrchestrator,
    OrchestratorConfig,
    build_initial_state,
    create_orchestrator,
)


@pytest.fixture
def mock_registry():
    """返回含 4 个 mock 工具的工具注册表."""
    reg = ToolRegistry()

    doc_tool = AsyncMock()
    doc_tool.execute.return_value = ToolResult(
        success=True, data={"raw_text": "云南丽江五日游行程文本"}, metadata={})
    doc_tool.name = "document_parser"

    llm_tool = AsyncMock()
    llm_tool.execute.return_value = ToolResult(
        success=True,
        data={
            "trip_name": "云南丽江五日游",
            "total_days": 5,
            "max_altitude": 2400,
            "max_daily_walking_meters": 3500,
        },
        metadata={"confidence": 0.85},
    )
    llm_tool.name = "llm_extractor"

    risk_tool = AsyncMock()
    risk_tool.execute.return_value = ToolResult(
        success=True,
        data={
            "risk_level": "风险可控",
            "overall_score": 30,
            "dimension_scores": {"physical": 20, "medical": 30, "dignity": 15, "liability": 10, "experience": 5},
            "triggered_kill_rules": [],
            "stacking_risks": [],
            "fix_suggestions": [],
        },
        metadata={"risk_level": "风险可控"},
    )
    risk_tool.name = "risk_engine"

    rpt_tool = AsyncMock()
    rpt_tool.execute.return_value = ToolResult(
        success=True,
        data={
            "report_json": {"risk_level": "风险可控", "overall_score": 30, "dimension_scores": {}},
            "report_html": "<h1>风险评估报告</h1>",
            "report_markdown": "# 风险评估报告",
        },
        metadata={},
    )
    rpt_tool.name = "report_generator"

    reg._tools = {
        "document_parser": doc_tool,
        "llm_extractor": llm_tool,
        "risk_engine": risk_tool,
        "report_generator": rpt_tool,
    }
    return reg


@pytest.fixture
def basic_config():
    return OrchestratorConfig(
        orchestrator="langgraph",
        max_retries=1,
        confidence_threshold=0.6,
        rag_enabled=False,
    )


@pytest.fixture
def initial_state():
    return build_initial_state(
        file_path="/tmp/test_trip.docx",
        original_filename="test_trip.docx",
        age_group="60-70",
        health_tags=["高血压"],
        itinerary_id="550e8400-e29b-41d4-a716-446655440000",
    )


# ── 编译测试 ─────────────────────────────────────────────────

def test_graph_compiles(mock_registry, basic_config):
    """StateGraph 成功编译."""
    orch = LangGraphOrchestrator(mock_registry, basic_config)
    graph = orch.compile()
    assert graph is not None


def test_graph_is_cached(mock_registry, basic_config):
    """编译结果被缓存 (第二次 compile 返回同一实例)."""
    orch = LangGraphOrchestrator(mock_registry, basic_config)
    g1 = orch.compile()
    g2 = orch.compile()
    assert g1 is g2


def test_mermaid_export(mock_registry, basic_config, tmp_path):
    """Mermaid 图正常生成."""
    orch = LangGraphOrchestrator(mock_registry, basic_config)
    orch.compile()
    out = tmp_path / "workflow.md"
    mermaid = orch.render_mermaid(output_path=out)
    assert "graph TD" in mermaid
    assert "validate" in mermaid
    assert "parse" in mermaid
    assert "extract" in mermaid
    assert "rag_enhance" in mermaid
    assert "assess" in mermaid
    assert "report" in mermaid
    assert out.exists()


# ── 节点路由测试 ─────────────────────────────────────────────

def test_route_after_validate_pass(initial_state):
    """validate 成功 → route 到 parse."""
    result = LangGraphOrchestrator._route_after_validate(initial_state)
    assert result == "parse"


def test_route_after_validate_with_error(initial_state):
    """validate 有 error → route 到 report."""
    state = {**initial_state, "errors": [{"step": "validate", "error": "bad file"}]}
    result = LangGraphOrchestrator._route_after_validate(state)
    assert result == "report"


def test_route_after_parse_success(initial_state):
    """parse 有 raw_text → route 到 extract."""
    state = {**initial_state, "raw_text": "some text"}
    result = LangGraphOrchestrator._route_after_parse(state)
    assert result == "extract"


def test_route_after_parse_empty_text(initial_state):
    """parse raw_text 为空 → route 到 report."""
    state = {**initial_state, "raw_text": ""}
    result = LangGraphOrchestrator._route_after_parse(state)
    assert result == "report"


def test_route_after_extract_high_confidence(basic_config, initial_state):
    """高置信度 → route 到 assess (rag disabled)."""
    orch = LangGraphOrchestrator(MagicMock(), basic_config)
    state = {
        **initial_state,
        "structured_data": {"trip_name": "test"},
        "confidence": 0.85,
        "retry_count": 0,
    }
    result = orch._route_after_extract(state)
    assert result == "assess"


def test_route_after_extract_low_confidence_retry(basic_config, initial_state):
    """低置信度 + 有剩余重试 → route 到 extract."""
    orch = LangGraphOrchestrator(MagicMock(), basic_config)
    state = {
        **initial_state,
        "structured_data": {"trip_name": "test"},
        "confidence": 0.3,
        "retry_count": 0,
        "max_retries": 2,
    }
    result = orch._route_after_extract(state)
    assert result == "extract"


def test_route_after_extract_low_confidence_max_retries(basic_config, initial_state):
    """低置信度 + 无剩余重试 → route 到 assess."""
    orch = LangGraphOrchestrator(MagicMock(), basic_config)
    state = {
        **initial_state,
        "structured_data": {"trip_name": "test"},
        "confidence": 0.3,
        "retry_count": 2,
        "max_retries": 2,
    }
    result = orch._route_after_extract(state)
    assert result == "assess"


def test_route_after_extract_with_rag_enabled(basic_config, initial_state):
    """RAG 启用时 route 到 rag_enhance."""
    config = OrchestratorConfig(
        orchestrator="langgraph",
        max_retries=1,
        confidence_threshold=0.6,
        rag_enabled=True,
    )
    orch = LangGraphOrchestrator(MagicMock(), config)
    state = {
        **initial_state,
        "structured_data": {"trip_name": "test"},
        "confidence": 0.9,
        "retry_count": 0,
    }
    result = orch._route_after_extract(state)
    assert result == "rag_enhance"


def test_route_after_extract_no_structured_data(basic_config, initial_state):
    """无 structured_data + 已耗尽重试 → route 到 report."""
    orch = LangGraphOrchestrator(MagicMock(), basic_config)
    state = {
        **initial_state,
        "structured_data": {},
        "confidence": 0.0,
        "retry_count": 2,
        "max_retries": 2,
    }
    result = orch._route_after_extract(state)
    assert result == "report"


# ── 完整流水线测试 ───────────────────────────────────────────

@pytest.mark.asyncio
async def test_full_pipeline_success(mock_registry, basic_config, initial_state):
    """4 个工具全部 success → 完整流水线成功."""
    orch = LangGraphOrchestrator(mock_registry, basic_config)
    graph = orch.compile()

    # 注入预解析文本跳过 parse 节点 (RAW_TEXT_INJECTED 标记)
    state = {**initial_state, "raw_text": "云南丽江五日游行程", "current_step": "extract"}
    result = await graph.ainvoke(state)

    assert result.get("report_json", {}).get("risk_level") == "风险可控"
    assert result.get("risk_level") == "风险可控"
    assert result.get("overall_score") == 30


@pytest.mark.asyncio
async def test_document_parser_failure(mock_registry, basic_config, initial_state):
    """document_parser 失败 → 路由到 report (降级)."""
    mock_registry._tools["document_parser"].execute.return_value = ToolResult(
        success=False, error="文件损坏, 无法解析", data={})

    orch = LangGraphOrchestrator(mock_registry, basic_config)
    graph = orch.compile()

    result = await graph.ainvoke(initial_state)

    errors = result.get("errors", [])
    assert len(errors) >= 1


@pytest.mark.asyncio
async def test_llm_extract_retry_then_success(mock_registry, basic_config, initial_state):
    """LLM 第 1 次失败 → 重试 → 第 2 次成功."""
    call_count = [0]

    async def extract_side_effect(**kwargs):
        call_count[0] += 1
        if call_count[0] == 1:
            return ToolResult(success=False, error="临时网络错误", data={})
        return ToolResult(
            success=True,
            data={"trip_name": "云南游", "total_days": 3, "max_altitude": 2000},
            metadata={"confidence": 0.8},
        )

    mock_registry._tools["llm_extractor"].execute = AsyncMock(side_effect=extract_side_effect)

    orch = LangGraphOrchestrator(mock_registry, basic_config)
    graph = orch.compile()

    state = {**initial_state, "raw_text": "云南游行程文本", "current_step": "extract", "max_retries": 2}
    result = await graph.ainvoke(state)

    assert call_count[0] == 2
    assert result.get("risk_level") == "风险可控"


@pytest.mark.asyncio
async def test_kill_rule_early_exit(mock_registry, basic_config, initial_state):
    """Kill Rule 触发 → 直接路由到 report (跳过 rag_enhance)."""
    mock_registry._tools["risk_engine"].execute.return_value = ToolResult(
        success=True,
        data={
            "risk_level": "不可售",
            "overall_score": 100,
            "dimension_scores": {},
            "triggered_kill_rules": [{"id": "K001", "reason": "海拔超过3500米"}],
            "stacking_risks": [],
            "fix_suggestions": [],
        },
        metadata={"risk_level": "不可售"},
    )

    orch = LangGraphOrchestrator(mock_registry, basic_config)
    graph = orch.compile()

    state = {**initial_state, "raw_text": "高海拔行程", "current_step": "extract",
             "structured_data": {"max_altitude": 4000}, "confidence": 0.9}
    result = await graph.ainvoke(state)

    assert result.get("risk_level") == "不可售"
    assert result.get("overall_score") == 100
    assert len(result.get("triggered_kill_rules", [])) == 1


@pytest.mark.asyncio
async def test_rag_enhance_skipped_when_disabled(mock_registry, basic_config, initial_state):
    """RAG disabled → rag_enhance 节点跳过."""
    orch = LangGraphOrchestrator(mock_registry, basic_config)
    graph = orch.compile()

    state = {**initial_state, "raw_text": "test", "current_step": "rag_enhance",
             "structured_data": {"trip_name": "test"}, "confidence": 0.9}
    result = await graph.ainvoke(state)

    assert result.get("rag_context") == ""


@pytest.mark.asyncio
async def test_confidence_below_threshold_retry(mock_registry, basic_config, initial_state):
    """置信度低于阈值 → 触发重试."""
    call_count = [0]

    async def low_confidence_extract(**kwargs):
        call_count[0] += 1
        return ToolResult(
            success=True,
            data={"trip_name": "test"},
            metadata={"confidence": 0.3},  # < threshold 0.6
        )

    mock_registry._tools["llm_extractor"].execute = AsyncMock(side_effect=low_confidence_extract)

    orch = LangGraphOrchestrator(mock_registry, basic_config)
    graph = orch.compile()

    state = {**initial_state, "raw_text": "test", "current_step": "extract", "max_retries": 2}
    result = await graph.ainvoke(state)

    # 重试了 2 次后 confidence 仍是 0.3, 但 max_retries 用完, 继续 to assess
    assert call_count[0] == 2


# ── OrchestratorConfig 测试 ──────────────────────────────────

def test_config_defaults():
    """OrchestratorConfig 默认值."""
    cfg = OrchestratorConfig()
    assert cfg.orchestrator == "langgraph"
    assert cfg.max_retries == 2
    assert cfg.confidence_threshold == 0.6
    assert cfg.rag_enabled is False


def test_build_initial_state():
    """build_initial_state 生成合法初始状态."""
    state = build_initial_state(
        file_path="/tmp/test.docx",
        original_filename="test.docx",
        age_group="70+",
        health_tags=["糖尿病", "关节炎"],
    )
    assert state["current_step"] == "validate"
    assert state["retry_count"] == 0
    assert state["confidence"] == 0.0
    assert len(state["health_tags"]) == 2
    assert state["trace_id"] != ""
    assert len(state["errors"]) == 0


def test_factory_function(mock_registry):
    """create_orchestrator 工厂函数."""
    orch = create_orchestrator(mock_registry)
    assert isinstance(orch, LangGraphOrchestrator)
    assert orch.config.orchestrator == "langgraph"


# ── RiskEngineTool 单元测试 ──────────────────────────────────

def test_risk_engine_tool_name():
    tool = RiskEngineTool()
    assert tool.name == "risk_engine"


def test_risk_engine_tool_has_input_schema():
    tool = RiskEngineTool()
    assert "structured_data" in tool.input_schema.get("properties", {})


# ── Legacy 回退兼容性 ───────────────────────────────────────

def test_legacy_config_detected():
    """legacy orchestrator 配置被正确识别."""
    cfg = OrchestratorConfig(orchestrator="legacy")
    assert cfg.orchestrator == "legacy"


def test_langgraph_config_detected():
    """langgraph orchestrator 配置被正确识别."""
    cfg = OrchestratorConfig(orchestrator="langgraph")
    assert cfg.orchestrator == "langgraph"
