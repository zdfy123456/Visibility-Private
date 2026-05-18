# 银发行程风险裁判系统 — V2 技术路线图

> **基于**: MVP 综合审查 (mvp-review.md, 2026-05-14)
> **当前状态**: 技术债评分 7.5/10, 0 CRITICAL/0 HIGH 遗留, 9 MEDIUM
> **代码规模**: 后端 34 源文件 + 13 测试 (1088L), 前端 27 源文件 (0 测试)
> **核心能力**: 单 Agent 顺序流水线, 26 条风险规则, 5 维评分, LLM 增强分析

---

## 1. 下一阶段开发优先级 (P0 → P3)

| 优先级 | 名称 | 目标 | 预估工期 |
|--------|------|------|----------|
| **P0** | 质量基座 | 前端测试 + CI/CD + ErrorCode 接入 + 集成测试覆盖 | 3-4 天 |
| **P1** | 智能增强 | RAG 规则知识库 + LLM 语义一致性校验 + LangGraph 接入 | 5-6 天 |
| **P2** | 协作与扩展 | 多 Agent 协同 (ReAct) + MCP 外部数据接入 + 事件驱动 | 6-8 天 |
| **P3** | 可观测性 | 缓存策略 + 监控仪表盘 + 用户反馈闭环 | 3-4 天 |

**优先级原则**:
- **P0 不可跳过**: 没有前端测试和 CI/CD，生产部署是赌博
- **P1 是核心差异化**: RAG 规则知识库让风险裁判从"硬编码"升级为"可解释 + 可溯源"
- **P2 需要 P1 完成**: 多 Agent 协作依赖 LangGraph 工作流和 RAG 基础设施
- **P3 补齐最后 1 公里**: 缓存和监控是生产环境必备

---

## 2. 核心模块开发顺序

```
       P0 (3-4d)              P1 (5-6d)               P2 (6-8d)              P3 (3-4d)
  ┌─────────────────┐  ┌──────────────────┐  ┌───────────────────┐  ┌──────────────────┐
  │ 1. API ErrorCode │  │ 6. RAG 规则知识库│  │10. LangGraph 接入 │  │14. 多层缓存策略   │
  │    enum 接入     │→│    + pgvector 存储│→│    + 条件边 + 轨迹│→│    (Redis+L2+L3)  │
  │ 2. 前端 Vitest   │  │ 7. LLM 语义校验 │  │11. ReAct Agent    │  │15. OpenTelemetry  │
  │    + 组件测试    │  │    (字段一致性)  │  │    (自主循环)     │  │    + Grafana      │
  │ 3. CI/CD 流水线  │  │ 8. Meta 泛型化  │  │12. MCP 外部数据   │  │16. 用户反馈闭环   │
  │    (GitHub Actions)│  │ 9. 去重验证逻辑│  │    (天气/海拔/医院)│  │17. 性能压测       │
  │ 4. 集成测试补全  │  │                  │  │13. 事件总线       │  │    + 优化         │
  │ 5. 前端 E2E      │  │                  │  │    (评估完成/告警)│  │                   │
  └─────────────────┘  └──────────────────┘  └───────────────────┘  └──────────────────┘
```

**依赖关系**:
- P1 的 RAG 知识库需要 P0 的 CI/CD 保证数据库迁移安全
- P2 的 LangGraph 接入需要 P1 的 RAG 基础设施支持 tool-augmented 检索
- P2 的 MCP 需要 P0 的超时保护和重试逻辑 (已实现)
- P3 的缓存策略可以在 P1 期间并行设计，P3 阶段实现

---

## 3. 哪些模块需要重构

### 3.1 高优先级重构 (必须在 P1 之前)

| 模块 | 问题 | 重构方案 | 影响范围 |
|------|------|----------|----------|
| **api/assess.py: `_run_pipeline()`** | 80 行内联编排代码绕过 `TravelAgent` 和 `LangGraph` | 切换到 `TravelAgent.run()` 作为唯一编排入口；`_run_pipeline` 改为薄适配层 | 低风险 — TravelAgent 已存在且功能完整 |
| **api/upload.py + assess.py** | 文件验证逻辑三处重复: `validate_file()` vs API 层内联检查 | 删除 API 层内联验证, 统一调用 `safety.validate_file()` | 低风险 — 仅删除冗余代码 |
| **services/report_generator.py** | `_build_summary_text()` 使用大量 f-string 拼接 HTML , 耦合度高 | 抽出 `ReportTemplate` 类, 使用 Jinja2 模板; HTML 结构从 Python 代码中分离 | 中风险 — 报告生成的回归测试需要先补齐 |

