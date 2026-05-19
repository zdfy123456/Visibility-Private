"""SupervisorAgent 决策逻辑单元测试.

测试 Supervisor 核心决策引擎 (_think, _observe) 和配置层 (DecisionPolicy),
不依赖真实 ToolRegistry 或数据库.
"""

import time
from unittest.mock import AsyncMock, MagicMock

import pytest

from app.agent.supervisor_agent import (
    AgentRole,
    Decision,
    DecisionAction,
    DecisionPolicy,
    SupervisorAgent,
    SupervisorState,
    build_supervisor_initial_state,
    create_supervisor,
    DEFAULT_CONFIDENCE_THRESHOLD,
    DEFAULT_MAX_RETRIES,
    DEFAULT_TIMEOUT_SECONDS,
)


# ═════════════════════════════════════════════════════════════
# DecisionPolicy
# ═════════════════════════════════════════════════════════════

class TestDecisionPolicy:
    def test_default_values(self):
        policy = DecisionPolicy()
        assert policy.confidence_threshold == 0.6
        assert policy.max_retries == 2
        assert policy.timeout_seconds == 60.0
        assert policy.max_errors == 3
        assert policy.rag_enabled is False
        assert policy.kill_rule_early_exit is True
        assert policy.graceful_degrade_on_failure is True

    def test_custom_values(self):
        policy = DecisionPolicy(
            confidence_threshold=0.8,
            max_retries=3,
            timeout_seconds=120.0,
            max_errors=5,
            rag_enabled=True,
        )
        assert policy.confidence_threshold == 0.8
        assert policy.rag_enabled is True

    def test_from_config_empty(self):
        policy = DecisionPolicy.from_config({})
        assert policy.confidence_threshold == 0.6

    def test_from_config_partial(self):
        policy = DecisionPolicy.from_config({
            "orchestrator": {
                "confidence_threshold": 0.75,
                "max_retries": 3,
                "rag_enabled": True,
            }
        })
        assert policy.confidence_threshold == 0.75
        assert policy.max_retries == 3
        assert policy.rag_enabled is True

    def test_from_config_full(self):
        policy = DecisionPolicy.from_config({
            "orchestrator": {
                "confidence_threshold": 0.7,
                "max_retries": 4,
                "timeout_seconds": 90.0,
                "max_errors": 2,
                "rag_enabled": True,
                "enable_enhanced_analysis": True,
            }
        })
        assert policy.confidence_threshold == 0.7
        assert policy.max_retries == 4
        assert policy.timeout_seconds == 90.0
        assert policy.max_errors == 2
        assert policy.rag_enabled is True
        assert policy.enable_enhanced_analysis is True


# ═════════════════════════════════════════════════════════════
# SupervisorState
# ═════════════════════════════════════════════════════════════

class TestSupervisorState:
    def test_default_initial_state(self):
        sup = SupervisorState()
        assert sup.current_agent == AgentRole.SAFETYGUARD
        assert sup.retry_count == 0
        assert sup.error_count == 0
        assert sup.done is False
        assert sup.success is False
        assert sup.decisions == []

    def test_decision_accumulation(self):
        sup = SupervisorState()
        d1 = Decision(action=DecisionAction.PROCEED, reason="ok", from_agent=AgentRole.EXTRACTOR)
        d2 = Decision(action=DecisionAction.RETRY, reason="low confidence", from_agent=AgentRole.EXTRACTOR)
        sup.decisions.append({"action": d1.action.name, "reason": d1.reason})
        sup.decisions.append({"action": d2.action.name, "reason": d2.reason})
        assert len(sup.decisions) == 2


# ═════════════════════════════════════════════════════════════
# Decision
# ═════════════════════════════════════════════════════════════

class TestDecision:
    def test_decision_dataclass(self):
        ts = time.time()
        d = Decision(action=DecisionAction.PROCEED, reason="test", from_agent=AgentRole.ASSESSOR,
                     to_agent=AgentRole.REPORTER, timestamp=ts)
        assert d.action == DecisionAction.PROCEED
        assert d.reason == "test"
        assert d.from_agent == AgentRole.ASSESSOR
        assert d.to_agent == AgentRole.REPORTER
        assert d.timestamp == ts

    def test_decision_metadata(self):
        d = Decision(action=DecisionAction.RETRY, reason="retry",
                     from_agent=AgentRole.EXTRACTOR,
                     metadata={"confidence": 0.5, "threshold": 0.6})
        assert d.metadata["confidence"] == 0.5


# ═════════════════════════════════════════════════════════════
# SupervisorAgent._observe
# ═════════════════════════════════════════════════════════════

