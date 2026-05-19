"""AgentState 状态机单元测试."""

import pytest
from app.agent.agent_state import AgentState, _append_list


class TestAppendListReducer:
    """测试 LangGraph 自定义 list reducer."""

    def test_append_empty_lists(self):
        result = _append_list([], [])
        assert result == []

    def test_append_left_only(self):
        result = _append_list([{"a": 1}], [])
        assert result == [{"a": 1}]

    def test_append_right_only(self):
        result = _append_list([], [{"b": 2}])
        assert result == [{"b": 2}]

    def test_append_both(self):
        result = _append_list([{"a": 1}], [{"b": 2}])
        assert result == [{"a": 1}, {"b": 2}]

    def test_append_preserves_order(self):
        result = _append_list([1, 2], [3, 4])
        assert result == [1, 2, 3, 4]

    def test_append_none_left(self):
        result = _append_list(None, [{"x": 1}])
        assert result == [{"x": 1}]

    def test_append_none_right(self):
        result = _append_list([{"x": 1}], None)
        assert result == [{"x": 1}]

    def test_append_none_both(self):
        result = _append_list(None, None)
        assert result == []


class TestAgentStateConstruction:
    """测试 AgentState TypedDict 构造与默认值."""

    def test_minimal_state(self):
        state: AgentState = {
            "file_path": "/tmp/test.docx",
            "original_filename": "test.docx",
            "age_group": "60-70",
            "health_tags": ["高血压"],
        }
        assert state["file_path"] == "/tmp/test.docx"
        assert state["original_filename"] == "test.docx"
        assert state["age_group"] == "60-70"
        assert state["health_tags"] == ["高血压"]

    def test_full_state_fields(self):
        state: AgentState = {
            "file_path": "/tmp/test.docx",
            "original_filename": "test.docx",
            "age_group": "70+",
            "health_tags": ["关节炎", "心脏病"],
            "itinerary_id": "abc-123",
            "enable_enhanced_analysis": True,
            "current_step": "validate",
            "retry_count": 0,
            "max_retries": 2,
            "orchestrator": "langgraph",
            "raw_text": "行程内容...",
            "structured_data": {"days": []},
            "extracted_data": {"days": []},
            "confidence": 0.85,
            "extraction_error": "",
            "rag_context": "",
            "rag_enabled": True,
            "rag_result": {},
            "risk_result": {"risk_level": "low"},
            "report": {},
            "events": [],
            "errors": [],
            "trace_id": "trace-001",
            "success": False,
            "risk_level": "",
            "overall_score": 0.0,
            "dimension_scores": {},
            "triggered_kill_rules": [],
            "stacking_risks": [],
            "fix_suggestions": [],
            "worst_case_warnings": [],
            "unsellable_segments": [],
            "summary_text": "",
            "report_json": {},
            "report_html": "",
            "pipeline_trace": [],
        }
        assert state["current_step"] == "validate"
        assert state["confidence"] == 0.85
        assert state["orchestrator"] == "langgraph"

    def test_events_accumulate(self):
        """验证 events 字段通过 _append_list reducer 累积."""
        events: list[dict] = []
        events = _append_list(events, [{"step": "validate", "status": "done"}])
        assert len(events) == 1
        events = _append_list(events, [{"step": "extract", "status": "done"}])
        assert len(events) == 2
        assert events[0]["step"] == "validate"
        assert events[1]["step"] == "extract"

    def test_errors_accumulate(self):
        """验证 errors 字段通过 _append_list reducer 累积."""
        errors: list[dict] = []
        errors = _append_list(errors, [{"step": "extract", "error": "timeout"}])
        assert len(errors) == 1
        errors = _append_list(errors, [{"step": "assess", "error": "no data"}])
        assert len(errors) == 2


class TestEdgeCasesToDict:
    """边界条件测试."""

    def test_partial_update_merge(self):
        """模拟 LangGraph partial update merge 行为."""
        base: AgentState = {
            "file_path": "/tmp/test.docx",
            "age_group": "60-70",
            "health_tags": ["高血压"],
            "events": [],
            "errors": [],
        }
        update: dict = {"current_step": "extract", "confidence": 0.75,
                        "events": [{"agent": "extractor", "status": "done"}]}
        base.update({k: v for k, v in update.items() if k != "events"})
        base["events"] = _append_list(base.get("events", []), update.get("events", []))
        assert base["current_step"] == "extract"
        assert base["confidence"] == 0.75
        assert len(base["events"]) == 1