### 3.2 中优先级重构 (P1-P2 期间)

| 模块 | 问题 | 重构方案 |
|------|------|----------|
| **schemas/common.py** | `APIResponse.meta: dict \| None` 无泛型约束 | 引入 `GenericAPIResponse[T, M]` 或在 FastAPI 端点使用 `response_model` + 更具体的 Schema |
| **db/crud.py** | 缺乏分页/排序/筛选抽象 | 提取 `PaginatedQuery` 工具函数, 支持 `skip/take/order_by/filter` |
| **engine/assessor.py** | `assess()` 为同步方法, 6 个阶段内联在一个方法里 | 拆分为 `PhaseRunner` 管道模式: `Phase0 → Phase1 → ... → Phase5`, 每阶段独立可测试 |

### 3.3 低优先级重构 (P3)

| 模块 | 问题 | 重构方案 |
|------|------|----------|
| **frontend/src/lib/types.ts** | 后端 Schema 变更时前端类型需手动同步 | 引入 OpenAPI Generator 自动生成 TypeScript 类型 |
| **services/llm_extractor.py** | `_call_llm()` 紧耦合 OpenAI SDK | 抽象 `LLMProvider` 接口, 支持 DashScope / OpenAI / 本地模型热切换 |

---

## 4. 哪些 Agent 需要强化

### 4.1 当前 Agent 架构 (MVP)

```
TravelAgent.run()
  ├── Step 0: validate_file()     [安全门禁]
  ├── Step 1: DocumentParserTool  [文档→文本]
  ├── Step 2: LLMExtractorTool   [文本→结构化]
  ├── Step 3: RiskAssessor         [规则引擎评分]
  └── Step 4: ReportGeneratorTool [生成报告]
```

**问题**: 纯线性流水线, 无分支、无重试决策、无工具选择。

### 4.2 V2 Agent 强化清单

| Agent | 当前能力 | 强化目标 | 技术方案 |
|-------|----------|----------|----------|
| **TravelAgent** | 单 Pipeline 顺序执行 | **ReAct 自主循环**: LLM 决定是否重试/跳步/降级 | LangGraph `StateGraph` + tool-calling node + condition edge |
| **LLMExtractorTool** | 直接调用 Qwen | **多模型路由**: 根据文档复杂度选择 Qwen-Turbo vs Qwen-Max; 根据置信度决定是否重试 | 模型路由策略 + 成本优化器 |
| **RiskAssessor** | 纯规则引擎 | **规则 + RAG 混合裁判**: 补充生成式解释, 从知识库检索相似案例增强说服力 | RAG retrieval + prompt augmentation |
| **ReportGeneratorTool** | HTML 模板 f-string | **多格式输出**: PDF (WeasyPrint 已有) + Markdown + 结构化 JSON 摘要 | 格式适配器模式 |
| **新增: SafetyGuardAgent** | 分散在 safety.py + API 层 | **独立安全 Agent**: 文件扫描 + PII 检测 + 内容审核 + 合规校验 | 独立 Agent, 流水线前/后双向调用 |
| **新增: FeedbackAgent** | 无 | **闭环学习 Agent**: 收集人工复核标注, 更新规则权重, 反馈至 RAG 知识库 | P3 阶段实现 |

### 4.3 Agent 间通信协议

```
# V2 通信模式：事件总线 + 结构化消息
┌──────────────┐   评估请求    ┌──────────────┐
│ SafetyGuard  │◄─────────────│  TravelAgent │ (Orchestrator)
│   Agent      │  合规结果     │              │
└──────────────┘              └──────┬───────┘
                                     │
          ┌──────────────────────────┼──────────────────────────┐
          │                          │                          │
    ┌─────▼──────┐          ┌───────▼───────┐          ┌───────▼──────┐
    │ LLMExtract │          │  RiskAssess   │          │   Report     │
    │   Agent    │          │    Agent      │          │  Generator   │
    └────────────┘          └───────────────┘          └──────────────┘
```

