# 银发行程风险裁判系统 — MVP 实施计划

## 计划概述

基于 YFgn.md（业务需求）、XTJG.md（系统架构）、AIAGENT.md（AI代理架构）、CCE.md（开发流程）四份设计文档，经架构设计、实施规划、安全合规三方并行代理分析后，合成此最终实施计划。

**三方分析交叉验证结果：**
- 架构代理与规划代理在核心技术选型上高度一致
- 架构代理提出 Next.js 单体，规划代理提出前后端分离 → **采用分离架构**（Python 在文档解析和规则引擎方面更优，且安全代理的合规审查也基于 FastAPI）
- 安全代理的 PIPL 合规要求作为强制前置条件纳入

---

## 一、总体架构决策

### 前后端分离架构（4 容器：Frontend + Backend + PostgreSQL + Redis）

```
                    Nginx (port 80) — 反向代理
                   /                      \
  Frontend Container                      Backend Container
  Next.js 15 :3000                        FastAPI :8000

  Pages:                                  Routes:
  / → Upload                              POST /api/upload → 文件解析+LLM提取
  /report/:id → View                      POST /api/assess → 规则引擎评估
                                          GET  /api/report/:id → 报告

                                          Services:
                                          - DocumentParser
                                          - LLMExtractor
                                          - RiskEngine (Kill+Score+Stack)
                                          - ReportGenerator
                   \                      /
              PostgreSQL 15 + pgvector    Redis
              (行程/报告/规则)              (LLM缓存/限流)
```

**决策理由：**
- Python 生态在文档解析（python-docx, pdfplumber）和 LLM SDK 方面更成熟
- 规则引擎用 Python 实现更自然，YAML 配置解析库更丰富
- FastAPI 的类型安全（Pydantic）与规则强类型需求匹配
- Next.js 专注前端渲染，职责清晰
- Docker Compose 消除双服务运维复杂度

---

## 二、技术选型总结

| 层 | 选型 | 理由 |
|----|------|------|
| 后端框架 | Python FastAPI | 异步支持好，Pydantic 类型安全，文档解析库丰富 |
| 前端框架 | Next.js 15 (App Router) | SSR 利于报告展示，TailwindCSS 快速出组件 |
| UI 样式 | TailwindCSS + shadcn/ui | 中文适配好，组件丰富 |
| ORM | SQLAlchemy 2.0 (async) | Python 最成熟的异步 ORM |
| 数据库 | PostgreSQL 15 + pgvector | 事务可靠，预留向量检索能力 |
| 缓存 | Redis | LLM 响应缓存，限流计数器 |
| 文件解析 | python-docx + pdfplumber | 纯 Python，中文支持好 |
| AI 服务 | 阿里云 DashScope (Qwen) | 国内合规，零数据留存承诺 |
| AI SDK | openai (兼容接口) | DashScope 兼容 OpenAI API |
| 鉴权 | python-jose (JWT) | 轻量无状态 |
| 容器化 | Docker Compose | 单机部署，简单可靠 |
| 报告 PDF | WeasyPrint | Python 原生生成 |

---

## 三、Spec Driven Design 规约驱动设计

### 规约优先原则

**先定规约，后写代码。** 所有模块开发前必须有明确的输入/输出契约——规约即文档、测试、沟通的单一真相来源。

### 领域模型（DDD 核心实体）

```
Itinerary (行程) ──1:1──> RiskReport (评估报告)
      │
      └── structured_data (JSONB)
           ├── trip_name, total_days, daily_schedules[]
           ├── max_altitude, max_daily_walking_meters
           ├── nearest_hospital_km, medical_access_guaranteed
           └── has_forced_shopping, has_emergency_procedure

RiskReport
  ├── risk_level: 可售 | 风险可控 | 高风险 | 不可售
  ├── overall_score: 0-100
  ├── dimension_scores: {physical, medical, dignity, liability, experience}
  ├── triggered_kill_rules: []
  ├── stacking_risks: []
  └── fix_suggestions: []
```

### 接口契约（OpenAPI 3.0）

所有 API 路由基于 Pydantic schema 自动生成 OpenAPI 文档：

