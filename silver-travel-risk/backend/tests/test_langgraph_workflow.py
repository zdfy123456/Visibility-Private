"""LangGraph workflow tests."""
import pytest
from unittest.mock import AsyncMock, MagicMock

from app.agent.base import ToolResult
from app.agent.registry import ToolRegistry
from app.agent.langgraph_workflow import create_assessment_workflow, TravelAssessState


@pytest.fixture
def mock_registry():
    reg = ToolRegistry()
    return reg


def test_workflow_compiles(mock_registry):
    """Workflow compiles successfully."""
    wf = create_assessment_workflow(mock_registry)
    assert wf is not None


@pytest.mark.asyncio
async def test_workflow_error_on_missing_tool(mock_registry):
    """Workflow returns error when tool not registered."""
    wf = create_assessment_workflow(mock_registry)
    state: TravelAssessState = {
        "file_path": "/tmp/test.pdf",
        "original_filename": "test.pdf",
        "age_group": "60-70",
        "health_tags": [],
        "enable_enhanced_analysis": False,
    }
    result = await wf.ainvoke(state)
    assert result.get("error") is not None
    assert "document_parser" in result.get("error", "")


@pytest.mark.asyncio
async def test_full_pipeline_with_mocks(mock_registry):
    """All 4 tools mocked — pipeline runs end-to-end."""
    doc_tool = AsyncMock()
    doc_tool.execute.return_value = ToolResult(
        success=True, data={"raw_text": "测试行程文本"}, metadata={"ocr_used": False})
    doc_tool.name = "document_parser"

    llm_tool = AsyncMock()
    llm_tool.execute.return_value = ToolResult(
        success=True, data={"trip_name": "云南五日游", "total_days": 5})
    llm_tool.name = "llm_extractor"

    risk_tool = AsyncMock()
    risk_tool.execute.return_value = ToolResult(
        success=True, data={"risk_level": "风险可控", "overall_score": 30,
                           "dimension_scores": {"physical": 20, "medical": 30,
                           "dignity": 15, "liability": 10, "experience": 5},
                           "triggered_kill_rules": [], "stacking_risks": [],
                           "fix_suggestions": []})
    risk_tool.name = "risk_engine"

    rpt_tool = AsyncMock()
    rpt_tool.execute.return_value = ToolResult(
        success=True, data={"report_json": {"risk_level": "风险可控"},
                           "report_html": "<h1>Report</h1>",
                           "report_markdown": "# Report"})
    rpt_tool.name = "report_generator"

    # Bypass regular register/get since we need mock objects
    mock_registry._tools = {
        "document_parser": doc_tool,
        "llm_extractor": llm_tool,
        "risk_engine": risk_tool,
        "report_generator": rpt_tool,
    }

    wf = create_assessment_workflow(mock_registry)
    state: TravelAssessState = {
        "file_path": "/tmp/test.pdf",
        "original_filename": "test.pdf",
        "age_group": "60-70",
        "health_tags": [],
        "enable_enhanced_analysis": False,
    }

    result = await wf.ainvoke(state)
    assert result.get("step") == "generate_report"
    assert result.get("risk_result", {}).get("risk_level") == "风险可控"
    assert result.get("report", {}).get("report_json", {}).get("risk_level") == "风险可控"
