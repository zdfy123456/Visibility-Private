"""Supervisor Agent — 多 Agent 编排 + ReAct 循环 + 动态决策.

架构拓扑:
                    ┌──────────────────┐
                    │   SUPERVISOR      │  (ReAct 循环决策)
                    │   observe→think   │
                    │   →act→repeat     │
                    └────────┬─────────┘
         ┌───────────────────┼───────────────────┐
         │                   │                   │
  ┌──────▼──────┐   ┌───────▼───────┐   ┌───────▼──────┐
  │ SAFETYGUARD │   │   EXTRACTOR    │   │   ASSESSOR   │
  │ validate    │   │ llm_extractor  │   │ risk_engine  │
  │ strip_pii   │   │ tool.calling   │   │ + rag enhance│
  └──────┬──────┘   └───────┬───────┘   └───────┬──────┘
         │                   │                   │
         └───────────────────┼───────────────────┘
                             │
                      ┌──────▼──────┐
                      │  REPORTER   │
                      │ generate +  │
                      │ persist     │
                      └─────────────┘

Supervisor 动态决策规则:
  1. 置信度 < 阈值 + 有剩余重试 → retry extract
  2. Kill Rule 触发 → 跳过评分, 直达报告
  3. RAG 可用 + 上下文缺失 → rag_enhance
  4. retry_count ≥ max_retries → graceful fallback
  5. timeout 超时 → skip current phase, 用已有数据继续
  6. errors 累积 → 判定 graceful degrade vs abort

ReAct 循环:
  OBSERVE → THINK → ACT → 重复直到终端状态

用法:
    from app.agent.supervisor_agent import SupervisorAgent, DecisionPolicy

    supervisor = SupervisorAgent(tool_registry, decision_policy, db_session_factory)
    result = await supervisor.run(initial_state)
"""

from __future__ import annotations

import asyncio
import time
import uuid
from dataclasses import dataclass, field
from enum import Enum, auto
from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from app.agent.base import BaseTool, ToolResult
from app.agent.registry import ToolRegistry
from app.agent.agent_state import AgentState
from app.application.assessment.structured_enrichment import enrich_structured_data
from app.core.logging import get_logger

logger = get_logger(__name__)

# ── 默认值 ─────────────────────────────────────────────────
DEFAULT_CONFIDENCE_THRESHOLD = 0.6
DEFAULT_MAX_RETRIES = 2
DEFAULT_TIMEOUT_SECONDS = 60.0
DEFAULT_MAX_ERRORS = 3


# ═════════════════════════════════════════════════════════════
# Agent 角色枚举
# ═════════════════════════════════════════════════════════════

class AgentRole(Enum):
    SUPERVISOR = "supervisor"
    SAFETYGUARD = "safety_guard"
    EXTRACTOR = "extractor"
    ASSESSOR = "assessor"
    REPORTER = "reporter"


# ═════════════════════════════════════════════════════════════
# 决策动作
# ═════════════════════════════════════════════════════════════

class DecisionAction(Enum):
    """Supervisor 可发出的决策动作."""
    PROCEED = auto()             # 继续正常流程
    RETRY = auto()               # 重试当前步骤
    RAG_ENHANCE = auto()         # 注入 RAG 上下文
    SKIP_TO_REPORT = auto()      # 跳过评分, 直达报告 (kill-rule / fatal)
    FALLBACK = auto()            # 降级处理 (用部分数据)
    ABORT = auto()               # 中止 (不可恢复)
    DONE = auto()                # 流程完成


# ═════════════════════════════════════════════════════════════
# 决策策略
# ═════════════════════════════════════════════════════════════

@dataclass
class DecisionPolicy:
    """Supervisor 路由决策策略 — 所有阈值可配置."""

    confidence_threshold: float = 0.6
    max_retries: int = 2
    timeout_seconds: float = 60.0
    max_errors: int = 3
    rag_enabled: bool = False
    enable_enhanced_analysis: bool = False
    kill_rule_early_exit: bool = True
    graceful_degrade_on_failure: bool = True

    @classmethod
    def from_config(cls, config: dict[str, Any]) -> DecisionPolicy:
        """从 agent_config.yaml 加载."""
        orch = config.get("orchestrator", {})
        return cls(
            confidence_threshold=orch.get("confidence_threshold", 0.6),
            max_retries=orch.get("max_retries", 2),
            timeout_seconds=orch.get("timeout_seconds", 60.0),
            max_errors=orch.get("max_errors", 3),
            rag_enabled=orch.get("rag_enabled", False),
            enable_enhanced_analysis=orch.get("enable_enhanced_analysis", False),
        )