```yaml
# FastAPI 自动从 Pydantic 生成 OpenAPI，无需手写 YAML
# 关键端点契约：

POST /api/upload
  Request: multipart/form-data { file, age_group, health_tags[] }
  Response: { success, data: { itinerary_id } }

POST /api/assess/{itinerary_id}
  Response: { success, data: RiskReport }

GET /api/report/{itinerary_id}
  Response: { success, data: ReportJSON }
  Accept: text/html → ReportHTML
```

**FastAPI 优势：** Pydantic schema 即规约，`/docs` 自动生成 Swagger UI，规约与实现永不分离。

### 业务规则纲要（DSL/YAML）

风险规则以声明式 YAML 定义，零代码新增：

```yaml
# backend/data/rules.yaml 结构
kill_rules:
  - id: K001
    condition: { field: max_altitude, op: gt, value: 3500 }
    reason: "海拔超过3500米，高原反应风险极高"

dimension_rules:
  physical:
    - id: P001
      condition: { field: max_daily_walking_meters, op: gt, value: 3000 }
      score: 15
      chronic_bonus: { 关节炎: +5, 心脏病: +8 }

stacking_rules:
  - id: S001
    conditions:
      - { field: max_altitude, op: gt, value: 2500 }
      - { field: max_daily_walking_meters, op: gt, value: 5000 }
      - { field: max_consecutive_active_days, op: gt, value: 2 }
    bonus_score: 20
```

### 验收标准（Acceptance Criteria）

每条模块必须有可验证的 AC：

| 模块 | AC |
|------|-----|
| POST /api/upload | 有效 .docx → 200；.exe → 400 |
| Kill Rules | 海拔 4000m → 不可售，跳过后续评分 |
| Dimension Scorer | 五日连续步行无休 → physical_score ≥ 60 |
| Stacking Engine | 高海拔+长步行+连续3天 → 额外+20 |
| Report | 不可售报告包含非空 kill_rules + fix_suggestions |

### 规约文件目录

```
backend/specs/
├── openapi.yaml              # API 规约 (FastAPI 自动生成)
├── rules_schema.yaml         # 规则 YAML 的 JSON Schema
├── llm_output_schema.json    # LLM 输出 JSON Schema
└── acceptance_criteria.yaml  # 验收标准清单
```

---

## 四、数据库核心表

```sql
-- 行程
CREATE TABLE itineraries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agency_id UUID,
    title VARCHAR(500),
    original_filename VARCHAR(500),
    raw_text TEXT,
    structured_data JSONB,
    status VARCHAR(20) DEFAULT 'uploaded',
    age_group VARCHAR(20),
    health_tags JSONB DEFAULT '[]',
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 风险评估报告
CREATE TABLE risk_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    itinerary_id UUID NOT NULL REFERENCES itineraries(id) ON DELETE CASCADE,
    risk_level VARCHAR(20),              -- 可售/风险可控/高风险/不可售
    overall_score FLOAT,
    dimension_scores JSONB,              -- {physical: 35, medical: 20, ...}
    triggered_kill_rules JSONB,
    triggered_dimension_rules JSONB,
    stacking_risks JSONB,
    unsellable_segments JSONB,
    worst_case_warnings JSONB,
    fix_suggestions JSONB,
    summary_text TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);
```

---

## 五、API 设计

```
行程管理
  POST   /api/upload                     # 上传行程文件 + 客群标签
  GET    /api/itineraries                # 行程列表 (?page=1&limit=20)
  GET    /api/itineraries/:id            # 行程详情
  DELETE /api/itineraries/:id            # 删除行程 (级联删除)

风险评估
  POST   /api/assess/:itinerary_id       # 触发风险评估
  POST   /api/assess/upload-and-assess   # 上传+评估一步完成
  GET    /api/assess/:id                 # 评估结果

报告
  GET    /api/report/:itinerary_id       # 查看报告 JSON
  GET    /api/report/:itinerary_id/html  # 查看报告 HTML

健康检查
  GET    /api/health                     # 服务状态
```

**API 响应统一信封：**
```json
{
  "success": true,
  "data": {},
  "error": null,
  "meta": { "page": 1, "limit": 20, "total": 85 }
}
```

---

## 六、AI Agent 架构设计

### MVP Agent 定位

MVP 阶段采用 **简化版单 Agent 架构**：一个「行程风险分析 Agent」作为编排中心，串联文档解析、LLM 提取、规则评估、报告生成四个工具。不做多 Agent 协作、不做 ReAct 自主推理循环。

