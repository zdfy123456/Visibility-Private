# Cerebrum

> OpenWolf's learning memory. Updated automatically as the AI learns from interactions.
> Do not edit manually unless correcting an error.
> Last updated: 2026-05-14

## User Preferences

<!-- How the user likes things done. Code style, tools, patterns, communication. -->

## Key Learnings

- **Project:** 银发AI项目
- **Description:** AI 驱动的银发旅游行程风险评估平台。

- **CI/CD Stack (2026-05-18):**
  - 6 workflows: `ci.yml` (lint/test/typecheck/migration/docker/security), `pr-checks.yml` (title-lint/size-label/auto-assign), `codeql.yml` (Python+JS/TS weekly), `dependency-review.yml` (license+vuln on dep changes), `stale.yml` (auto-close PRs 14d/issues 60d), `rollback.yml` (DB downgrade + Docker rebuild)
  - Backend: ruff (check+format) + mypy strict + pytest (cov≥80%) with PostgreSQL+Redis service containers + Alembic migration test with pgvector
  - Frontend: eslint + prettier + tsc --noEmit + vitest + Playwright E2E
  - Security: pip-audit + npm audit + Trivy filesystem + CodeQL + dependency-review
  - All jobs have `timeout-minutes`; `workflow_dispatch` supports skip-e2e/skip-security
  - Concurrency: `cancel-in-progress: true` for CI; group by workflow+ref

## Do-Not-Repeat

<!-- Mistakes made and corrected. Each entry prevents the same mistake recurring. -->
<!-- Format: [YYYY-MM-DD] Description of what went wrong and what to do instead. -->

## Key Learnings

- **MCP Architecture (2026-05-19):** 项目新增 MCP (Model Context Protocol) 工具系统, 三层架构:
  - `MCPClient` — JSON-RPC 2.0 通信层, 通过 stdio 子进程管理 MCP server 生命周期
  - `MCPRouter` — 路由层, 集成 timeout + retry (指数退避, tenacity) + fallback (本地 JSON) + cache (Redis)
  - `MCPToolRegistry` — 桥接层, 将 MCP tool 适配为 `BaseTool` 接口, 供现有 AgentRunner/LangGraphOrchestrator 使用
- **MCP Servers:** filesystem (文件读取), fetch (HTTP API), postgres (数据库查询) — 所有 server 默认 disabled, 仅开发调试需要
- **External Tools (2026-05-19):** `get_altitude` (Open-Meteo Elevation API + 本地海拔表), `get_weather_history` (Open-Meteo Archive API + 月度气候表), `find_nearest_hospital` (Nominatim Overpass API + 预置医院表) — 三个工具均有完整 fallback 数据, 无需外部 API 即可返回合理结果
- **Tool QoS 策略:** timeout→retry (max 3次, 指数退避 1s→2s→4s, 上限 10s)→fallback (data/fallback/*.json)→cache (Redis TTL, 天气 7天 / 海拔 1天 / 医院 30天)
- **MCPManager** — 一键初始化完整 MCP 栈, 惰性单例 (`get_mcp_manager()`), 管理 server 启停 + 健康检查

## Decision Log

<!-- Significant technical decisions with rationale. Why X was chosen over Y. -->

- **MCP servers 默认 disabled (2026-05-19):** npx 子进程启动开销大 (~2s), 业务工具内置完整 fallback 数据, MCP 仅作为可选增强层而非运行时依赖
- **本地 fallback 优于 API 依赖 (2026-05-19):** 海拔/气候/医院数据变化率极低 (年~季级别), 本地 JSON 覆盖中国主要旅游城市, 响应速度 <1ms vs API ~500ms, 且零网络依赖
- **MCPRouter 降级链:** cache hit → MCP call → retry 3次 → fallback JSON → error. 保证工具在任一环节失败时仍有合理输出
- **Event-Driven Architecture (2026-05-19):** Redis Streams + WebSocket 事件驱动架构, 6 Stream 分区:
  - `events:assessment` — assessment.completed, kill_rule.triggered
  - `events:report` — report.ready
  - `events:agent` — agent.step, agent.error, agent.trace
  - `events:feedback` — feedback.collected
  - `retry:events` — 重试队列 (指数退避 1s→2s→4s→8s, cap 60s, 最多 3 次)
  - `dlq:events` — 死信队列 (支持查询 + 重放)
  - EventPublisher → Redis XADD → Consumer Group (silver-risk-workers) → XREADGROUP + XACK + Claim pending (60s)
  - WebSocket: ws://host/ws/events?trace_id=xxx, 按 trace_id 精准推送到前端
  - 前端 useAgentEvents hook: 自动连接/重连 (5s), 实时更新 AgentTrace 状态, EventStream 展示最近 100 条事件
  - 事件发射内置在 assess.py 的 _run_pipeline (legacy) 和 _run_langgraph_pipeline (StateGraph) 中, 非阻塞 (失败不影响主流程)
