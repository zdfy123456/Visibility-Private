"""Supervisor 拓扑可视化 — Agent 拓扑图 + 路由决策图 + 失败恢复策略.

提供:
  1. agent_topology_mermaid()     — Agent 拓扑 Mermaid 图
  2. routing_decision_mermaid()   — 路由决策流 Mermaid 图
  3. failure_recovery_mermaid()   — 失败恢复策略 Mermaid 图
  4. agent_capability_matrix()    — Agent 能力矩阵 (Markdown)
  5. decision_policy_table()      — 决策策略表 (Markdown)
  6. export_all()                 — 全部导出到 .md 文件
"""

from __future__ import annotations

from pathlib import Path
from typing import Any

from app.agent.supervisor_agent import AgentRole


def agent_topology_mermaid() -> str:
    """Agent 拓扑图 — 5 worker + 1 Supervisor."""
    return """\
```mermaid
graph TD
    START([START]) --> SUPERVISOR

    subgraph "Supervisor Agent (ReAct Loop)"
        SUPERVISOR[🧠 Supervisor<br/>observe → think → act]
    end

    subgraph "Worker Agents"
        SAFETY[🛡️ SafetyGuard<br/>validate · strip_pii<br/>rate_limit]
        EXTRACT[📝 Extractor<br/>llm_extractor<br/>tool calling]
        ASSESS[⚖️ Assessor<br/>risk_engine<br/>kill_rules · 5-dim scoring]
        REPORT[📊 Reporter<br/>report_generator<br/>persist to DB]
    end

    subgraph "External Services"
        LLM[🤖 LLM API<br/>DashScope / Qwen]
        RAG[📚 RAG KB<br/>pgvector + BM25]
        DB[(🗄️ PostgreSQL<br/>itineraries + reports)]
    end

    SUPERVISOR -->|"1. validate"| SAFETY
    SAFETY -->|"raw_text ✓"| SUPERVISOR
    SUPERVISOR -->|"2. extract"| EXTRACT
    EXTRACT -->|"structured_data"| SUPERVISOR
    EXTRACT -.->|"tool call"| LLM
    SUPERVISOR -->|"3. assess"| ASSESS
    ASSESS -.->|"rag enhance"| RAG
    ASSESS -->|"risk_result"| SUPERVISOR
    SUPERVISOR -->|"4. report"| REPORT
    REPORT -->|"persist"| DB
    REPORT -->|"report_json"| SUPERVISOR
    SUPERVISOR --> END([END])

    style SUPERVISOR fill:#fff3e0,stroke:#f57c00,stroke-width:3px
    style SAFETY fill:#e8f5e9,stroke:#388e3c
    style EXTRACT fill:#e3f2fd,stroke:#1976d2
    style ASSESS fill:#fce4ec,stroke:#c62828
    style REPORT fill:#f3e5f5,stroke:#7b1fa2
    style LLM fill:#e0e0e0,stroke:#757575
    style RAG fill:#e0e0e0,stroke:#757575
    style DB fill:#e0e0e0,stroke:#757575
```
"""


def routing_decision_mermaid() -> str:
    """路由决策流 — Supervisor 每一步的决策路径."""
    return """\
```mermaid
graph TD
    OBSERVE[👁️ OBSERVE<br/>读取 state: confidence,<br/>kill_rules, retry_count,<br/>timeout, errors] --> THINK

    THINK{🧠 THINK<br/>评估 DecisionPolicy} -->|"confidence < threshold<br/>+ retries_left"| RETRY
    THINK -->|"kill_rule triggered<br/>+ early_exit"| SKIP
    THINK -->|"rag_enabled<br/>+ no context"| RAG
    THINK -->|"retry_count ≥ max<br/>+ partial data"| FALLBACK
    THINK -->|"timeout or<br/>errors ≥ max"| ABORT
    THINK -->|"all clear"| PROCEED

    RETRY[🔄 RETRY<br/>retry_count++<br/>re-execute current agent] --> OBSERVE

    RAG[📚 RAG_ENHANCE<br/>检索知识库<br/>注入上下文] --> PROCEED

    SKIP[⏭️ SKIP_TO_REPORT<br/>Kill Rule 触发<br/>跳过详细评分] --> REPORT

    FALLBACK[⚠️ FALLBACK<br/>降级处理<br/>用最小数据继续] --> PROCEED

    ABORT[❌ ABORT<br/>不可恢复<br/>返回错误] --> END_FAIL

    PROCEED[✅ PROCEED<br/>执行 ACT<br/>进入下一步] --> END_OK

    REPORT[📊 → Reporter]

    END_OK((继续流程))
    END_FAIL((终止流程))

    style OBSERVE fill:#e8eaf6,stroke:#3949ab
    style THINK fill:#fff3e0,stroke:#f57c00,stroke-width:3px
    style RETRY fill:#fff9c4,stroke:#f9a825
    style RAG fill:#e8f5e9,stroke:#388e3c
    style SKIP fill:#ffebee,stroke:#c62828
    style FALLBACK fill:#fff3e0,stroke:#ef6c00
    style ABORT fill:#ffcdd2,stroke:#b71c1c
    style PROCEED fill:#c8e6c9,stroke:#2e7d32
```
"""