**决策理由：** MVP 的核心价值是规则引擎准确性和报告可解释性，而非 Agent 自主性。一次请求 = 一条确定性的流水线。

### Agent 角色定义

| 角色 | 职责 | 核心约束 |
|------|------|----------|
| 行程风险分析 Agent (SilverRiskAssessor) | 接收行程文件 → 调度工具链 → 输出风险评估报告 | 规则引擎为权威，LLM 仅作建议；所有数据必须走 PIPL 安全防线 |

### 编排模式：顺序流水线 (Sequential Pipeline)

```
API 请求 → Agent.run(context)
  │
  ├── Step 1: document_parser(file)     → raw_text
  ├── Step 2: llm_extractor(raw_text)   → structured_data
  ├── Step 3: risk_engine(structured)   → risk_result
  └── Step 4: report_generator(result)  → report (JSON + HTML)
```

**为什么 MVP 不用 ReAct：** 流水线确定性高、延迟可控、调试简单、每步可独立测试。V2 引入 ReAct 用于行中动态评估场景（需外部数据源）。

### 工具集定义

| 工具名 | 输入 | 输出 | 实现位置 | Phase |
|--------|------|------|----------|-------|
| `document_parser` | file_path (.docx/.pdf) | raw_text | services/document_parser.py | 3 |
| `llm_extractor` | raw_text + health_tags | structured_data | services/llm_extractor.py | 3 |
| `risk_engine` | structured_data | risk_result | engine/assessor.py | 2 |
| `report_generator` | risk_result + structured | report_json + report_html | services/report_generator.py | 4 |

### 工具注册规范

所有工具遵循统一接口，Agent 通过 `ToolRegistry` 加载：

```python
# backend/app/agent/base.py
class BaseTool:
    name: str
    description: str
    input_schema: dict  # JSON Schema

    async def execute(self, **kwargs) -> ToolResult: ...

class ToolResult:
    success: bool
    data: Any
    error: str | None
    metadata: dict  # latency, tokens_used, cache_hit
```

**关键设计决策：** API 层通过 Agent 调用工具，不直接调用 Service 层。这确保：① 统一错误处理 ② 全链路追踪 ③ V2 可平滑升级为 ReAct 模式。

### 记忆管理（MVP 取舍）

| 记忆类型 | MVP 方案 | V2 方案 |
|----------|----------|---------|
| 短期记忆（会话） | **不做** — 每次请求无状态，独立评估 | 会话窗口关联多轮对话 |
| 规则记忆 | `rules.yaml` 文件加载，启动时读入内存 | 规则版本管理 + 热更新 + 回退 |
| 向量记忆 | **不做** — MVP 无语义检索需求 | pgvector 存储行程嵌入 + 相似行程参考 |
| 结果记忆 | Redis 缓存 LLM 提取结果（相同文件 SHA256 → 相同结果） | 历史评估对比 + 趋势分析 |
| 事实记忆（Fact Store） | `structured_data` JSONB 字段即为事实存储 | 独立事实库支持复杂推理 |

### Agent 安全控制层

对应 PIPL 合规要求，在 Agent 层设置 6 道安全控制：

| 控制点 | 位置 | MVP 措施 |
|--------|------|----------|
| 文件验证 | Agent 入口 | 类型白名单 (.docx/.pdf)，大小上限 10MB |
| PII 剥离 | Step 1→2 之间 | 正则 + 规则引擎，移除姓名/身份证/电话 |
| 提示词加固 | Step 2 内部 | XML 分隔符包裹用户输入，明确忽略内嵌指令 |
| 输出校验 | Step 2→3 之间 | Pydantic 强校验 + extraction_confidence 阈值 |
| 速率限制 | Agent 入口 | Redis 计数器，单 IP 每分钟 10 次 |
| 成本控制 | Step 2 内部 | 单次 LLM token 上限 4000，相同文件 hash 走缓存 |

### Agent 配置化

Agent 行为和工具链通过 YAML 配置，零代码切换：

