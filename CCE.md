银发项目开发全流程（Claude Code + ECC 最佳实践）
以 Spec Driven + AI Agent 为核心，结合 Claude Code 全生态工具链，打造可持续、可迭代的高质量系统。
阶段总览（14 步开发流程）
表格
阶段	目标	关键产出	Claude Code & 工具实践	最佳实践提示
1️⃣ 需求梳理 & 战略对齐	明确业务目标与价值
梳理用户画像与核心场景
识别约束与风险	需求文档（PRD Lite）
用户故事地图
目标与 KPI	使用 superpower 与 Claude 深度对话
/think 深度思考
/questions 发现盲点
/analyze 分析机会与风险
保存到 claude-mem（长期记忆）	先发散后收敛，确保价值闭环；
用 ECC 的 /planner 拆解复杂问题
2️⃣ 架构设计（推导）	推导系统框架
规划技术设计
非功能需求设计	系统架构图
数据架构图
接口与集成方案	与 Claude 协作生成 Mermaid 图
使用 superpower / diagram 生成图表
存入 mem 并版本化（docs/architecture）	考虑可扩展性、可观测性、
安全与合规（交叉银发场景）
3️⃣ Prompt Engineering 提示工程	设计 Agent 行为与提示
定义工具使用策略
建立评估标准	Prompt 规范
工具清单与使用策略
Prompt 测试用例集	使用 superpower / generate 生成 Prompt
/improve 迭代优化
建立 A/B 测试集（evals/）	提示要可测试、可版本化、
可复用，关注鲁棒性与安全边界
4️⃣ Spec Driven Design 规约驱动设计	以规约为中心定义系统
明确接口、数据、行为契约
降低歧义与返工	领域模型（DDD 可视图）
接口契约（OpenAPI/GraphQL）
业务规则纲要（DSL/YAML）
验收标准（AC）	/spec-workflow (ECC)
/specwrite 撰写规约
/specreview 评审规约
/spectask 生成任务
规约存放：specs/	先定规约再写代码；
规约即文档、测试与沟通的单一真相
5️⃣ 项目脚手架 Harness Engineering	搭建可扩展工程骨架
配置开发与工程化环境
建立质量门禁	项目脚手架（前后端）
目录规范
基础配置（CI/CD、Lint、Test、Commit 等规范）	Claude Code 自动生成脚手架
结合 gstack 探索关键依赖框架
配置：ESLint/Prettier/Commitlint/Husky
Vitest/Jest/Cypress 等	约定优于配置；
从第一天就建立质量与自动化
6️⃣ AI Agent 设计	设计 Agent 角色与协作模式
定义工具、记忆与知识体系
规则引擎与策略落地	Agent 定义（角色 / 目标 / 约束）
工具注册与执行规范
规则库（可配置化）
知识库 / 向量库设计	Claude Code 生成 Agent 模板代码
使用 YAML/DSL 定义规则
集成向量库（如 pgvector/Weaviate）	小步快验证 Agent 能力；
规则可配置、可观测、可回退
7️⃣ 创建项目 .claude.md	建立项目级 AI 协作记忆
规范开发约定与决策记录
提升 AI 协作一致性	.claude.md（项目指南）
决策记录（ADR）
开发约定（编码 / 提交 / 分支等）	在项目根创建 .claude.md
将关键信息、约定、架构摘要写入
与 claude-mem 联动（长期记忆）	保持 .claude.md 简洁、可撷取、持续更新
8️⃣ 原型开发	快速验证核心链路
验证技术可行性与用户体验
尽早暴露风险	可演示原型（MVP）
关键链路跑通结果
技术选型确认	前后端并行：Claude Code 多模块协作
使用 Mock 服务（MSW/Mockoon）
快速集成 Agent 与规则引擎	时间盒（1-2 周）；
聚焦核心价值链路
9️⃣ 核心模块开发	按优先级实现核心模块
遵循规约与质量标准
单元可测、可维护	核心模块代码
单元测试覆盖
模块文档	Claude Code 生成代码与重构
gstack 理解跨模块关系
以测试为中心（TDD/UT）	小 PR、频繁提交；
遵循 SOLID 与清晰边界
🔟 集成与联调	模块集成与接口联调
数据链路与业务流程验证
观测与日志接入	集成环境可用
联调报告
监控与日志方案	使用 Docker Compose/K8s
接入 OpenTelemetry + Prometheus
链路追踪与日志聚合	环境与配置即代码；
可观测性从集成阶段就开始
1️⃣1️⃣ 测试与优化	保障质量与稳定性
性能与安全优化
用户体验优化	测试报告（自动化 + 手工）
性能报告
安全审计报告	自动化测试：Unit/Integration/E2E
性能测试：k6/Artillery
安全扫描：Snyk/Trivy/OWASP	质量门禁（CI/CD 必过）；
关注真实场景压测（银发用户场景）
1️⃣2️⃣ 代码审查	代码质量与规范检查
风险发现与改进建议
Bug 修复与代码完善	审查报告
问题清单与修复 PR
代码质量提升	使用 codex cli / codex:review
结合 ESLint/TS 规则审查工具
修复并重构（直至通过）	审查是质量提升的闭环；
问题分类：必须修复 / 建议优化 / 可接受
1️⃣3️⃣ 部署上线	安全稳定上线
灰度发布与回退准备
首次用户验证	上线版本
部署文档
灰度与回退预案	CI/CD 自动化流水线（GitHub Actions/GitLab CI）
容器化部署
特性开关（Feature Flag）	灰度发布；监控 SLO/SLI；
准备一键回滚
1️⃣4️⃣ 迭代与运维	持续迭代与优化
监控告警与运维保障
反馈闭环与价值持续	迭代计划与版本发布
运营看板与指标
复盘与改进记录	监控告警（Prometheus + Alertmanager）
日志分析（ELK/Loki）
复盘驱动迭代（数据化决策）	以用户价值与数据为导向；
建立长期健康度的工程体系
关键成功要素（Golden Rules）
🏮 规则为先：先定规约，后写代码，驱动的规约，质量为锚
🚀 小步快跑：MVP 验证 → 快速迭代 → 持续交付
🤝 AI 协作放大：善用 Claude Code + ECC 生态，提升开发效率
🧱 质量内建：测试、审查、监控从一开始就内建到流程中
📊 数据驱动：用数据验证价值，用数据指导迭代
推荐工具栈（可按需调整）
表格
领域	推荐工具
前端	Next.js / React / TailwindCSS
后端	Next.js / FastAPI / Python
数据库	PostgreSQL + pgvector
AI 工具	Claude / OpenAI / 向量库
DevOps	Docker + K8s + GitHub Actions
监控	Prometheus + Grafana + Loki