def failure_recovery_mermaid() -> str:
    """失败恢复策略 — 多层降级路径."""
    return """\
```mermaid
graph TD
    NORMAL[🟢 正常流程] --> CHECK{故障检测}

    CHECK -->|"LLM API 超时/失败"| LLM_FAIL
    CHECK -->|"规则引擎异常"| ENGINE_FAIL
    CHECK -->|"RAG 不可用"| RAG_FAIL
    CHECK -->|"DB 写入失败"| DB_FAIL
    CHECK -->|"全部正常"| NORMAL

    LLM_FAIL[🤖 LLM 提取失败] --> LLM_STRATEGY{恢复策略}
    LLM_STRATEGY -->|"retry ≤ max"| LLM_RETRY[🔄 指数退避重试<br/>1s → 2s → 4s]
    LLM_STRATEGY -->|"retry > max"| LLM_FALLBACK[⚠️ 使用空模板<br/>标记 confidence=0<br/>人工复核标签]
    LLM_RETRY --> CHECK

    ENGINE_FAIL[⚖️ 规则引擎失败] --> ENGINE_STRATEGY{恢复策略}
    ENGINE_STRATEGY -->|"有 structured_data"| ENGINE_FALLBACK[⚠️ 保守评分<br/>所有维度=50<br/>risk_level=未知]
    ENGINE_STRATEGY -->|"无数据"| ENGINE_ABORT[❌ 中止评估<br/>返回错误]

    RAG_FAIL[📚 RAG 不可用] --> RAG_FALLBACK[⚠️ 跳过 RAG<br/>仅用 LLM 提取<br/>标记 rag_enabled=false]

    DB_FAIL[🗄️ DB 写入失败] --> DB_STRATEGY{恢复策略}
    DB_STRATEGY -->|"异步重试"| DB_RETRY[🔄 最多 3 次<br/>指数退避]
    DB_STRATEGY -->|"重试耗尽"| DB_FALLBACK[⚠️ 返回 report_json<br/>但不持久化<br/>提示用户手动保存]

    style NORMAL fill:#c8e6c9,stroke:#2e7d32
    style CHECK fill:#fff3e0,stroke:#f57c00
    style LLM_FALLBACK fill:#fff9c4,stroke:#f9a825
    style ENGINE_FALLBACK fill:#fff9c4,stroke:#f9a825
    style RAG_FALLBACK fill:#fff9c4,stroke:#f9a825
    style DB_FALLBACK fill:#fff9c4,stroke:#f9a825
    style ENGINE_ABORT fill:#ffcdd2,stroke:#b71c1c
```
"""


def agent_capability_matrix() -> str:
    """Agent 能力矩阵 — 每个 agent 的工具、输入、输出、降级策略."""
    capabilities = [
        {
            "role": "🧠 Supervisor",
            "tools": "DecisionPolicy, ReAct loop",
            "input": "AgentState + file_path + health_tags",
            "output": "最终状态 (success, report, decisions, stats)",
            "timeout": "60s (per step)",
            "fallback": "per-agent fallback policies",
            "retry": "confidence-based + error-based",
        },
        {
            "role": "🛡️ SafetyGuard",
            "tools": "validate_file, strip_pii, check_rate_limit, document_parser",
            "input": "file_path, client_ip",
            "output": "raw_text (parsed + sanitized)",
            "timeout": "30s",
            "fallback": "跳过文件验证 (raw_text 已预注入)",
            "retry": "N/A (无状态)",
        },
        {
            "role": "📝 Extractor",
            "tools": "llm_extractor (DashScope/Qwen), RAG context injection",
            "input": "raw_text, health_tags, rag_context (optional)",
            "output": "structured_data, confidence (0.0-1.0)",
            "timeout": "60s",
            "fallback": "空模板 + confidence=0 + 人工复核标签",
            "retry": "置信度 < 0.6 且 retry ≤ 2 → 重试",
        },
        {
            "role": "⚖️ Assessor",
            "tools": "risk_engine (RiskAssessor), RAG retrieval pipeline",
            "input": "structured_data, health_tags, rag_context",
            "output": "risk_result (risk_level, scores, kill_rules, stacking_risks)",
            "timeout": "30s",
            "fallback": "保守评分 (所有维度=50, risk_level=未知)",
            "retry": "N/A (确定性评估)",
        },
        {
            "role": "📊 Reporter",
            "tools": "report_generator, DB persistence",
            "input": "risk_result, structured_data, itinerary_id",
            "output": "report_json, report_html, summary_text",
            "timeout": "30s",
            "fallback": "risk_result 作为最小报告 (无 HTML)",
            "retry": "DB 写入最多 3 次指数退避重试",
        },
    ]

    lines: list[str] = [
        "## Agent 能力矩阵",
        "",
        "| Agent | 工具 | 输入 | 输出 | 超时 | 降级 | 重试策略 |",
        "|-------|------|------|------|------|------|----------|",
    ]
    for c in capabilities:
        lines.append(
            f"| {c['role']} | {c['tools']} | {c['input']} | "
            f"{c['output']} | {c['timeout']} | {c['fallback']} | {c['retry']} |"
        )

    return "\n".join(lines)