class TestSupervisorObserve:
    """测试 _observe 方法."""

    def test_observe_empty_state(self):
        supervisor = SupervisorAgent(tool_registry=MagicMock())
        state = {"max_retries": 2, "confidence": 0.0}
        sup = SupervisorState()
        obs = supervisor._observe(AgentRole.EXTRACTOR, state, sup)
        assert obs["agent"] == "extractor"
        assert obs["retry_count"] == 0
        assert obs["max_retries"] == 2
        assert obs["confidence"] == 0.0
        assert obs["has_errors"] is False
        assert obs["rag_enabled"] is False

    def test_observe_with_errors(self):
        supervisor = SupervisorAgent(tool_registry=MagicMock())
        state = {
            "max_retries": 2,
            "errors": [{"step": "extractor", "error": "timeout", "timestamp": time.time()}],
        }
        sup = SupervisorState()
        sup.error_count = 1
        obs = supervisor._observe(AgentRole.EXTRACTOR, state, sup)
        assert obs["has_errors"] is True
        assert obs["last_error"] == "timeout"

    def test_observe_with_risk_result(self):
        supervisor = SupervisorAgent(tool_registry=MagicMock())
        state = {
            "max_retries": 2,
            "risk_result": {
                "risk_level": "high",
                "triggered_kill_rules": [{"id": "K001", "reason": "海拔过高"}],
            },
        }
        sup = SupervisorState()
        obs = supervisor._observe(AgentRole.ASSESSOR, state, sup)
        assert obs["kill_rules"] == [{"id": "K001", "reason": "海拔过高"}]
        assert obs["risk_level"] == "high"

    def test_observe_with_rag_context(self):
        supervisor = SupervisorAgent(tool_registry=MagicMock())
        state = {
            "max_retries": 2,
            "rag_enabled": True,
            "rag_context": "老人出行注意事项: ...",
        }
        sup = SupervisorState()
        obs = supervisor._observe(AgentRole.ASSESSOR, state, sup)
        assert obs["rag_enabled"] is True
        assert obs["rag_context"] == "老人出行注意事项: ..."


# ═════════════════════════════════════════════════════════════
# SupervisorAgent._think
# ═════════════════════════════════════════════════════════════