# ═════════════════════════════════════════════════════════════
# Supervisor 专用状态
# ═════════════════════════════════════════════════════════════

@dataclass
class SupervisorState:
    """Supervisor ReAct 循环的内部状态.

    与 AgentState (LangGraph 共享) 互补:
      - AgentState 是跨节点的数据载体
      - SupervisorState 是 Supervisor 自身的决策状态
    """

    # 当前步骤
    current_agent: AgentRole = AgentRole.SAFETYGUARD
    next_agent: AgentRole | None = None

    # 重试/错误追踪
    retry_count: int = 0
    error_count: int = 0
    last_error: str | None = None

    # 决策历史 (可审计)
    decisions: list[dict[str, Any]] = field(default_factory=list)

    # 计时
    step_started_at: float = 0.0
    step_timeout_at: float = 0.0

    # 终止标记
    done: bool = False
    success: bool = False
    abort_reason: str | None = None


# ═════════════════════════════════════════════════════════════
# 决策记录
# ═════════════════════════════════════════════════════════════

@dataclass
class Decision:
    """单次决策记录 — 可审计."""
    action: DecisionAction
    reason: str
    from_agent: AgentRole
    to_agent: AgentRole | None = None
    timestamp: float = field(default_factory=time.time)
    metadata: dict[str, Any] = field(default_factory=dict)


# ═════════════════════════════════════════════════════════════
# Supervisor Agent
# ═════════════════════════════════════════════════════════════

