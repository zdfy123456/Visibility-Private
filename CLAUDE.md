# OpenWolf

@.wolf/OPENWOLF.md

This project uses OpenWolf for context management. Read and follow .wolf/OPENWOLF.md every session. Check .wolf/cerebrum.md before generating code. Check .wolf/anatomy.md before reading files.


# 银发行程风险裁判系统 — 项目级 AI 协作指南

## 项目概述

**银发行程风险裁判系统（Silver Travel Risk Assessment System）** 是一个面向银发旅游市场的 AI 驱动行程风险评估平台。核心功能：上传行程文件（Word/PDF）→ LLM 提取结构化数据 → 规则引擎评估风险 → 生成可解释报告。

**目标用户**：旅行社产品经理/计调、银发旅游平台、个人裁判顾问。

## 技术栈

| 层 | 选型 |
|----|------|
| 后端 | Python FastAPI (async) |
| 前端 | Next.js 15 (App Router) + TailwindCSS + shadcn/ui |
| ORM | SQLAlchemy 2.0 (async) |
| 数据库 | PostgreSQL 15 + pgvector |
| 缓存 | Redis |
| AI 服务 | 阿里云 DashScope (Qwen)，兼容 OpenAI SDK |
| 文件解析 | python-docx + pdfplumber |
| 鉴权 | python-jose (JWT) |
| 容器化 | Docker Compose |
| 报告 PDF | WeasyPrint |

## 架构

前后端分离，4 容器部署（Frontend + Backend + PostgreSQL + Redis），Nginx 反向代理。

### 关键架构决策（ADRs）

1. **前后端分离而非 Next.js 单体** — Python 生态在文档解析（python-docx, pdfplumber）和 LLM SDK 方面更成熟，规则引擎用 Python 实现更自然
2. **规则引擎为权威，LLM 为建议** — 防止 LLM 幻觉影响评判结果，规则引擎作为最终裁判
3. **Docker Compose 而非 K8s** — MVP 阶段单机部署足够，YAGNI
4. **DashScope/Qwen 而非 OpenAI** — 国内合规，零数据留存承诺，PIPL 合规

### 风险引擎流水线

```
Phase 0: 数据加载 → Phase 1: Kill Rules (一票否决) → Phase 2: 5维评分
→ Phase 3: 风险叠加 → Phase 4: 总分+等级映射 → Phase 5: LLM 增强分析(可选)
```

5 个风险维度：体力(25%) 医疗(30%) 尊严(20%) 责任(15%) 体验(10%)

### AI Agent 架构

MVP 采用 **简化版单 Agent 顺序流水线**（不做 ReAct 自主循环）：

```
API 路由 → Agent.run()
  ├── document_parser(file)     → raw_text
  ├── llm_extractor(raw_text)   → structured_data
  ├── risk_engine(structured)   → risk_result
  └── report_generator(result)  → report
```

- **Agent 层**：`backend/app/agent/` — base.py, registry.py, runner.py, safety.py
- **工具接口**：所有工具实现 `BaseTool` → `async execute(**kwargs) -> ToolResult`
- **配置入口**：`backend/data/agent_config.yaml`（编排模式/工具链/安全参数）
- **API 与 Agent 关系**：API 路由是薄层（路由+鉴权），所有业务逻辑通过 Agent.run() 编排。V2 引入 ReAct 时 API 层零改动
- **记忆取舍**：MVP 不做会话记忆和向量记忆；规则记忆用 `rules.yaml`；结果记忆用 Redis 缓存

### Spec Driven Design（规约优先）

**先定规约，后写代码。** 所有模块开发前必须有明确的输入/输出契约：

- **OpenAPI 规约**：FastAPI Pydantic schema 即规约，`/docs` 自动生成 Swagger UI
- **规则 YAML Schema**：`backend/specs/rules_schema.yaml` 定义规则文件的 JSON Schema
- **LLM 输出 Schema**：`backend/specs/llm_output_schema.json` 约束 LLM 结构化输出
- **验收标准**：`backend/specs/acceptance_criteria.yaml` — 每条模块有可验证 AC

### 项目结构（MVP 约 65 个文件）