class TestSupervisorThink:
    """测试 _think 决策逻辑."""

    @staticmethod
    def _fresh_supervisor_state():
        """创建带有有效时间戳的 SupervisorState, 避免 timeout 误触发."""
        sup = SupervisorState()
        now = time.time()
        sup.step_started_at = now
        sup.step_timeout_at = now + 60.0
        return sup

    def test_safety_guard_always_proceed(self):
        supervisor = SupervisorAgent(tool_registry=MagicMock())
        state = {"max_retries": 2}
        sup = self._fresh_supervisor_state()
        obs = supervisor._observe(AgentRole.SAFETYGUARD, state, sup)
        decision = supervisor._think(AgentRole.SAFETYGUARD, state, sup, obs)
        assert decision.action == DecisionAction.PROCEED
        assert "安全验证完成" in decision.reason

    def test_reporter_always_proceed(self):
        supervisor = SupervisorAgent(tool_registry=MagicMock())
        state = {"max_retries": 2, "report_json": {"risk_level": "low"}}
        sup = self._fresh_supervisor_state()
        obs = supervisor._observe(AgentRole.REPORTER, state, sup)
        decision = supervisor._think(AgentRole.REPORTER, state, sup, obs)
        assert decision.action == DecisionAction.PROCEED

    def test_extractor_high_confidence_proceed(self):
        supervisor = SupervisorAgent(tool_registry=MagicMock())
        state = {
            "max_retries": 2,
            "confidence": 0.85,
            "structured_data": {"days": [{"day": 1}]},
        }
        sup = self._fresh_supervisor_state()
        obs = supervisor._observe(AgentRole.EXTRACTOR, state, sup)
        decision = supervisor._think(AgentRole.EXTRACTOR, state, sup, obs)
        assert decision.action == DecisionAction.PROCEED
        assert "置信度达标" in decision.reason

    def test_extractor_low_confidence_retry(self):
        supervisor = SupervisorAgent(tool_registry=MagicMock())
        state = {
            "max_retries": 2,
            "confidence": 0.3,
            "structured_data": {"days": []},
        }
        sup = self._fresh_supervisor_state()
        sup.retry_count = 0
        obs = supervisor._observe(AgentRole.EXTRACTOR, state, sup)
        decision = supervisor._think(AgentRole.EXTRACTOR, state, sup, obs)
        assert decision.action == DecisionAction.RETRY
        assert "置信度不足" in decision.reason

    def test_extractor_no_retries_left_has_data_proceed(self):
        supervisor = SupervisorAgent(tool_registry=MagicMock())
        state = {
            "max_retries": 1,
            "confidence": 0.3,
            "structured_data": {"days": [{"day": 1}]},
        }
        sup = self._fresh_supervisor_state()
        sup.retry_count = 1  # exhausted
        obs = supervisor._observe(AgentRole.EXTRACTOR, state, sup)
        decision = supervisor._think(AgentRole.EXTRACTOR, state, sup, obs)
        assert decision.action == DecisionAction.PROCEED
        assert "重试耗尽但已有部分数据" in decision.reason

    def test_extractor_no_data_no_retries_abort(self):
        supervisor = SupervisorAgent(
            tool_registry=MagicMock(),
            decision_policy=DecisionPolicy(graceful_degrade_on_failure=False),
        )
        state = {
            "max_retries": 1,
            "confidence": 0.0,
        }
        sup = self._fresh_supervisor_state()
        sup.retry_count = 1
        obs = supervisor._observe(AgentRole.EXTRACTOR, state, sup)
        decision = supervisor._think(AgentRole.EXTRACTOR, state, sup, obs)
        assert decision.action == DecisionAction.ABORT

    def test_assessor_kill_rules_skip_to_report(self):
        supervisor = SupervisorAgent(tool_registry=MagicMock())
        state = {
            "max_retries": 2,
            "structured_data": {"days": []},
            "risk_result": {
                "triggered_kill_rules": [{"id": "K001"}],
            },
        }
        sup = self._fresh_supervisor_state()
        obs = supervisor._observe(AgentRole.ASSESSOR, state, sup)
        decision = supervisor._think(AgentRole.ASSESSOR, state, sup, obs)
        assert decision.action == DecisionAction.SKIP_TO_REPORT
        assert "Kill Rule 触发" in decision.reason

    def test_assessor_no_data_fallback(self):
        supervisor = SupervisorAgent(tool_registry=MagicMock())
        state = {"max_retries": 2}
        sup = self._fresh_supervisor_state()
        obs = supervisor._observe(AgentRole.ASSESSOR, state, sup)
        decision = supervisor._think(AgentRole.ASSESSOR, state, sup, obs)
        assert decision.action == DecisionAction.FALLBACK

    def test_assessor_rag_enhance_when_enabled(self):
        supervisor = SupervisorAgent(
            tool_registry=MagicMock(),
            decision_policy=DecisionPolicy(rag_enabled=True),
        )
        state = {
            "max_retries": 2,
            "structured_data": {"days": []},
            "rag_enabled": True,
            "rag_context": "",
            "risk_result": {},
        }
        sup = self._fresh_supervisor_state()
        obs = supervisor._observe(AgentRole.ASSESSOR, state, sup)
        decision = supervisor._think(AgentRole.ASSESSOR, state, sup, obs)
        assert decision.action == DecisionAction.RAG_ENHANCE

    def test_timeout_triggers_fallback(self):
        supervisor = SupervisorAgent(
            tool_registry=MagicMock(),
            decision_policy=DecisionPolicy(timeout_seconds=0.01),
        )
        state = {"max_retries": 2}
        sup = SupervisorState()
        sup.step_started_at = time.time() - 10
        sup.step_timeout_at = sup.step_started_at + 0.01
        obs = supervisor._observe(AgentRole.EXTRACTOR, state, sup)
        decision = supervisor._think(AgentRole.EXTRACTOR, state, sup, obs)
        assert decision.action == DecisionAction.FALLBACK

    def test_error_limit_abort(self):
        supervisor = SupervisorAgent(
            tool_registry=MagicMock(),
            decision_policy=DecisionPolicy(max_errors=2, graceful_degrade_on_failure=False),
        )
        state = {"max_retries": 2}
        sup = self._fresh_supervisor_state()
        sup.error_count = 3
        obs = supervisor._observe(AgentRole.EXTRACTOR, state, sup)
        decision = supervisor._think(AgentRole.EXTRACTOR, state, sup, obs)
        assert decision.action == DecisionAction.ABORT


# ═════════════════════════════════════════════════════════════
# Factory Functions
# ═════════════════════════════════════════════════════════════

class TestFactoryFunctions:
    def test_create_supervisor_defaults(self):
        registry = MagicMock()
        supervisor = create_supervisor(registry)
        assert isinstance(supervisor, SupervisorAgent)
        assert supervisor.policy.confidence_threshold == 0.6

    def test_create_supervisor_custom_policy(self):
        registry = MagicMock()
        policy = DecisionPolicy(confidence_threshold=0.9, max_retries=5)
        supervisor = create_supervisor(registry, decision_policy=policy)
        assert supervisor.policy.confidence_threshold == 0.9
        assert supervisor.policy.max_retries == 5

    def test_build_supervisor_initial_state(self):
        state = build_supervisor_initial_state(
            file_path="/tmp/test.docx",
            original_filename="test.docx",
            age_group="60-70",
            health_tags=["高血压"],
            itinerary_id="abc-123",
        )
        assert state["file_path"] == "/tmp/test.docx"
        assert state["current_step"] == "safety_guard"
        assert state["health_tags"] == ["高血压"]
        assert state["retry_count"] == 0
        assert state["max_retries"] == DEFAULT_MAX_RETRIES
        assert state["rag_enabled"] is False
        assert state["success"] is False
        assert "trace_id" in state

    def test_build_supervisor_initial_state_with_rag(self):
        state = build_supervisor_initial_state(
            rag_enabled=True,
            max_retries=4,
        )
        assert state["rag_enabled"] is True
        assert state["max_retries"] == 4