---

## 5. 哪些 Prompt 需要优化

### 5.1 当前 Prompt 质量评估

| Prompt 文件 | 状态 | 行数 | 问题 |
|------------|------|------|------|
| `llm_extractor/system.md` | ✅ 可用 | ~30 | 安全要求不够细粒度 |
| `llm_extractor/extraction.md` | ✅ 可用 | ~40 | 缺少"如何处理文档中的矛盾信息"规则 |
| `llm_extractor/few_shot.json` | ⚠️ 单一 | ~15 | 仅 1 条示例, 应增加到 3-5 条覆盖典型场景 |
| `safety/pii_stripping.md` | ✅ 可用 | ~20 | 缺少正则模式示例 |
| `safety/input_guarding.md` | ✅ 可用 | ~15 | 对抗防御部分过于概念化 |
| `report_generator/risk_summary.md` | ⚠️ 需改 | ~25 | 未利用 rules.yaml 中的 `fix_suggestions` |
| `report_generator/fix_suggestions.md` | ⚠️ 需改 | ~20 | 变量注入不完整 |
| `risk_analysis/enhanced_analysis.md` | ⚠️ 需改 | ~30 | 缺少最坏情况预警的结构化示例 |

### 5.2 Prompt 优化计划

| 优化项 | 优先级 | 具体改动 | 预期效果 |
|--------|--------|----------|----------|
| **Few-shot 示例扩展** | P0 | 增加 5 条典型行程提取示例 (高原团、城市观光、温泉养生、邮轮、徒步) | LLM 提取准确率提升 10-15% |
| **语义校验 Prompt 新增** | P1 | 新建 `llm_extractor/semantic_check.md`: 检测 `total_days` 与 `daily_schedules` 长度、海拔与高原反应、步行距离与体力评分一致性 | 减少 LLM 幻觉导致的错误评估 |
| **Report 建议模板改革** | P1 | `fix_suggestions.md` 改为使用更具体的模板: `"你的 {dimension_name} 评分是 {score}, 因为 {rule_reason}. 建议: {suggestion}."` | 建议可操作性提升 |
| **增强分析结构化** | P1 | `enhanced_analysis.md` 强制输出 JSON, 含 `unsellable_segments`、`risk_timeline`、`mitigation_plan` 三个结构化块 | 人工复核可用性提升 |
| **对抗防御升级** | P2 | `input_guarding.md` 添加具体用例: 如何处理 `</itinerary_document>` 逃逸、间接注入、多语言攻击 | 安全防线从"概念性"升级为"可检测" |

### 5.3 Prompt 版本管理

```
prompts/
├── v1/                          # MVP 版本 (只读, 保留回滚能力)
│   └── ... (当前全部文件)
└── v2/                          # V2 开发版本
    ├── llm_extractor/
    │   ├── system.md            # 增强版系统角色
    │   ├── extraction.md        # 增加矛盾处理规则
    │   ├── semantic_check.md    # 新增: 语义一致性校验
    │   └── few_shot.json        # 5 条示例
    └── ...
```

**回滚机制**: `agent_config.yaml` 中配置 `prompt_version: "v2"`, 运行时加载对应目录。生产异常时切换为 `"v1"`。

---

## 6. 哪些地方适合引入 RAG

### 6.1 RAG 应用场景优先级

| 场景 | 数据源 | RAG 价值 | 技术方案 |
|------|--------|----------|----------|
| **规则知识库检索** ⭐⭐⭐ | rules.yaml + 银发旅游法规 PDF + 行业标准 | 最高: 补充规则引擎无法覆盖的非结构化知识, 生成"法律依据 + 行业标准 + 类似案例"三段式说明 | pgvector + `rules` chunk (每 500 字一个段落) → Hybrid Search (关键词 + 向量) |
| **历史评估案例检索** ⭐⭐⭐ | 已完成的 RiskReport + 人工复核标注 | 高: "你的行程与 XX 旅行社 2024 年玉龙雪山团类似, 该团因高原反应产生 3 起理赔" | pgvector + `reports` chunk → 相似度排序 → Top-3 最相似案例 |
| **改进建议增强** ⭐⭐ | rules.yaml fix_suggestions + 外部医学指南 | 中: 将 `fix_suggestions` 从"枚举选择"升级为"语义匹配", 如"关节炎"自动检索对应保护措施 | RAG augmented fix_suggestions |
| **旅游目的地知识** ⭐ | 景区海拔/天气/医疗资源数据库 | 中: 自动补充 LLM 提取中缺失的目的地元数据 | 配合 MCP 实时获取外部数据 (见 §7) |