```
silver-travel-risk/
├── docker-compose.yml
├── .env.example
├── nginx.conf
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── api/          # upload, assess, report 路由
│   │   ├── agent/        # base, registry, runner, safety
│   │   ├── models/       # SQLAlchemy 模型
│   │   ├── schemas/      # Pydantic schema
│   │   ├── services/     # document_parser, llm_extractor, report_generator
│   │   ├── engine/       # rule_loader, kill_rules, dimension_scorer, stacking_engine, assessor
│   │   └── db/           # database.py, crud.py
│   ├── data/
│   │   ├── rules.yaml           # 风险规则配置（~30-40条）
│   │   ├── agent_config.yaml    # Agent 编排配置
│   │   └── llm_prompts.py
│   ├── specs/
│   │   ├── openapi.yaml
│   │   ├── rules_schema.yaml
│   │   ├── llm_output_schema.json
│   │   └── acceptance_criteria.yaml
│   ├── migrations/
│   └── tests/
├── frontend/
│   └── src/
│       ├── app/          # layout, 首页, report/[id] 页面
│       ├── components/   # FileUpload, RiskBadge, DimensionChart, KillRuleAlert 等
│       └── lib/          # api.ts, types.ts
└── docs/                 # YFgn.md, XTJG.md, AIAGENT.md, CCE.md
```

## 开发约定

### 规约优先 (Spec First)
- 先定义 OpenAPI/Pydantic schema，后写路由实现
- 先定义 rules.yaml 条目的 JSON Schema，后添加规则
- 先写验收标准，后写实现代码

### Harness Engineering（质量门禁）
- **Lint**：Ruff (Python) + ESLint/Prettier (TypeScript) — CI 必须通过
- **Git hooks**：pre-commit (lint-staged) + commitlint (Conventional Commits)
- **CI**：GitHub Actions — lint → test → build → docker compose up 冒烟测试
- **测试框架**：pytest + pytest-asyncio + pytest-cov (≥80%) + Vitest (前端)

### 新规则只需编辑 YAML

`backend/data/rules.yaml` 是规则配置的唯一入口。新增规则无需改代码。

### API 响应统一信封

```json
{ "success": true, "data": {}, "error": null, "meta": { "page": 1, "limit": 20, "total": 85 } }
```

### 数据库

- UUID 主键，Timestamptz 时间戳
- 行程表 `itineraries`，报告表 `risk_reports`（级联删除）
- 健康数据 AES-256-GCM 加密后写库

## 安全与 PIPL 合规（强制）

### CRITICAL 红线

- **仅使用阿里云 DashScope/Qwen**，健康数据禁止发送至非中国 LLM API
- **LLM 发送前剥离 PII**（姓名/身份证/电话）
- **健康数据 AES-256-GCM 加密存储**
- **PIPL 第 28 条单独同意流程**（处理敏感个人信息）
- **可解释报告 + 人工复核路径**（自动化决策解释权）

### LLM 安全四道防线

1. 文档消毒 — 提取纯文本，剥离元数据
2. PII 剥离 — 发送 LLM 前移除直接标识符
3. 提示词加固 — XML 分隔符 + 忽略内嵌指令
4. 输出验证 — 规则引擎为权威，LLM 仅建议

### 禁止事项

- 禁止将健康数据发送至 OpenAI / 境外 API
- 禁止在日志中记录未脱敏的健康数据
- 禁止跳过 PII 剥离直接发送原始文档至 LLM

## 实施阶段

| Phase | 内容 | 天数 |
|-------|------|------|
| 0 | 项目脚手架 & Harness (Docker + CI/CD + Lint + Git hooks + Test infra) | 1 |
| 1 | 数据模型与数据库 (SQLAlchemy + Alembic + Pydantic) | 1 |
| 1b | AI Agent 框架 (BaseTool + ToolRegistry + AgentRunner) | 0.5 |
| 2 | 规则引擎核心 (rules.yaml + 5引擎模块 + pytest) | 2 |
| 3 | 文档解析与 LLM 集成 (DocumentParser + LLMExtractor) | 2 |
| 4 | 风险评估 API 与报告生成 | 1.5 |
| 5 | 前端 Web UI | 2 |
| 6 | 集成、打磨与文档 | 1 |

**总计 11 天（单人约 2 周）**。Phase 2 和 Phase 3 可并行；Phase 5 组件可在 Phase 2/3 期间开始。

## Claude Code 协作要点