```yaml
# backend/data/agent_config.yaml
agent:
  name: "silver-risk-assessor"
  mode: "pipeline"           # MVP: pipeline, V2: react
  max_retries: 2
  llm_cache_ttl: 3600        # Redis 缓存 1 小时

tools:
  - document_parser
  - llm_extractor
  - risk_engine
  - report_generator

safety:
  max_file_size_mb: 10
  allowed_extensions: [".docx", ".pdf"]
  rate_limit_per_minute: 10
  max_llm_tokens_per_request: 4000
  extraction_confidence_threshold: 0.6
```

### Agent 与 API 层的关系

```
API 路由层 (薄层，只做路由+鉴权)
  │
  └── Agent.run()  ← 所有业务逻辑唯一入口
        │
        ├── tool_1.execute()
        ├── tool_2.execute()
        └── ...
```

API 路由不直接调用 Service，所有请求通过 Agent 编排。这确保 V2 引入多 Agent、ReAct 循环、或动态工具选择时，API 层零改动。

---

## 七、风险引擎架构（RiskEngine）

```
RiskEngine.assess(structured_data)
  │
  ├── Phase 0: 数据加载
  │   - 加载结构化行程数据 + 客群 health_tags + 活跃规则
  │
  ├── Phase 1: Kill Rules (一票否决) ← 优先级最高
  │   - 海拔 > 3500m / 强制购物 / 无医疗可达 / 无应急流程
  │   若任一触发 → 立即返回 不可售，跳过后续阶段
  │
  ├── Phase 2: 5维评分
  │   体力(25%) 医疗(30%) 尊严(20%) 责任(15%) 体验(10%)
  │   每维度 0-100 分，含慢病加成
  │
  ├── Phase 3: 风险叠加
  │   高海拔+长步行+连续行程 → +20
  │   高龄+高原+无医疗点 → +25
  │   连续早起+长车程+多日 → +15
  │
  ├── Phase 4: 总分 + 等级映射
  │   0-20→可售 / 21-45→风险可控 / 46-70→高风险 / 71-100→不可售
  │
  └── Phase 5: LLM 增强分析 (可选)
      - 风险摘要 / 最坏情况 / 改进建议
```

---

## 八、文件解析流水线

```
上传(.docx/.pdf/.文本输入) → 验证(类型/大小) → 文本提取
  .docx → python-docx
  .pdf  → pdfplumber
  → raw_text
→ PII 剥离 (移除姓名/身份证/电话)
→ LLM 结构化提取 (Qwen 国内API)
  - 系统提示词 + JSON Schema 约束
  - 重试 2 次 + Redis 缓存
→ Pydantic 校验 → 写入 structured_data
```

---

## 九、安全与 PIPL 合规（MVP 强制要求）

### CRITICAL 风险（必须处理）

| 风险 | MVP 措施 |
|------|----------|
| 健康数据发送至非中国 LLM API | 仅用阿里云 DashScope/Qwen |
| 慢病数据无应用层加密 | AES-256-GCM 加密后写库 |
| 健康数据无单独同意 | PIPL 第28条单独同意流程 |
| 缺少 PIPIA | 上线前完成个人信息保护影响评估 |
| 自动化决策无解释权 | 可解释报告 + 人工复核路径 |
| 恶意文档 Prompt 注入 | 文档消毒 + 提示词分隔符 + 规则引擎为权威 |

### LLM 安全四道防线

1. **文档消毒** — 提取纯文本，剥离元数据/隐藏文本
2. **PII 剥离** — 发送 LLM 前移除直接标识符
3. **提示词加固** — XML 分隔符 + 明确忽略内嵌指令
4. **输出验证** — 规则引擎为权威决策者，LLM 仅建议

---

## 十、分阶段实施计划

### Phase 0: 项目脚手架 & Harness Engineering (1 天)

**Docker 基础设施：**
- Docker Compose (frontend + backend + postgres + redis)
- Nginx 反向代理配置
- 后端 FastAPI main.py + CORS + health check
- 前端 Next.js + TailwindCSS 脚手架
- .env.example, 数据库连接配置

**质量门禁 (Quality Gates)：**
- 后端：Ruff (lint + format)，替代 Flake8/Black/isort
- 前端：ESLint + Prettier
- Git hooks：pre-commit (lint-staged) + commitlint (Conventional Commits)
- CI 配置：GitHub Actions — lint → test → build → docker compose up 冒烟测试