class SupervisorAgent:
    """Supervisor Agent — ReAct 循环编排.

    职责:
      1. 按顺序调度 worker agents
      2. 每个步骤后执行 OBSERVE → THINK → ACT 决策
      3. 支持 retry / fallback / rag_enhance / skip / abort
      4. 记录决策历史, 可审计
      5. timeout 保护
      6. 失败优雅降级

    每个 worker agent 是一个异步函数 (调用 ToolRegistry 中的对应工具).
    """

    # worker agent → tool name 映射
    AGENT_TOOL_MAP: dict[AgentRole, str] = {
        AgentRole.SAFETYGUARD: "safety_guard",    # 可被忽略 (用 safety.py 函数)
        AgentRole.EXTRACTOR: "llm_extractor",
        AgentRole.ASSESSOR: "risk_engine",
        AgentRole.REPORTER: "report_generator",
    }

    def __init__(
        self,
        tool_registry: ToolRegistry,
        decision_policy: DecisionPolicy | None = None,
        db_session_factory: async_sessionmaker[AsyncSession] | None = None,
        redis_client: Any = None,
    ) -> None:
        self.tool_registry = tool_registry
        self.policy = decision_policy or DecisionPolicy()
        self.db_session_factory = db_session_factory
        self.redis_client = redis_client

    # ── 公共入口 ───────────────────────────────────────────

    async def run(self, state: dict[str, Any]) -> dict[str, Any]:
        """执行 Supervisor 编排的主入口.

        Args:
            state: 初始状态 (兼容 AgentState + 额外字段).

        Returns:
            最终状态 (包含 success, report, errors, decisions 等).
        """
        sup = SupervisorState()

        # 注入 policy 参数到 state
        state.setdefault("max_retries", self.policy.max_retries)
        state.setdefault("rag_enabled", self.policy.rag_enabled)
        state.setdefault("enable_enhanced_analysis", self.policy.enable_enhanced_analysis)
        state.setdefault("trace_id", str(uuid.uuid4())[:8])
        state.setdefault("events", [])
        state.setdefault("errors", [])

        # 顺序流水线: SafetyGuard → Extractor → Assessor → Reporter
        pipeline: list[AgentRole] = [
            AgentRole.SAFETYGUARD,
            AgentRole.EXTRACTOR,
            AgentRole.ASSESSOR,
            AgentRole.REPORTER,
        ]

        # ReAct 循环
        for agent in pipeline:
            sup.current_agent = agent
            sup.step_started_at = time.time()
            sup.step_timeout_at = sup.step_started_at + self.policy.timeout_seconds
            sup.retry_count = 0

            try:
                decision = await self._react_loop(agent, state, sup)
            except Exception as exc:
                logger.error("supervisor_react_crashed",
                             agent=agent.value,
                             error=str(exc),
                             trace_id=state.get("trace_id"))
                decision = Decision(
                    action=DecisionAction.ABORT,
                    reason=f"ReAct 异常: {exc}",
                    from_agent=agent,
                )

            sup.decisions.append({
                "action": decision.action.name,
                "reason": decision.reason,
                "from": decision.from_agent.value,
                "to": decision.to_agent.value if decision.to_agent else None,
                "metadata": decision.metadata,
            })

            # 根据决策结果决定是否继续
            if decision.action == DecisionAction.ABORT:
                state["abort_reason"] = decision.reason
                state["success"] = False
                break
            if decision.action == DecisionAction.SKIP_TO_REPORT:
                logger.info("supervisor_skip_to_report",
                            from_agent=agent.value,
                            reason=decision.reason)
                # 跳过当前 agent, 继续到 Reporter
                continue

        # 最终: 如果尚未 success 且有 report 数据, 标记完成
        if not state.get("success") and state.get("report_json"):
            state["success"] = True

        state["supervisor_decisions"] = sup.decisions
        state["supervisor_stats"] = {
            "total_decisions": len(sup.decisions),
            "agent_roles_executed": [d["from"] for d in sup.decisions],
        }
        return state

    # ── ReAct 循环 ─────────────────────────────────────────

    async def _react_loop(
        self,
        agent: AgentRole,
        state: dict[str, Any],
        sup: SupervisorState,
    ) -> Decision:
        """单个 agent 的 ReAct 循环.

        OBSERVE → THINK → ACT → 重复直到:
          - PROCEED (进入下一个 agent)
          - SKIP_TO_REPORT (kill-rule / 致命错误)
          - ABORT (不可恢复)
        """
        while True:
            # ── OBSERVE ──
            observation = self._observe(agent, state, sup)

            # ── THINK ──
            decision = self._think(agent, state, sup, observation)

            # ── 日志 ──
            logger.info("supervisor_decision",
                        agent=agent.value,
                        action=decision.action.name,
                        reason=decision.reason,
                        retry_count=sup.retry_count,
                        trace_id=state.get("trace_id"))

            # ── 非 ACT 决策直接返回 ──
            if decision.action in (
                DecisionAction.PROCEED,
                DecisionAction.SKIP_TO_REPORT,
                DecisionAction.ABORT,
                DecisionAction.DONE,
            ):
                # PROCEED/DONE → 执行一次 act 然后继续
                if decision.action in (DecisionAction.PROCEED, DecisionAction.DONE):
                    await self._act(agent, state, sup)
                return decision

            # ── RETRY ──
            if decision.action == DecisionAction.RETRY:
                sup.retry_count += 1
                state["retry_count"] = sup.retry_count
                await self._act(agent, state, sup)
                continue

            # ── RAG_ENHANCE ──
            if decision.action == DecisionAction.RAG_ENHANCE:
                await self._act_rag_enhance(state, sup)
                # RAG 完成后继续评估
                await self._act(agent, state, sup)
                continue

            # ── FALLBACK ──
            if decision.action == DecisionAction.FALLBACK:
                self._apply_fallback(agent, state, sup)
                return Decision(
                    action=DecisionAction.PROCEED,
                    reason="降级处理完成, 继续后续流程",
                    from_agent=agent,
                )

        # unreachable
        return Decision(action=DecisionAction.ABORT, reason="循环异常退出", from_agent=agent)

    # ── OBSERVE ────────────────────────────────────────────

    def _observe(
        self,
        agent: AgentRole,
        state: dict[str, Any],
        sup: SupervisorState,
    ) -> dict[str, Any]:
        """观察当前状态, 收集决策所需信息."""
        obs: dict[str, Any] = {
            "agent": agent.value,
            "retry_count": sup.retry_count,
            "max_retries": state.get("max_retries", self.policy.max_retries),
            "error_count": sup.error_count,
            "max_errors": self.policy.max_errors,
            "elapsed": time.time() - sup.step_started_at,
            "timeout_remaining": max(0, sup.step_timeout_at - time.time()),
        }

        # extractor 专用
        obs["confidence"] = state.get("confidence", 0.0)
        obs["structured_data"] = state.get("structured_data")
        obs["extraction_error"] = state.get("extraction_error")

        # assessor 专用
        risk_result: dict = state.get("risk_result", {})
        obs["kill_rules"] = risk_result.get("triggered_kill_rules", [])
        obs["risk_level"] = risk_result.get("risk_level", "")

        # RAG 专用
        obs["rag_enabled"] = state.get("rag_enabled", False)
        obs["rag_context"] = state.get("rag_context", "")

        # errors
        errors: list[dict] = state.get("errors", [])
        obs["has_errors"] = len(errors) > 0
        obs["last_error"] = errors[-1]["error"] if errors else None

        return obs

    # ── THINK ───────────────────────────────────────────────

    def _think(
        self,
        agent: AgentRole,
        state: dict[str, Any],
        sup: SupervisorState,
        obs: dict[str, Any],
    ) -> Decision:
        """核心决策引擎 — 根据观察决定下一步动作.

        决策优先级 (从高到低):
          1. ABORT       — 超时 / 错误数超限 / 不可恢复
          2. SKIP_TO_REPORT — Kill Rule 触发 (在 Assessor 之后)
          3. FALLBACK    — retry 耗尽, 降级处理
          4. RETRY       — 低置信度 + 有剩余重试
          5. RAG_ENHANCE — RAG 可用 + 上下文缺失 + 在 Assessor 前
          6. PROCEED     — 正常流程, 进入下一步
          7. DONE        — 流程完成
        """

        # ── 1. 超时检查 ──
        if obs["timeout_remaining"] <= 0:
            if self.policy.graceful_degrade_on_failure:
                return Decision(
                    action=DecisionAction.FALLBACK,
                    reason=f"步骤超时 ({self.policy.timeout_seconds}s), 降级继续",
                    from_agent=agent,
                    metadata={"timeout": True},
                )
            return Decision(
                action=DecisionAction.ABORT,
                reason=f"步骤超时 ({self.policy.timeout_seconds}s)",
                from_agent=agent,
                metadata={"timeout": True},
            )

        # ── 2. 错误数超限 ──
        if sup.error_count >= self.policy.max_errors:
            if self.policy.graceful_degrade_on_failure:
                return Decision(
                    action=DecisionAction.FALLBACK,
                    reason=f"错误数超限 ({sup.error_count}/{self.policy.max_errors}), 降级处理",
                    from_agent=agent,
                    metadata={"error_limit_reached": True},
                )
            return Decision(
                action=DecisionAction.ABORT,
                reason=f"错误数超限 ({sup.error_count}/{self.policy.max_errors})",
                from_agent=agent,
            )

        # ── 3. Agent 专用决策 ──

        # SafetyGuard — 一步通过
        if agent == AgentRole.SAFETYGUARD:
            return Decision(action=DecisionAction.PROCEED, reason="安全验证完成", from_agent=agent)

        # Extractor — 置信度 + 重试逻辑
        if agent == AgentRole.EXTRACTOR:
            return self._think_extractor(state, sup, obs)

        # Assessor — Kill Rule 检查
        if agent == AgentRole.ASSESSOR:
            return self._think_assessor(state, sup, obs)

        # Reporter — 最终步骤
        if agent == AgentRole.REPORTER:
            return Decision(action=DecisionAction.PROCEED, reason="生成报告", from_agent=agent)

        return Decision(action=DecisionAction.PROCEED, reason="默认继续", from_agent=agent)

    def _think_extractor(
        self,
        state: dict[str, Any],
        sup: SupervisorState,
        obs: dict[str, Any],
    ) -> Decision:
        """Extractor 专用决策.

        - 已有 structured_data + 非重试 → PROCEED (跳过提取)
        - 置信度 >= 阈值 → PROCEED
        - 置信度 < 阈值 + 有剩余重试 → RETRY
        - 置信度 < 阈值 + 无剩余重试 → check RAG or FALLBACK
        - 有 extraction_error + 有重试 → RETRY
        - 无 structured_data + 无重试 → FALLBACK or ABORT
        """
        confidence = obs["confidence"]
        threshold = self.policy.confidence_threshold
        has_data = bool(obs["structured_data"])
        retries_left = sup.retry_count < state.get("max_retries", self.policy.max_retries)

        # 已有数据且置信度达标 → 通过
        if has_data and confidence >= threshold:
            return Decision(
                action=DecisionAction.PROCEED,
                reason=f"置信度达标 ({confidence:.2f} >= {threshold})",
                from_agent=AgentRole.EXTRACTOR,
                metadata={"confidence": confidence},
            )

        # 有错误 + 有重试 → RETRY
        if obs["has_errors"] and retries_left:
            return Decision(
                action=DecisionAction.RETRY,
                reason=f"提取出错, 重试 ({sup.retry_count + 1}/{state.get('max_retries')})",
                from_agent=AgentRole.EXTRACTOR,
            )

        # 置信度不足 + 有重试 → RETRY
        if confidence < threshold and retries_left:
            return Decision(
                action=DecisionAction.RETRY,
                reason=f"置信度不足 ({confidence:.2f} < {threshold}), 重试 ({sup.retry_count + 1}/{state.get('max_retries')})",
                from_agent=AgentRole.EXTRACTOR,
                metadata={"confidence": confidence, "threshold": threshold},
            )

        # 无数据 + 无重试 → RAG or FALLBACK
        if not has_data and not retries_left:
            if self.policy.rag_enabled and not obs["rag_context"]:
                return Decision(
                    action=DecisionAction.RAG_ENHANCE,
                    reason="重试耗尽, 尝试 RAG 增强提取",
                    from_agent=AgentRole.EXTRACTOR,
                )
            if self.policy.graceful_degrade_on_failure:
                return Decision(
                    action=DecisionAction.FALLBACK,
                    reason="重试耗尽且无结构化数据, 降级处理",
                    from_agent=AgentRole.EXTRACTOR,
                )
            return Decision(
                action=DecisionAction.ABORT,
                reason="重试耗尽且无法提取结构化数据",
                from_agent=AgentRole.EXTRACTOR,
            )

        # 有数据但置信度不足且无重试 → PROCEED (使用低质量数据)
        if has_data and not retries_left:
            return Decision(
                action=DecisionAction.PROCEED,
                reason=f"重试耗尽但已有部分数据 (置信度 {confidence:.2f}), 继续评估",
                from_agent=AgentRole.EXTRACTOR,
                metadata={"confidence": confidence, "degraded": True},
            )

        return Decision(action=DecisionAction.PROCEED, reason="默认继续", from_agent=AgentRole.EXTRACTOR)

    def _think_assessor(
        self,
        state: dict[str, Any],
        sup: SupervisorState,
        obs: dict[str, Any],
    ) -> Decision:
        """Assessor 专用决策.

        - kill_rules 触发 → SKIP_TO_REPORT
        - RAG 可用 + 上下文缺失 → RAG_ENHANCE
        - 正常 → PROCEED
        - 无 structured_data → FALLBACK
        """
        kill_rules: list = obs.get("kill_rules", [])
        has_data = bool(obs.get("structured_data"))

        # Kill Rule 触发 → 跳过评分
        if kill_rules and self.policy.kill_rule_early_exit:
            return Decision(
                action=DecisionAction.SKIP_TO_REPORT,
                reason=f"Kill Rule 触发 ({len(kill_rules)} 条), 跳过详细评分",
                from_agent=AgentRole.ASSESSOR,
                metadata={"kill_rules_count": len(kill_rules)},
            )

        # RAG 增强条件: rag_enabled + 无已有上下文 + 有数据
        if (
            self.policy.rag_enabled
            and not obs["rag_context"]
            and has_data
        ):
            return Decision(
                action=DecisionAction.RAG_ENHANCE,
                reason="RAG 可用且上下文缺失, 先检索再评估",
                from_agent=AgentRole.ASSESSOR,
            )

        if not has_data:
            return Decision(
                action=DecisionAction.FALLBACK,
                reason="无结构化数据无法评估, 使用默认评分",
                from_agent=AgentRole.ASSESSOR,
            )

        return Decision(action=DecisionAction.PROCEED, reason="执行风险评估", from_agent=AgentRole.ASSESSOR)

    # ── ACT ─────────────────────────────────────────────────

    async def _act(
        self,
        agent: AgentRole,
        state: dict[str, Any],
        sup: SupervisorState,
    ) -> None:
        """执行 agent 对应的工作.

        每个 agent 映射到 ToolRegistry 中的工具, 或调用内置安全函数.
        """
        try:
            if agent == AgentRole.SAFETYGUARD:
                await self._act_safety_guard(state, sup)
            elif agent == AgentRole.EXTRACTOR:
                await self._act_extractor(state, sup)
            elif agent == AgentRole.ASSESSOR:
                await self._act_assessor(state, sup)
            elif agent == AgentRole.REPORTER:
                await self._act_reporter(state, sup)

            # 成功: 添加 event
            events: list[dict] = state.get("events", [])
            events.append({
                "agent": agent.value,
                "status": "done",
                "timestamp": time.time(),
                "retry": sup.retry_count,
            })
            state["events"] = events

        except asyncio.TimeoutError:
            sup.error_count += 1
            sup.last_error = f"{agent.value} 超时"
            self._add_error(state, agent, sup.last_error)
        except Exception as exc:
            sup.error_count += 1
            sup.last_error = str(exc)
            self._add_error(state, agent, str(exc))
            logger.error("supervisor_act_failed",
                         agent=agent.value,
                         error=str(exc),
                         trace_id=state.get("trace_id"))

    async def _act_safety_guard(self, state: dict[str, Any], sup: SupervisorState) -> None:
        """安全门禁: 文件验证 + PII 剥离 + 速率限制."""
        from app.agent.safety import check_rate_limit, strip_pii, validate_file

        file_path = state.get("file_path", "")

        # 纯文本评估跳过文件验证
        if state.get("raw_text", ""):
            state["current_step"] = AgentRole.SAFETYGUARD.value
            return

        if file_path:
            valid, reason = validate_file(file_path)
            if not valid:
                raise ValueError(f"文件验证失败: {reason}")

        # 速率限制
        if self.redis_client:
            client_ip = state.get("client_ip", "unknown")
            if not await check_rate_limit(client_ip, self.redis_client):
                raise RuntimeError("请求频率超限")

        # 文档解析 + PII
        tool = self.tool_registry.get("document_parser")
        if tool and file_path:
            result = await asyncio.wait_for(
                tool.execute(file_path=file_path),
                timeout=self.policy.timeout_seconds,
            )
            if result.success:
                raw_text = strip_pii(result.data.get("raw_text", ""))
                state["raw_text"] = raw_text
            else:
                raise RuntimeError(f"文档解析失败: {result.error}")

        state["current_step"] = AgentRole.SAFETYGUARD.value

    async def _act_extractor(self, state: dict[str, Any], sup: SupervisorState) -> None:
        """LLM 结构化提取 (带超时保护).

        支持 tool calling: 通过 ToolRegistry 获取 llm_extractor 工具,
        注入 RAG 上下文后再调用.
        """
        tool = self.tool_registry.get("llm_extractor")
        if tool is None:
            raise RuntimeError("llm_extractor 未注册")

        raw_text = state.get("raw_text", "")
        if not raw_text:
            raise ValueError("raw_text 为空, 无法提取")

        result = await asyncio.wait_for(
            tool.execute(
                raw_text=raw_text,
                health_tags=state.get("health_tags", []),
                rag_context=state.get("rag_context") or None,
            ),
            timeout=self.policy.timeout_seconds,
        )

        if not result.success:
            state["extraction_error"] = result.error or "LLM 提取失败"
            raise RuntimeError(result.error or "LLM 提取失败")

        confidence: float = result.metadata.get("confidence", 0.0)
        structured_data: dict = result.data if isinstance(result.data, dict) else {}
        structured_data = enrich_structured_data(structured_data, raw_text)

        state["confidence"] = confidence
        state["structured_data"] = structured_data
        state["extracted_data"] = structured_data
        state["retry_count"] = sup.retry_count
        state["current_step"] = AgentRole.EXTRACTOR.value

    async def _act_assessor(self, state: dict[str, Any], sup: SupervisorState) -> None:
        """规则引擎风险评估 (带超时保护)."""
        tool = self.tool_registry.get("risk_engine")
        if tool is None:
            raise RuntimeError("risk_engine 未注册")

        result = await asyncio.wait_for(
            tool.execute(
                structured_data=state.get("structured_data", {}),
                age_group=state.get("age_group", ""),
                health_tags=state.get("health_tags", []),
                enable_enhanced_analysis=state.get("enable_enhanced_analysis", False),
                rag_context=state.get("rag_context", ""),
            ),
            timeout=self.policy.timeout_seconds,
        )

        if not result.success:
            raise RuntimeError(f"风险评估失败: {result.error}")

        risk_result: dict = result.data if isinstance(result.data, dict) else {}
        state["risk_result"] = risk_result
        state["risk_level"] = risk_result.get("risk_level", "未知")
        state["overall_score"] = risk_result.get("overall_score", 0)
        state["dimension_scores"] = risk_result.get("dimension_scores", {})
        state["triggered_kill_rules"] = risk_result.get("triggered_kill_rules", [])
        state["stacking_risks"] = risk_result.get("stacking_risks", [])
        state["current_step"] = AgentRole.ASSESSOR.value

    async def _act_reporter(self, state: dict[str, Any], sup: SupervisorState) -> None:
        """报告生成 + 持久化."""
        risk_result = state.get("risk_result", {})
        structured_data = state.get("structured_data", {})

        # 错误降级: 生成最小报告
        errors: list[dict] = state.get("errors", [])
        if errors and not risk_result:
            risk_result = {
                "risk_level": "未知",
                "overall_score": 0,
                "dimension_scores": {},
                "triggered_kill_rules": [],
                "stacking_risks": [],
                "fix_suggestions": [],
            }
            state["risk_result"] = risk_result

        tool = self.tool_registry.get("report_generator")
        if tool is None:
            # 无报告生成器 → 使用 risk_result 作为最小报告
            state["report_json"] = risk_result
            state["report_html"] = ""
            state["summary_text"] = risk_result.get("summary_text", "")
            state["success"] = not bool(errors)
            state["current_step"] = AgentRole.REPORTER.value
            return

        result = await asyncio.wait_for(
            tool.execute(
                risk_result=risk_result,
                structured_data=structured_data,
                itinerary_id=state.get("itinerary_id", ""),
                original_filename=state.get("original_filename", ""),
            ),
            timeout=self.policy.timeout_seconds,
        )

        if result.success:
            report_data: dict = result.data if isinstance(result.data, dict) else {}
            report_json = report_data.get("report_json", risk_result)
            state["report"] = report_data
            state["report_json"] = report_json
            state["report_html"] = report_data.get("report_html", "")
            state["summary_text"] = report_json.get("summary_text", "")
            state["success"] = not bool(errors)
        else:
            state["report_json"] = risk_result
            state["report_html"] = ""
            state["summary_text"] = risk_result.get("summary_text", "")
            state["success"] = False

        # 持久化到 DB
        await self._persist_report(state)
        state["current_step"] = AgentRole.REPORTER.value

    # ── RAG 增强 ────────────────────────────────────────────

    async def _act_rag_enhance(
        self,
        state: dict[str, Any],
        sup: SupervisorState,
    ) -> None:
        """RAG 知识库检索 — 为 LLM 提取或风险评估提供上下文."""
        structured_data = state.get("structured_data", {})
        if not structured_data or self.db_session_factory is None:
            state["rag_context"] = ""
            return

        # 构建查询
        query_parts: list[str] = []
        days = structured_data.get("days", [])
        if days:
            locations = []
            for d in days:
                if isinstance(d, dict):
                    locs = d.get("locations") or d.get("destinations") or []
                    locations.extend(locs if isinstance(locs, list) else [locs])
            if locations:
                query_parts.append("目的地: " + ", ".join(str(l) for l in locations[:5]))

        activities = structured_data.get("activities") or structured_data.get("highlights") or []
        if activities:
            query_parts.append("活动: " + ", ".join(str(a) for a in activities[:5]))

        if not query_parts:
            state["rag_context"] = ""
            return

        query = "; ".join(query_parts)

        try:
            from app.rag.retrieval_pipeline import RetrievalPipeline
            from app.rag.embedder.base import BaseEmbedder

            async with self.db_session_factory() as session:
                embedder = BaseEmbedder()
                pipeline = RetrievalPipeline(session, embedder, top_k=5)
                rag_result = await pipeline.retrieve(query)
                rag_context = pipeline.format_context(rag_result)

            state["rag_context"] = rag_context
            state["rag_result"] = {
                "regulations_count": len(rag_result.regulations),
                "similar_cases_count": len(rag_result.similar_cases),
                "retrieval_ms": rag_result.retrieval_ms,
            }
            logger.info("supervisor_rag_enhanced",
                        regulations=len(rag_result.regulations),
                        cases=len(rag_result.similar_cases),
                        trace_id=state.get("trace_id"))
        except Exception as exc:
            logger.warning("supervisor_rag_failed", error=str(exc))
            state["rag_context"] = ""

    # ── 降级处理 ────────────────────────────────────────────

    def _apply_fallback(
        self,
        agent: AgentRole,
        state: dict[str, Any],
        sup: SupervisorState,
    ) -> None:
        """应用降级策略 — 用最小可用数据继续."""
        logger.warning("supervisor_fallback_applied",
                       agent=agent.value,
                       error=sup.last_error,
                       trace_id=state.get("trace_id"))

        if agent == AgentRole.EXTRACTOR:
            # 提取降级: 使用空结构化数据模板
            state.setdefault("structured_data", {
                "days": [],
                "activities": [],
                "destinations": [],
            })
            state.setdefault("confidence", 0.0)

        elif agent == AgentRole.ASSESSOR:
            # 评估降级: 使用保守的高风险默认值
            state.setdefault("risk_result", {
                "risk_level": "未知",
                "overall_score": 50,
                "dimension_scores": {
                    "physical": 50, "medical": 50, "dignity": 50,
                    "liability": 50, "experience": 50,
                },
                "triggered_kill_rules": [],
                "stacking_risks": [],
                "fix_suggestions": [{
                    "category": "fallback",
                    "severity": "warning",
                    "suggestion": "数据不完整, 评估结果可能不准确, 建议人工复核",
                }],
            })

        events: list[dict] = state.get("events", [])
        events.append({
            "agent": agent.value,
            "status": "fallback",
            "timestamp": time.time(),
            "reason": sup.last_error,
        })
        state["events"] = events

    # ── 辅助 ────────────────────────────────────────────────

    def _add_error(
        self,
        state: dict[str, Any],
        agent: AgentRole,
        message: str,
    ) -> None:
        errors: list[dict] = state.get("errors", [])
        errors.append({
            "step": agent.value,
            "error": message,
            "timestamp": time.time(),
        })
        state["errors"] = errors

    async def _persist_report(self, state: dict[str, Any]) -> None:
        """持久化报告到数据库."""
        if self.db_session_factory is None:
            return

        itinerary_id = state.get("itinerary_id", "")
        if not itinerary_id:
            return

        report_json: dict = state.get("report_json", {})
        try:
            from app.models.report import RiskReport
            from app.core.ownership import SYSTEM_OWNER_ID

            async with self.db_session_factory() as session:
                report = RiskReport(
                    itinerary_id=itinerary_id,
                    user_id=state.get("user_id") or SYSTEM_OWNER_ID,
                    agency_id=state.get("agency_id"),
                    risk_level=report_json.get("risk_level", "未知"),
                    overall_score=report_json.get("overall_score", 0),
                    dimension_scores=report_json.get("dimension_scores", {}),
                    triggered_kill_rules=report_json.get("triggered_kill_rules", []),
                    stacking_risks=report_json.get("stacking_risks", []),
                    fix_suggestions=report_json.get("fix_suggestions", []),
                    summary_text=report_json.get("summary_text", ""),
                )
                session.add(report)
                await session.commit()
                logger.info("supervisor_report_persisted", itinerary_id=itinerary_id)
        except Exception as exc:
            logger.error("supervisor_persist_failed",
                         itinerary_id=itinerary_id,
                         error=str(exc))

    # ── 决策历史导出 ────────────────────────────────────────

    def export_decisions(
        self,
        state: dict[str, Any],
    ) -> list[dict[str, Any]]:
        """导出决策历史 (可审计)."""
        return state.get("supervisor_decisions", [])