### 6.2 RAG 架构设计

```
                    ┌──────────────────┐
用户上传行程文档 ──►│  LLM Extractor   │──► 结构化数据
                    └────────┬─────────┘
                             │
              ┌──────────────▼──────────────┐
              │     Risk Assessor           │
              │  ┌───────────────────────┐  │
              │  │  Rule Engine (确定性)  │  │  规则触发 + 分数
              │  └───────────┬───────────┘  │
              │              │               │
              │  ┌───────────▼───────────┐  │
              │  │  RAG Module (增强)    │  │
              │  │  ┌─────────────────┐  │  │
              │  │  │ pgvector search  │──┼──┼── 相似案例
              │  │  │ rules chunks    │──┼──┼── 法规条款
              │  │  │ reports chunks  │──┼──┼── 历史评估
              │  │  └─────────────────┘  │  │
              │  └───────────────────────┘  │
              └─────────────────────────────┘
                             │
                    ┌────────▼─────────┐
                    │ Report Generator │──► 报告 (含 RAG 增强解释)
                    └──────────────────┘
```

### 6.3 RAG 实现阶段

- **P1-Phase 1**: pgvector 建表 + rules.yaml chunks 向量化 + 基础检索 (关键词 + 向量)
- **P2-Phase 2**: reports 历史评估入库 + Top-K 相似案例检索
- **P3-Phase 3**: 检索质量评估 (Recall@5, MRR) + 用户反馈驱动权重调整

---

## 7. 哪些地方适合引入 MCP

### 7.1 MCP 工具定义

MCP (Model Context Protocol) 为 LLM 提供标准化的外部工具调用接口。以下场景适合封装为 MCP Tools:

| MCP Tool | 提供方 | 调用时机 | 输入 | 输出 |
|----------|--------|----------|------|------|
| **get_altitude** | 高德/百度地图 API | LLM 提取行程中的地点时 | 地点名称/坐标 | 海拔高度 (m) |
| **get_weather_history** | 和风/彩云天气 API | 评估季节性风险时 | 地点 + 日期范围 | 历史气温/降雨/极端天气概率 |
| **find_nearest_hospital** | 高德 POI 搜索 API | 医疗维度评分时 | 坐标 + 半径(km) | 医院列表 + 距离 + 等级 + 急诊能力 |
| **get_travel_insurance** | 保险公司 API | 责任维度评分时 | 行程天数 + 年龄 + 目的地 | 适配的保险产品列表 |
| **get_senior_friendly_hotel** | OTA API (携程/美团) | 尊严维度评分时 | 地点 + 日期 | 适老化设施评分 |
| **get_real_time_alert** | 国家旅游局/气象局 | 评估时 | 行程目的地列表 | 当前预警 (地震/台风/疫情) |

### 7.2 MCP 集成架构

```
┌────────────────────────────────────────────┐
│              TravelAgent (编排器)            │
│                                            │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐ │
│  │ LLM Tool │  │MCP Client│  │ HTTP API │ │
│  │ (extract)│  │ (connect)│  │ (fallback)│ │
│  └──────────┘  └────┬─────┘  └──────────┘ │
│                     │                      │
└─────────────────────┼──────────────────────┘
                      │ MCP Protocol (JSON-RPC over stdio/SSE)
        ┌─────────────┼─────────────┐
        │             │             │
  ┌─────▼─────┐ ┌────▼────┐ ┌─────▼──────┐
  │ 地图 MCP   │ │天气 MCP │ │ 医疗 MCP   │
  │ (高德/百度) │ │(和风/彩云)│ │ (POI搜索)  │
  └───────────┘ └─────────┘ └────────────┘
```