**工程化配置：**
- `.editorconfig` — 统一缩进/换行/编码
- `.gitignore` — Python + Node.js + Docker + .env
- `pyproject.toml` — Ruff + pytest + coverage 配置
- `.prettierrc` — 统一前端格式
- `commitlint.config.js` — Conventional Commits 校验

**测试框架搭建：**
- pytest + pytest-asyncio + pytest-cov (后端，覆盖率 ≥ 80%)
- Vitest + React Testing Library (前端)
- Docker Compose 集成测试 fixture

**验证：** `docker compose up` 启动 4 服务 → `curl localhost:8000/health` → `{"status":"ok"}` → `npm run lint && pytest && npm test` 全部通过

### Phase 1: 数据模型与数据库 (1 天)
- SQLAlchemy 模型 (Itinerary, RiskReport)
- Pydantic schemas
- Alembic 迁移
- 异步 CRUD helper

**验证：** 表创建成功，可读写行程和报告

### Phase 1b: AI Agent 框架 (0.5 天)
- Agent 基类 `BaseTool` 与 `ToolResult` 数据结构
- `ToolRegistry` 工具注册与查找
- `AgentRunner` 流水线编排器 (pipeline 模式)
- `agent_config.yaml` 配置加载
- Agent 安全控制：文件验证、PII 剥离调用点、速率限制
- pytest 单元测试 (空工具注册 / 流水线执行 / 安全校验)

**验证：** 注册 mock 工具 → `AgentRunner.run()` → 返回完整 `ToolResult` 链

### Phase 2: 规则引擎核心 (2 天) — 零 LLM 依赖
- `rules.yaml` — ~30-40 条规则覆盖 5 维 + 否决 + 叠加
- RuleLoader / KillRuleEvaluator / DimensionScorer / StackingEngine / RiskAssessor
- 条件求值器 (gt/gte/lt/lte/eq/neq/in/contains)
- pytest 单元测试 (安全行程 / 否决触发 / 叠加触发)

**验证：** `pytest tests/ -v` 全部通过

### Phase 3: 文档解析与 LLM 集成 (2 天)
- DocumentParser (.docx / .pdf → raw_text)
- LLMExtractor (提示词 + JSON Schema + 重试 + 缓存)
- POST /api/upload (multipart + 后台异步 LLM)
- llm_prompts.py (提示词模板 + few-shot)

**LLM 输出 Schema 核心字段：**
trip_name, total_days, max_altitude, max_daily_walking_meters, max_consecutive_active_days, avg_free_time_hours, daily_avg_sites, earliest_departure_time, has_rest_day, nearest_hospital_km, medical_access_guaranteed, has_emergency_procedure, has_forced_shopping, room_sharing_forced, has_senior_meal_option, insurance_included, has_24h_service, extraction_confidence

**验证：** `curl -X POST -F "file=@test.docx" localhost:8000/api/upload` → itinerary ID

### Phase 4: 风险评估 API 与报告生成 (1.5 天)
- POST /api/assess/:itinerary_id (RiskEngine + ReportGenerator)
- ReportGenerator (评估 → 用户可读报告)
- GET /api/report/:id (JSON + HTML)
- POST /api/assess/upload-and-assess (一步完成)
- API 集成测试

**验证：** Mock LLM → upload → assess → 报告字段完整

### Phase 5: 前端 Web UI (2 天)
- 首页：拖拽上传 + 年龄组 + 慢病标签多选
- ProcessingStatus 组件 (3秒轮询)
- 报告页：风险徽章(绿/黄/橙/红) + 5维柱状图 + 否决红色警报 + 风险叠加卡片 + 改进建议
- 布局标题「银发行程风险裁判系统」

**验证：** 浏览器手动 E2E

### Phase 6: 集成、打磨与文档 (1 天)
- Nginx 反向代理
- E2E API 测试
- 错误处理硬化
- README.md

**验证：** 全新 clone → 按 README → 完整流程跑通

---

## 十一、依赖关系图

```
Phase 0 (脚手架)
  │
  ├──► Phase 1 (数据模型)
  │       │
  │       ├──► Phase 1b (Agent 框架) ──► Phase 2 (规则引擎) ──► Phase 4 (API/报告) ──► Phase 6 (打磨)
  │       │                                  ▲
  │       ├──► Phase 3 (LLM/解析) ───────────┘
  │       │         │
  │       │         └──► Phase 5 (前端) ──────────► Phase 6
  │       │
  │       └──► Phase 5 (前端脚手架可与 Phase 0 同时开始)
```