def decision_policy_table() -> str:
    """决策策略参数表."""
    lines: list[str] = [
        "## Supervisor 决策策略参数",
        "",
        "| 参数 | 默认值 | 说明 |",
        "|------|--------|------|",
        "| `confidence_threshold` | 0.6 | LLM 提取置信度阈值, 低于此值触发重试 |",
        "| `max_retries` | 2 | 单个步骤最大重试次数 |",
        "| `timeout_seconds` | 60.0 | 单步超时 (秒), 超时触发降级 |",
        "| `max_errors` | 3 | 累计错误数上限, 超过触发降级或中止 |",
        "| `rag_enabled` | false | 是否启用 RAG 知识库增强 |",
        "| `enable_enhanced_analysis` | false | 是否启用 LLM 增强分析 |",
        "| `kill_rule_early_exit` | true | Kill Rule 触发时是否跳过详细评分 |",
        "| `graceful_degrade_on_failure` | true | 失败时是否优雅降级 (vs 中止) |",
        "",
        "### 决策优先级",
        "",
        "1. **ABORT** — 超时 / 错误数超限 / 不可恢复",
        "2. **SKIP_TO_REPORT** — Kill Rule 触发 (Assessor 后)",
        "3. **FALLBACK** — retry 耗尽, 降级处理",
        "4. **RETRY** — 低置信度 + 有剩余重试",
        "5. **RAG_ENHANCE** — RAG 可用 + 上下文缺失",
        "6. **PROCEED** — 正常流程, 进入下一步",
        "7. **DONE** — 流程完成",
        "",
        "### 失败恢复层级",
        "",
        "| 层级 | 故障类型 | 恢复策略 |",
        "|------|----------|----------|",
        "| L1 | LLM API 临时不可用 | 指数退避重试 (1s → 2s → 4s), 最多 2 次 |",
        "| L2 | LLM 置信度持续低 | 使用空模板 + 人工复核标签 |",
        "| L3 | 规则引擎异常 | 保守评分 (全维度 50, risk_level=未知) |",
        "| L4 | RAG 不可用 | 跳过 RAG, 仅用 LLM 提取 |",
        "| L5 | DB 写入失败 | 指数退避重试 3 次, 最终返回 JSON 不持久化 |",
        "| L6 | 完全不可恢复 | 中止评估, 返回详细错误信息 |",
    ]
    return "\n".join(lines)


def export_all(output_dir: str | Path = ".") -> dict[str, str]:
    """导出全部拓扑图和策略文档到 .md 文件.

    Returns:
        {文件名: 内容} 映射.
    """
    output_dir = Path(output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)

    sections: dict[str, str] = {
        "agent_topology.md": agent_topology_mermaid(),
        "routing_decision.md": routing_decision_mermaid(),
        "failure_recovery.md": failure_recovery_mermaid(),
    }

    # 完整文档
    full_doc = "\n\n---\n\n".join([
        "# Supervisor Agent 架构文档\n",
        agent_topology_mermaid(),
        routing_decision_mermaid(),
        failure_recovery_mermaid(),
        agent_capability_matrix(),
        decision_policy_table(),
    ])

    for filename, content in sections.items():
        (output_dir / filename).write_text(content, encoding="utf-8")

    full_path = output_dir / "supervisor_architecture.md"
    full_path.write_text(full_doc, encoding="utf-8")

    return {"full": str(full_path), **{k: str(output_dir / k) for k in sections}}


def print_decision_policies(policy: Any) -> str:
    """将 DecisionPolicy 实例格式化为可读字符串."""
    return "\n".join([
        "## 当前决策策略",
        "",
        f"- **置信度阈值**: {policy.confidence_threshold}",
        f"- **最大重试次数**: {policy.max_retries}",
        f"- **超时时间**: {policy.timeout_seconds}s",
        f"- **最大错误数**: {policy.max_errors}",
        f"- **RAG 启用**: {policy.rag_enabled}",
        f"- **增强分析**: {policy.enable_enhanced_analysis}",
        f"- **Kill Rule 早退**: {policy.kill_rule_early_exit}",
        f"- **优雅降级**: {policy.graceful_degrade_on_failure}",
    ])