- **规则引擎测试优先** — Phase 2 的核心必须在零 LLM 依赖下通过全部 pytest
- **Mock LLM 进行集成测试** — 避免每次测试调用真实 API
- **MVP 不做**：微服务拆分、行中动态评估、ML 模型训练、向量语义搜索、移动端/小程序、Kafka/Flink/Spark、多租户 RBAC

## 模块接口规范（合约）

### 后端模块依赖图

main.py (FastAPI app)
  └── api/ (路由薄层) -> 依赖 AgentRunner
  └── agent/ (编排层: base.py, registry.py, runner.py, safety.py, risk_engine_agent.py, travel_agent.py)
  └── engine/ (规则引擎: rule_loader, kill_rules, dimension_scorer, stacking_engine, assessor)
  └── services/ (工具实现: document_parser, llm_extractor, report_generator -> 均继承 BaseTool)
  └── models/ (SQLAlchemy ORM: itinerary.py, report.py)
  └── schemas/ (Pydantic: common.py, itinerary.py, report.py)
  └── db/ (数据库: database.py, crud.py)

### 核心接口清单

| 模块 | 导出 | 说明 |
|------|------|------|
| agent/base.py | ToolResult, BaseTool | success/data/error/metadata; 抽象工具基类 |
| agent/registry.py | ToolRegistry, tool_registry | 工具注册/查找/列表 |
| agent/runner.py | AgentRunner | 顺序流水线: run(**context) -> list[ToolResult] |
| agent/risk_engine_agent.py | RiskEngineAgent, PhaseResult | 规则引擎 Agent: 5 阶段流水线 (Phase 0-5)，按 risk_engine.json Spec |
| agent/travel_agent.py | TravelAgent, TravelAssessRequest, TravelAssessResult | 全链路编排 Agent: 安全门禁 → 4 步流水线 → 持久化，按 agent_pipeline.json Spec |
| agent/safety.py | validate_file, strip_pii, check_rate_limit | 文件验证/PII剥离/速率限制 |
| engine/rule_loader.py | RuleLoader | load()/reload() 从 rules.yaml 读取 |
| engine/kill_rules.py | KillRuleEvaluator | evaluate(structured_data) -> 触发的一票否决规则[] |
| engine/dimension_scorer.py | DimensionScorer, DIMENSION_WEIGHTS | score(structured_data, health_tags) -> 5维分数 |
| engine/stacking_engine.py | StackingEngine | evaluate(structured_data) -> 叠加风险[] |
| engine/assessor.py | RiskAssessor, RISK_THRESHOLDS | assess(structured_data, health_tags) -> 完整结果 |
| db/database.py | engine, async_session, Base, get_db | SQLAlchemy 引擎与会话 |
| db/crud.py | get_by_id, list_all, create, delete | 通用异步 CRUD |
| schemas/common.py | APIResponse | 统一响应信封 {success, data, error, meta} |
| models/itinerary.py | Itinerary | itineraries 表, structured_data(JSONB) |
| models/report.py | RiskReport | risk_reports 表, FK->itineraries |

### 数据流合约

POST /api/upload -> DocumentParserTool -> strip_pii -> LLMExtractorTool -> DB INSERT -> 200
POST /api/assess/{id} -> DB SELECT -> RiskAssessor.assess -> DB INSERT risk_reports -> 200
GET /api/report/{id} -> DB SELECT -> 200 (JSON) 或 HTML

### 配置规范

| 文件 | 用途 | 修改方式 |
|------|------|----------|
| backend/data/rules.yaml | ~30条风险规则 | 直接编辑，零代码新增 |
| backend/data/agent_config.yaml | Agent编排+安全参数 | YAML配置 |
| backend/specs/llm_output_schema.json | LLM输出约束 | JSON Schema |
| backend/specs/acceptance_criteria.yaml | 验收标准 | 新增AC条目 |
| .env | 密钥/连接串 | 不提交Git |

### Prompt 模板文件映射

所有 LLM Prompt 模板集中管理在 `prompts/` 目录，通过 `PromptLoader` 加载。
Prompt 文件为 Markdown 格式，以 `---` 分隔元数据头部与正文。

#### 目录结构