# ═════════════════════════════════════════════════════════════
# 工厂函数
# ═════════════════════════════════════════════════════════════

def create_supervisor(
    tool_registry: ToolRegistry,
    decision_policy: DecisionPolicy | None = None,
    db_session_factory: async_sessionmaker[AsyncSession] | None = None,
    redis_client: Any = None,
) -> SupervisorAgent:
    """创建 Supervisor Agent 实例."""
    return SupervisorAgent(
        tool_registry=tool_registry,
        decision_policy=decision_policy or DecisionPolicy(),
        db_session_factory=db_session_factory,
        redis_client=redis_client,
    )


def build_supervisor_initial_state(
    file_path: str = "",
    original_filename: str = "",
    age_group: str = "",
    health_tags: list[str] | None = None,
    itinerary_id: str = "",
    enable_enhanced_analysis: bool = False,
    max_retries: int = DEFAULT_MAX_RETRIES,
    rag_enabled: bool = False,
) -> dict[str, Any]:
    """构建 Supervisor 初始状态."""
    return {
        "file_path": file_path,
        "original_filename": original_filename,
        "age_group": age_group,
        "health_tags": health_tags or [],
        "itinerary_id": itinerary_id,
        "enable_enhanced_analysis": enable_enhanced_analysis,
        "current_step": AgentRole.SAFETYGUARD.value,
        "retry_count": 0,
        "max_retries": max_retries,
        "rag_enabled": rag_enabled,
        "rag_context": "",
        "confidence": 0.0,
        "trace_id": str(uuid.uuid4())[:8],
        "events": [],
        "errors": [],
        "success": False,
    }