### 7.3 MCP 实施优先级

| 阶段 | MCP Tools | 理由 |
|------|-----------|------|
| P2-Phase 1 | find_nearest_hospital, get_altitude | 直接提升医疗维度 + Kill Rule 评分准确性 |
| P2-Phase 2 | get_weather_history | 增加季节性风险评估维度 |
| P3 | get_travel_insurance, get_senior_friendly_hotel | 扩展责任维度和尊严维度的可操作性建议 |

---

## 8. 哪些地方需要缓存

### 8.1 当前缓存状态

| 缓存层 | 当前实现 | 问题 |
|--------|----------|------|
| RuleLoader mtime 缓存 | ✅ 内存级别, 基于 mtime | 多 Worker 部署时各自独立文件缓存 |
| LLM 提取结果缓存 | ✅ Redis (LLMExtractor `_cache_get/_cache_set`) | 缓存键仅基于文本 hash, 未考虑 health_tags 差异 |
| DB 连接池 | ✅ SQLAlchemy async pool | 配置为默认值, 未按负载调优 |
| 报告结果缓存 | ❌ 无 | 相同行程重复生成报告, 浪费 LLM token |

### 8.2 V2 缓存架构 (L1 → L2 → L3)

```
请求
  │
  ▼
┌─────────────────┐
│  L1: 进程内存    │  RuleLoader, Feature Flag, 频繁访问的常量
│  TTL: 无 (mtime) │
└────────┬────────┘  未命中
         │
         ▼
┌─────────────────┐
│  L2: Redis       │  LLM 提取结果 (TTL 1h), 报告 HTML (TTL 24h),
│  TTL: 1h - 24h  │  评估结果 JSON (TTL 1h), 速率限制计数
└────────┬────────┘  未命中
         │
         ▼
┌─────────────────┐
│  L3: PostgreSQL  │  RAG 向量索引, 历史评估, 用户偏好, 规则审计日志
│  持久化存储       │
└─────────────────┘
```

### 8.3 具体缓存改造

| 缓存项 | 当前 | V2 方案 | 预计收益 |
|--------|------|---------|----------|
| **LLM 提取结果** | Redis, hash-based key | Redis + `health_tags` 作为 key 的一部分 | 命中率提升 40% (用户重复上传同类文档) |
| **风险评估结果** | 无缓存 | Redis, key: `assess:{itinerary_id}:{rule_version_hash}` | 报告重载响应从 3s 降至 50ms |
| **RAG 向量检索** | 无 | pgvector HNSW 索引 + 内存 LRU | 检索延迟从 200ms 降至 10ms |
| **MCP 外部 API 响应** | 无 | Redis, TTL=5min (地图/天气), TTL=1h (医院清单) | 减少 API 调用量 60% |
| **Report HTML** | 无缓存 | Redis, TTL=24h; stale-while-revalidate | 重复查看报告瞬时响应 |
| **Rate Limit 计数** | Redis (已实现) | 增加滑动窗口 + 令牌桶双模式 | 吞吐量从 10 req/s 提升至 50 req/s |

---

## 9. 哪些地方需要事件驱动

### 9.1 当前问题: 同步流水线, 无事件通知

整个评估流程是 HTTP 同步请求→响应模式。前端轮询或等待返回。没有异步通知机制。

### 9.2 事件驱动架构设计

```
                    ┌─────────────────────┐
                    │    Event Bus        │
                    │   (Redis Streams /  │
                    │    RabbitMQ)        │
                    └──┬──┬──┬──┬──┬──┬──┘
                       │  │  │  │  │  │
        ┌──────────────┘  │  │  │  │  └──────────────┐
        │    ┌────────────┘  │  │  └────────────┐    │
        │    │    ┌──────────┘  └──────┐        │    │
        │    │    │    ┌──────────────┐│        │    │
  ┌─────▼──┐ │ ┌──▼────▼──┐ ┌───────▼▼──┐ ┌───▼────▼──┐
  │ 评估   │ │ │ 报告     │ │ 异步通知  │ │ 数据审计  │
  │ 完成   │ │ │ 生成中   │ │ (WebSocket│ │ 日志写入  │
  │ → 写入 │ │ │ → 队列   │ │  / 推送)  │ │ → OLAP   │
  └────────┘ │ └──────────┘ └───────────┘ └──────────┘
```