**可并行：** Phase 2 和 Phase 3 在 Phase 1b 后可并行；Phase 5 组件可在 Phase 2/3 期间开始

---

## 十二、工作量估算

| 阶段 | 描述 | 预估天数 | 复杂度 |
|------|------|----------|--------|
| 0 | 项目脚手架 & Harness Engineering | 1 | 低-中 |
| 1 | 核心数据模型与数据库 | 1 | 低 |
| 1b | AI Agent 框架 | 0.5 | 低-中 |
| 2 | 规则引擎核心 | 2 | 中-高 |
| 3 | 文档解析与 LLM 集成 | 2 | 高 |
| 4 | 风险评估 API 与报告 | 1.5 | 中 |
| 5 | 前端 Web UI | 2 | 中 |
| 6 | 集成、打磨与文档 | 1 | 低-中 |
| **总计** | | **11 天** | |

**单人开发约 2 周。**

---

## 十三、风险与缓解

| # | 风险 | 严重性 | 缓解措施 |
|---|------|--------|----------|
| R1 | LLM 输出不一致 — JSON 格式错误 | CRITICAL | 强提示词 + JSON Schema + Pydantic 校验 + 2次重试 + Redis 缓存 + 3次失败标记人工审核 |
| R2 | LLM 幻觉风险因素 — 虚构数据 | HIGH | extraction_confidence + 交叉验证 + 提示词"只提取明确陈述的事实" |
| R3 | 规则覆盖缺口 | MEDIUM | YAML 易扩展 + 规则命中日志 + "未覆盖字段"报告 |
| R4 | 中文 PDF 解析乱码 | MEDIUM | pdfplumber (CJK 支持好) + fallback LLM Vision OCR |
| R5 | LLM API 15-30秒延迟 | LOW | 后台异步 + UI 轮询 + Redis 缓存 |
| R6 | API Key 泄露 | LOW | .gitignore + .env.example + 生产 Secrets Manager |

---

## 十四、MVP 验收标准

- [ ] 用户可通过 Web UI 上传 `.docx` 或 `.pdf` `.文本输入`行程文件
- [ ] 系统解析文档并通过 LLM 提取结构化行程数据
- [ ] 规则引擎正确识别否决规则并返回「不可售」
- [ ] 规则引擎正确评分 5 个风险维度
- [ ] 风险叠加检测组合风险
- [ ] 完整报告：风险等级、维度分解、触发规则、否决警报、最坏情况、改进建议
- [ ] 报告支持 JSON (API) 和 HTML (人类阅读)
- [ ] Docker Compose 单命令启动
- [ ] 所有单元测试通过
- [ ] 3 个测试夹具产出正确结果
- [ ] 新增规则只需编辑 `rules.yaml`

---

## 十五、MVP 明确不做

| 不做 | 原因 | 何时做 |
|------|------|--------|
| 微服务拆分 | MVP 单体足够 | 日活 > 500 旅行社 |
| 行中动态评估 | 需外部数据源 | V2 |
| ML 模型训练 | 规则引擎+LLM 覆盖 MVP | 积累 500+ 样本后 |
| 向量语义搜索 | 行程量少 | 行程库 > 1000 条 |
| 保险/政府对接 | 外部集成复杂度高 | 有付费客户后 |
| 移动端/小程序 | Web 响应式优先 | Web 验证后 |
| Kafka/Flink/Spark | 无实时流需求 | 行中监控阶段 |
| 多租户+细粒度 RBAC | 初期用户少 | V2 |
| 管理端 UI | YAML 配置足够 | V2 |

---

## 十六、文件清单（约 65 个文件）