```
prompts/
├── llm_extractor/              # Phase 3 — LLM 结构化提取
│   ├── system.md               # 系统角色定义 + 安全要求
│   ├── extraction.md           # 提取模板（{raw_text}, {json_schema} 变量注入）
│   └── few_shot.json           # Few-shot 示例数据
├── safety/                     # LLM 安全防线
│   ├── pii_stripping.md        # PII 剥离规则 + PIPL 合规依据
│   └── input_guarding.md       # 输入加固策略（XML 分隔符 + 对抗防御）
├── report_generator/           # Phase 4/5 — 报告生成
│   ├── risk_summary.md         # 风险摘要生成 Prompt
│   └── fix_suggestions.md      # 改进建议生成 Prompt
└── risk_analysis/              # Phase 5 — LLM 增强分析（可选）
    └── enhanced_analysis.md    # 最坏情况预警 + 不可售段 + 增强建议
```

#### 模块 → Prompt 文件 → 调用方 映射

| 模块 | Prompt 文件 | 调用方 (代码位置) | 加载方法 |
|------|------------|-------------------|----------|
| LLM 提取器 | `prompts/llm_extractor/system.md` | `services/llm_extractor.py:_build_messages()` | `get_system_prompt()` |
| LLM 提取器 | `prompts/llm_extractor/extraction.md` | `services/llm_extractor.py:_build_messages()` | `get_extraction_prompt().format(raw_text=..., json_schema=...)` |
| LLM 提取器 | `prompts/llm_extractor/few_shot.json` | `services/llm_extractor.py` (few-shot 注入) | `get_few_shot_example()` |
| PII 剥离 | `prompts/safety/pii_stripping.md` | `agent/safety.py:strip_pii()` | `loader.load_text("safety/pii_stripping.md")` |
| 输入加固 | `prompts/safety/input_guarding.md` | `services/llm_extractor.py:_build_messages()` | `loader.load_text("safety/input_guarding.md")` |
| 风险摘要 | `prompts/report_generator/risk_summary.md` | `services/report_generator.py:_build_summary_text()` | `loader.load_template(...).format(...)` |
| 改进建议 | `prompts/report_generator/fix_suggestions.md` | `services/report_generator.py:_generate_fix_suggestions()` | `loader.load_template(...).format(...)` |
| 增强分析 | `prompts/risk_analysis/enhanced_analysis.md` | `engine/assessor.py` Phase 5 | `loader.load_template(...).format(...)` |

#### Prompt 文件编辑规范

1. **元数据头部**（`---` 之间）记录模块名、调用方、变量注入清单
2. **正文**（第二个 `---` 之后）为实际 Prompt 文案
3. **变量占位符** 使用 `{variable_name}` 格式，由 `PromptLoader.load_template()` 返回后调用 `.format()` 填充
4. **新增 Prompt** 只需新建 `.md` 文件 + 在 llm_prompts.py 添加加载函数
5. **修改 Prompt** 直接编辑 `.md` 文件，无需改 Python 代码

#### 代码调用示例

```python
from app.data.llm_prompts import PromptLoader, get_system_prompt, get_extraction_prompt

# 方式 1: 便捷函数（向后兼容）
system = get_system_prompt()
user = get_extraction_prompt().format(raw_text=text, json_schema=schema)

# 方式 2: PromptLoader 直接加载（新模块推荐）
loader = PromptLoader()
safety_rules = loader.load_text("safety/pii_stripping.md", section="prompt")
summary_tpl = loader.load_template("report_generator/risk_summary.md")
summary = summary_tpl.format(
    risk_level="高风险",
    overall_score=65,
    physical=70, medical=55, dignity=40, liability=30, experience=20,
    triggered_kill_rules="[]",
    stacking_risks="[{'reason': '高海拔+长步行+连续3天'}]"
)
```

### 前端模块接口

| 文件 | 导出 | 说明 |
|------|------|------|
| lib/types.ts | Itinerary, RiskReport, DimensionScores 等 | 全部类型定义 |
| lib/api.ts | uploadFile, assessItinerary, getReport | API调用 |
| components/FileUpload.tsx | FileUpload | 拖拽上传+客群标签 |
| components/ReportView.tsx | ReportView | 完整报告页 |
| components/RiskBadge.tsx | RiskBadge | 风险徽章 |
| components/DimensionChart.tsx | DimensionChart | 5维柱状图 |
| components/KillRuleAlert.tsx | KillRuleAlert | 否决警报 |
| components/StackingRiskCard.tsx | StackingRiskCard | 叠加风险卡片 |