### 9.3 事件定义

| 事件 | 触发时机 | 消费者 | 通道 |
|------|----------|--------|------|
| `assessment.completed` | 风险评估完成 (含成功/失败) | WebSocket 推送 → 前端更新; 数据审计服务 | Redis Streams |
| `assessment.kill_rule.triggered` | Kill Rule 触发 | 运维告警通道 (钉钉/飞书/企业微信) | Webhook |
| `report.ready` | 报告生成完成 | WebSocket 推送 + Email (可选) | Redis Streams |
| `feedback.collected` | 人工复核提交反馈 | RAG 知识库更新; 规则权重调整 | Redis Streams |
| `file.uploaded` | 新文件上传成功 | 病毒扫描 (未来); 文件审计日志 | Redis Streams |
| `rate_limit.exceeded` | 速率限制触发 | 安全告警 | Webhook |

### 9.4 前端事件接收

```
前端组件 ← WebSocket (SSE 降级) ← FastAPI /ws 端点
  ├── ProcessingStatus 组件: 实时显示 Step 1/2/3/4 进度
  ├── AgentTraceView 组件: 实时展示 Agent 决策轨迹
  └── KillRuleAlert 组件: 即时推送否决通知
```

### 9.5 实施阶段

- **P2-Phase 1**: Redis Streams 作为事件总线 + WebSocket 实时进度推送
- **P2-Phase 2**: 异步报告生成 (Celery / ARQ Worker) + `report.ready` 事件
- **P3**: Webhook 告警通道 + 数据审计 OLAP 写入

---

## 10. 哪些地方需要多 Agent 协同

### 10.1 当前: 单 Agent 串行 → V2 目标: Multi-Agent 协作

| 维度 | MVP (当前) | V2 目标 |
|------|-----------|---------|
| 编排方式 | `AgentRunner.run()` 顺序执行 | `LangGraph StateGraph` + 条件边 + ReAct 循环 |
| Agent 数量 | 1 个 TravelAgent | 4-5 个专业 Agent 协同 |
| 决策能力 | 纯线性 — 执行完 Step 2 才能到 Step 3 | 动态决策 — LLM 判断是否需要重试 Step 2, 是否触发 early-exit |
| 工具调用 | 固定工具链 | LLM 自主选择工具 (tool-calling) |
| 错误恢复 | 简单重试 (指数退避) | 降级路径 (纯规则引擎 fallback) + 断路器 |

### 10.2 Multi-Agent 拓扑

```
                     ┌─────────────────────┐
                     │   Orchestrator      │
                     │   (Supervisor Agent) │
                     └──┬──────┬──────┬────┘
                        │      │      │
           ┌────────────┘      │      └────────────┐
           │                   │                   │
    ┌──────▼──────┐   ┌───────▼───────┐   ┌───────▼──────┐
    │  Extractor  │   │   Assessor    │   │   Reporter   │
    │   Agent     │   │    Agent      │   │    Agent     │
    │             │   │               │   │              │
    │ • llm_call  │   │ • kill_rules  │   │ • summary    │
    │ • mcp:alt   │   │ • dim_scorer  │   │ • fix_suggest│
    │ • validate  │   │ • stack_risk  │   │ • html/pdf    │
    │ • retry     │   │ • rag_search  │   │              │
    └─────────────┘   └───────────────┘   └──────────────┘
           │                   │                   │
           └───────────────────┼───────────────────┘
                               │
                      ┌────────▼────────┐
                      │  Safety Guard   │
                      │  (双向调用)      │
                      │ • 前置: PII检测  │
                      │ • 后置: 合规校验  │
                      └─────────────────┘
```

### 10.3 Supervisor Agent 决策逻辑 (LangGraph 实现)