```
G:\银发AI项目\silver-travel-risk\
├── docker-compose.yml                    [Phase 0]
├── .env.example                          [Phase 0]
├── .gitignore                            [Phase 0]
├── README.md                             [Phase 6]
├── nginx.conf                            [Phase 6]
├── backend/
│   ├── Dockerfile                        [Phase 0]
│   ├── requirements.txt                  [Phase 0]
│   ├── alembic.ini                       [Phase 1]
│   ├── migrations/
│   │   ├── env.py                        [Phase 1]
│   │   └── versions/
│   │       └── 001_init.py               [Phase 1]
│   ├── app/
│   │   ├── main.py                       [Phase 0]
│   │   ├── config.py                     [Phase 0]
│   │   ├── api/
│   │   │   ├── upload.py                 [Phase 3]
│   │   │   ├── assess.py                 [Phase 4]
│   │   │   └── report.py                 [Phase 4]
│   │   ├── agent/
│   │   │   ├── __init__.py               [Phase 1b]
│   │   │   ├── base.py                   [Phase 1b]
│   │   │   ├── registry.py               [Phase 1b]
│   │   │   ├── runner.py                 [Phase 1b]
│   │   │   └── safety.py                 [Phase 1b]
│   │   ├── models/
│   │   │   ├── itinerary.py              [Phase 1]
│   │   │   └── report.py                 [Phase 1]
│   │   ├── schemas/
│   │   │   ├── itinerary.py              [Phase 1]
│   │   │   └── report.py                 [Phase 1]
│   │   ├── services/
│   │   │   ├── document_parser.py        [Phase 3]
│   │   │   ├── llm_extractor.py          [Phase 3]
│   │   │   └── report_generator.py       [Phase 4]
│   │   ├── engine/
│   │   │   ├── rule_loader.py            [Phase 2]
│   │   │   ├── kill_rules.py             [Phase 2]
│   │   │   ├── dimension_scorer.py       [Phase 2]
│   │   │   ├── stacking_engine.py        [Phase 2]
│   │   │   └── assessor.py               [Phase 2]
│   │   └── db/
│   │       ├── database.py               [Phase 0]
│   │       └── crud.py                   [Phase 1]
│   ├── data/
│   │   ├── rules.yaml                    [Phase 2]
│   │   ├── agent_config.yaml             [Phase 1b]
│   │   └── llm_prompts.py                [Phase 3]
│   ├── specs/
│   │   ├── openapi.yaml                  [Phase 0]
│   │   ├── rules_schema.yaml             [Phase 0]
│   │   ├── llm_output_schema.json        [Phase 0]
│   │   └── acceptance_criteria.yaml      [Phase 0]
│   └── tests/
│       ├── conftest.py                   [Phase 2]
│       ├── fixtures/
│       │   ├── sample_itinerary.json     [Phase 2]
│       │   ├── sample_itinerary.docx     [Phase 3]
│       │   └── sample_itinerary.pdf      [Phase 3]
│       ├── test_kill_rules.py            [Phase 2]
│       ├── test_dimension_scorer.py      [Phase 2]
│       ├── test_stacking_engine.py       [Phase 2]
│       ├── test_assessor.py              [Phase 2]
│       ├── test_document_parser.py       [Phase 3]
│       ├── test_llm_extractor.py         [Phase 3]
│       ├── test_agent_runner.py           [Phase 1b]
│       ├── test_agent_safety.py           [Phase 1b]
│       ├── test_api_upload.py            [Phase 4]
│       ├── test_api_assess.py            [Phase 4]
│       ├── test_api_report.py            [Phase 4]
│       └── test_e2e_pipeline.py          [Phase 6]
├── frontend/
│   ├── Dockerfile                        [Phase 0]
│   ├── package.json                      [Phase 0]
│   ├── tsconfig.json                     [Phase 0]
│   ├── next.config.js                    [Phase 0]
│   ├── tailwind.config.js                [Phase 0]
│   └── src/
│       ├── app/
│       │   ├── layout.tsx                [Phase 5]
│       │   ├── page.tsx                  [Phase 5]
│       │   └── report/[id]/page.tsx      [Phase 5]
│       ├── components/
│       │   ├── FileUpload.tsx            [Phase 5]
│       │   ├── ProcessingStatus.tsx      [Phase 5]
│       │   ├── ReportView.tsx            [Phase 5]
│       │   ├── RiskBadge.tsx             [Phase 5]
│       │   ├── DimensionChart.tsx        [Phase 5]
│       │   ├── KillRuleAlert.tsx         [Phase 5]
│       │   └── StackingRiskCard.tsx      [Phase 5]
│       └── lib/
│           ├── api.ts                    [Phase 5]
│           └── types.ts                  [Phase 5]
└── docs/                                 [现有]
    ├── YFgn.md
    ├── XTJG.md
    ├── AIAGENT.md
    └── CCE.md
```