```python
# 伪代码: Supervisor 的 routing 逻辑
def supervisor_decision(state: AgentState) -> str:
    if state["step"] == "extract" and state["llm_confidence"] < 0.4:
        return "retry_extract"   # LLM 提取不理想, 重试
    if state["step"] == "extract" and state["llm_confidence"] < 0.6:
        return "extract_with_rag" # RAG 辅助提取
    if state["step"] == "assess" and state["kill_rules_triggered"]:
        return "skip_scoring"     # 一票否决 → 跳过评分, 直接生成报告
    if state["step"] == "assess" and state["dimension_score"] < threshold:
        return "enhance_with_rag" # RAG 增强分析
    return "continue"             # 正常流转
```

### 10.4 多 Agent 协同的具体收益

| 协同模式 | 场景 | 收益 |
|----------|------|------|
| **Extractor ↔ MCP Agent 协同** | LLM 提取到地点名 → MCP Agent 异步查询海拔/天气 → 补充到结构化数据 | LLM 幻觉导致的"错误海拔"问题减少 90% |
| **Assessor ↔ RAG Agent 协同** | 规则引擎评分 → RAG Agent 检索相似案例 → 补充到 fix_suggestions 的解释中 | 报告的可信度和可操作性提升 |
| **Reporter ↔ Safety Agent 协同** | 报告生成前 → Safety Agent 检查输出是否含 PII 或不安全内容 | 防止报告泄露敏感信息 |
| **Supervisor 动态路由** | 根据 LLM 置信度、Kill Rule 触发状态、用户请求复杂度动态调整流水线 | 复杂行程多分析, 简单行程快速通过, 整体效率提升 30% |

### 10.5 实施建议

**不建议一步到位做完全自主的 Multi-Agent。** 采用渐进式:

1. **P1**: 连接 LangGraph (基础设施已就绪), 将现有 `_run_pipeline` 迁移到 StateGraph, 获得可视化追踪 + 结构化日志
2. **P2-Phase 1**: 添加 Supervisor Agent + condition edges, 实现"置信度低→重试"和"Kill Rule→跳过评分"两条路由
3. **P2-Phase 2**: 引入 RAG Agent 作为 Assessor 的辅助
4. **P3**: MCP Agent 作为独立进程运行, 通过事件总线与主流水线通信

---

## 附录 A: 总体时间线

```
Week 1-2 (P0 质量基座):
  Day 1-2: API ErrorCode 接入 + 文件验证去重
  Day 2-3: 前端 Vitest + 组件测试
  Day 3-4: GitHub Actions CI/CD
  Day 4-5: 集成测试补全

Week 3-4 (P1 智能增强):
  Day 6-8: RAG 知识库 (pgvector 建表 + rules chunks 向量化)
  Day 8-9: LLM 语义校验 + 增强 Prompt 模板
  Day 9-10: Meta 泛型化 + 验证去重
  Day 11: LangGraph 接入 _run_pipeline

Week 5-7 (P2 协作与扩展):
  Day 12-14: Supervisor Agent + condition edges
  Day 15-16: MCP Tools (海拔 + 医院查询)
  Day 17-18: 事件总线 (Redis Streams + WebSocket)
  Day 19-20: ReAct 自主循环

Week 8-9 (P3 可观测性):
  Day 21-22: 多层缓存 (L1+L2+L3)
  Day 23-24: OpenTelemetry + Grafana
  Day 25-26: 用户反馈闭环
  Day 27-28: 性能压测 + 优化

总计: 9 周 (约 2 个月单人)
```

## 附录 B: 风险与依赖

| 风险 | 影响 | 缓解措施 |
|------|------|----------|
| RAG 向量检索延迟过大 | P1 阶段进度延迟 | pgvector HNSW 索引 + LRU 缓存, 可降级为纯关键词检索 |
| MCP 外部 API 不稳定 | P2 阶段数据缺失 | 每个 MCP Tool 必须有降级路径 (使用规则引擎默认值) |
| LangGraph 迁移导致回归 | P1 末期故障 | 灰度接入: `agent_config.yaml` 配置 `orchestrator: langgraph | agentrunner`, 可回滚 |
| 多 Agent 协同复杂度失控 | P2 阶段进度延迟 | 渐进式引入, 每个阶段只新增 1 个 Agent, 验证通过后再加下一个 |

---

*V2 技术路线图 — 2026-05-14*
*作者: Claude Code 基于 MVP 审查自动生成*
