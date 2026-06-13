# Cerebrum

> OpenWolf's learning memory. Updated automatically as the AI learns from interactions.
> Do not edit manually unless correcting an error.
> Last updated: 2026-05-14

## User Preferences

<!-- How the user likes things done. Code style, tools, patterns, communication. -->
- **AGENTS.md style (2026-05-26):** 用户要求把当前项目学到的信息保存到 `AGENTS.md`，使用中文，并保持格式清晰。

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
- **[2026-05-26] RTK + PowerShell cmdlet:** `rtk Get-Content` / `rtk Get-ChildItem` 会失败，因为 RTK 按 PATH 查找可执行文件而不是 PowerShell cmdlet。需要使用 `rtk powershell -NoProfile -Command "<cmdlet ...>"`。
- **[2026-05-27] PowerShell env vars via RTK:** 给 Playwright 设置 `E2E_BASE_URL` 时用单引号包住整个 PowerShell command：`rtk powershell -NoProfile -Command '$env:E2E_BASE_URL="http://localhost:3001"; npm run test:e2e'`。双引号外层会让 `$env:` 被提前吞掉。
- **[2026-05-28] SkillX installation:** `https://github.com/zjunlp/SkillX.git` 不是 `skills` CLI 可安装的 Agent Skill；仓库没有 `SKILL.md`，也没有 `pyproject.toml` / `setup.py` / `setup.cfg` / `requirements.txt` / `environment.yml`。不要用 `npx skills add` 反复安装，除非上游新增标准 skill 元数据或先做明确的包装方案。
- **[2026-05-28] PowerShell pipeline variables via RTK:** 使用 `Where-Object { $_.ProcessId ... }` 这类 PowerShell 管道变量时，外层命令也要用单引号，否则 `$_.` 会被提前展开成 `.ProcessId` 并造成大量 `CommandNotFoundException`。
- **[2026-06-02] Ruff auto-fix re-export caution:** 对包级 re-export 和 schema/tool 桥接模块跑 `F401` 自动修复后必须立即跑 import/pytest 验证；`app.mcp.tools.__init__` 应从 `app.mcp.schemas` 导入 schema 类型，不要依赖具体工具模块转出口。
- **[2026-06-02] F841 cleanup in tests:** 清理测试中的未使用变量时不要按文本模式批量替换 `result = await ...`；先确认后续是否有 `result.get(...)` 断言，只有真正未使用时才改成裸 `await`。
- **[2026-06-03] pptxgenjs route runtime:** `pptxgenjs` 类型声明里的 `ShapeType` 不等于运行时默认导出一定有该静态枚举；Next route 里用 literal shape name 更稳。`NextResponse` 返回二进制时用 `ArrayBuffer`，不要直接传 `Uint8Array`。
- **[2026-06-03] pptxgenjs text options:** `pptxgenjs` 的 `TextPropsOptions` 不支持 `charSpace`；做高端 PPTX 字标识时用字号、字重、颜色和位置控制，不要添加未类型化文本属性。
- **[2026-06-03] PPTX artifact export contract:** `/api/report/pptx` 应同时返回 PPTX bytes 和 artifact metadata headers（storage key、URL、checksum、template/version/pageCount）；`/report` 下载按钮只消费该稳定 contract，不直接触碰 renderer internals。真实 S3/MinIO 接入时替换 `artifact-storage.ts` provider，不改页面和 PPTX renderer。
- **[2026-06-03] PowerShell regex via RTK:** 在 `rtk powershell -Command` 中运行 `rg -n "a|b"` 时，外层命令必须用单引号包住，否则 `|` 会被 PowerShell 当管道解析。
- **[2026-06-04] Disposable Alembic verification DB:** Production migration verification should use `silver-travel-risk/docker-compose.test.yml` with `pgvector/pgvector:pg15` on `TEST_POSTGRES_PORT=55433`, not the persistent local development database. Recreate the tmpfs-backed service before final Alembic checks to prove the current head upgrades from an empty database.
- **[2026-06-04] Same-origin MSW handlers:** Frontend service tests should use MSW handlers with `const API = "*"` / `*/api/...` patterns because the browser client defaults to same-origin `/api`; hardcoding `http://localhost:8000` makes valid same-origin client behavior look like failed tests.
- **[2026-06-04] Local MinIO artifact E2E:** Without real S3 credentials, use `npm run artifacts:e2e:minio:local`; it starts `minio-test`, creates a disposable bucket, runs the same S3-compatible upload/head/signed-url/delete script, then removes the MinIO container.
- **[2026-06-04] Recharts jsdom sizing:** To avoid false chart warnings in Vitest, `src/tests/setup.ts` should provide stable `ResizeObserver`, `offsetWidth/Height`, `clientWidth/Height`, and `getBoundingClientRect` values. This belongs in test setup, not production chart code.
- **[2026-06-04] Real artifact storage E2E gate:** `npm run artifacts:e2e:s3` must require `ARTIFACT_E2E_ENABLED=true` before touching real object storage. Missing credentials should report `status=skipped` plus env presence, while enabled failures should be categorized without printing secrets.
- **[2026-06-04] PPTX visual modes:** `visual:pptx` supports `smoke`, `baseline`, and `strict`. Smoke may skip without LibreOffice; baseline/strict must fail without soffice, and strict must fail if no PNG baseline exists.
- **[2026-06-04] LibreOffice Windows CLI env flag:** LibreOffice user profile isolation must use `-env:UserInstallation=file:///...` with a single dash. `--env:UserInstallation=...` prints CLI usage and fails conversion.
- **[2026-06-04] Windows PPTX visual conversion:** Prefer `soffice.com` over `soffice.exe` for script-driven Windows runs, use a temporary LibreOffice profile, and enforce a watchdog that kills the process tree on timeout. This prevents hung visual checks from leaving stale soffice processes.
- **[2026-06-04] PPTX strict baseline path:** Stable PPTX visual baselines live in `silver-travel-risk/frontend/test-baselines/pptx-visual/`. `outputs/` remains ignored for temporary render, diff and local artifact output; do not commit temporary PNGs from `outputs/`.
- **[2026-06-05] Compose stale Redis network:** 如果 `docker compose up -d redis` 报 `failed to set up container networking: network ... not found`，优先用 `docker compose up -d --force-recreate redis` 重建 Redis 容器，保留 Postgres 数据卷，不要为了修 Redis 直接 `down -v`。
- **[2026-06-05] PowerShell reserved PID variable:** PowerShell 的 `$PID` 是只读保留变量；循环停止进程时不要用 `$pid` 作为 foreach 变量名，改用 `$procId`。
- **[2026-06-05] P2 production smoke env split:** `docker-compose.prod.yml config` 会因为缺少 `silver-travel-risk/.env.production` 直接失败；不要为了本地 P2 冒烟提交真实 `.env.production`。走本机 B 路径时从 `silver-travel-risk/.env` 读取变量后把 `@postgres:5432` 替换成 `@localhost:5433`、把 `redis://redis:6379` 替换成 `redis://localhost:6379`。
- **[2026-06-05] Playwright auth temp JSON BOM:** PowerShell `Set-Content -Encoding UTF8` 可能写入 BOM；Node/Playwright 读取临时 auth JSON 前用 `.replace(/^\uFEFF/, "")`，否则会报 `Unexpected token '﻿' ... is not valid JSON`。
- **[2026-06-06] Dashboard authenticated screenshot env:** `/dashboard` 真实登录截图不能伪造 `silver_travel_auth_token`/`silver_travel_auth_user`。本地直连 `localhost:3000` 时必须用 `NEXT_PUBLIC_API_URL=http://localhost:8000/api` 启动前端，或走 nginx/反向代理；否则 `/api/auth/register` 会打到前端并返回 404。
- **[2026-06-11] Windows Start-Process npm shim:** 用 PowerShell `Start-Process` 启动前端 dev server 时不要用 `npm`，会报 `%1 is not a valid Win32 application`；改用 `npm.cmd`，并继续加 `-WindowStyle Hidden` 与日志重定向。
- **[2026-06-11] Playwright export-center assertions:** 对 `/export-center` 这类重复标题页面，heading 断言要限定 level 或 scope，避免 strict mode 命中 Hero 和子模块两个标题；`<option disabled>` 不要用 `toBeDisabled()`，用 `toHaveAttribute("disabled", "")` 或 evaluate `option.disabled`。
- **[2026-06-11] PowerShell Select-String switch syntax:** 在 PowerShell 中不要写 `-CaseSensitive:$false` 这类字符串化 switch 参数；省略 `-CaseSensitive` 即默认大小写不敏感，或使用原生布尔绑定方式，避免 `Cannot convert 'System.String' to SwitchParameter`。
- **[2026-06-11] SILVERSHIELD screenshot heading contract:** Product Design 精修不能改 `phase5-p1-screenshots.spec.ts` 依赖的主标题文本；如需中文主表达，放在 insight/decision/supporting sections，保留被测 heading 原文。
- **[2026-06-11] Playwright webServer contention:** 多个 `npx playwright test ...` 命令不要并行跑同一个 Next dev `webServer`，否则可能出现 `PASS (0) FAIL (0)` 但 exit 1、`Process from config.webServer exited early` 或 timeout；串行跑相关 suites。

## Key Learnings

- **AGENTS.md (2026-05-26):** 根目录 `AGENTS.md` 已作为后续 Agent 的中文协作入口，记录项目概览、目录入口、技术栈、架构事实、风险/合规红线、常用命令、测试策略、OpenWolf 约定、Git 注意事项和待核对点。
- **PDF Report Output (2026-05-27):** `ReportGeneratorTool` 现在直接返回 `report_pdf` bytes；PDF 生成使用 Pillow 将报告绘制成高清 A4 视觉页面并封装为 PDF，优先加载本机中文字体，避免 Windows 环境缺少 WeasyPrint/GTK/Pango 原生库导致 `libgobject-2.0-0` 加载失败，同时避免最小文本 PDF 难读。
- **Age Group Risk Input (2026-05-27):** 年龄段需要随 `risk_engine` 输入传入；`RiskAssessor.assess(..., age_group=...)` 会补入 `structured_data.age_group`，规则库 `M019` 对 70+ 年龄段增加医疗风险分，避免慢病老人真实案例被低估为 `可售`。
- **Overseas Risk Enrichment (2026-05-27):** `structured_enrichment.py` 会从原文/结构化文本识别日本、北海道、出境等关键词并设置 `is_overseas`；规则库 `M020` 用于出境行程医疗可达、语言和理赔不确定性的小幅加分。
- **Frontend E2E Auth Gate (2026-05-27):** 首页现在被 `AuthGate` 包裹，Playwright E2E 需要 mock `/api/auth/me` 并注入 `silver_travel_auth_token` / `silver_travel_auth_user` 到 localStorage 才能直接测试上传工作台；未登录状态单独测登录/注册按钮。
- **RiskWorkbench Data Source (2026-05-28):** 首页 `RiskWorkbench` 不能再依赖硬编码指标或占位线路；真实工作台应先读 `/api/itineraries`，再对最近已完成线路补读 `/api/risk-analysis/{id}`，从而生成真实指标、风险信号和评估/报告/行中/Agent 入口。
- **SRI Reporting Layer (2026-05-28):** 咨询式热力图、管理摘要和 Dashboard 指标应优先从 `silver-travel-risk/backend/app/application/reporting/sri.py` 统一生成，再由报告 API 和前端展示层消费，避免在 PDF、页面和 Dashboard 各自重复拼装风险数据。
- **Backend Test Bootstrap (2026-05-28):** 某些后端单测即使只验证纯报表逻辑，也会在 import 链路中实例化 `Settings()`；直接跑这类测试前需要先提供 `DATABASE_URL` 环境变量，否则会在收集阶段报 `Field required`。
- **Backend API Test Fixture (2026-06-02):** `tests/conftest.py` 的 `mock_crud` 不能假设所有 `app.api.*` 模块都暴露 `crud`；`live.py` 和 `report.py` 直接使用 `get_owned_by_id`，fixture 应优先 patch 实际调用点，只有模块存在 `crud` 时才 patch `crud.get_by_id`。
- **Backend Ruff Phase 1 Baseline (2026-06-02):** 后端机械 ruff 清理已验证可先收敛 `I001/F401/F841/E401/F821`；清理后 `pytest` 应保持 390 passed，剩余 ruff 主要是 RUF 全角标点、B008、UP007/RUF013 等策略项。
- **Backend Ruff Full Baseline (2026-06-02):** 后端全量 `ruff check .` 已可清零；FastAPI 默认参数中的 `Depends/Form/File` 统一在 `ruff.toml` 忽略 `B008`，中文产品文案/注释/文档字符串统一忽略 `RUF001/RUF002/RUF003`，其余问题用 Python 3.12 typing、显式异常链和 import/re-export 修复。
- **Backend Mypy Baseline (2026-06-02):** 后端 `mypy app` 已恢复通过；本轮先修清真实类型错误，再在 `pyproject.toml` 显式 baseline 历史 strict 注解债务 `type-arg/no-untyped-def/no-untyped-call/no-any-return`。后续恢复更严格 mypy 时应按模块逐步移除这些 `disable_error_code`。
- **Safety validate_file Contract (2026-06-02):** `app.agent.safety.validate_file()` 返回 bool，不返回 `(valid, reason)` tuple；LangGraph/Supervisor 编排器调用时必须直接判断 bool，否则会在文件路径评估分支触发不可迭代 bool。
- **Enterprise Report JSON (2026-05-28):** `/api/report/{id}` 和 `/api/report/generate/{id}` 的 JSON 输出现在直接复用 `ReportGeneratorTool.execute(...).data["report_json"]`，所以前端页面、HTML/PDF 导出和 API 拿到的是同一份 SILVERSHIELD 报表结构，而不是各自拼装的字段子集。
- **SILVERSHIELD Sections (2026-05-28):** `report_generator.py` 现在在原始规则引擎结果之上运行时生成 `report_title`、`sri`、`risk_heatmap`、`kri_dashboard`、`scenario_analysis`、`journey_risk_map`、`benchmarking`、`insurance_liability` 等企业级模块；这些字段不落库，属于展示与决策支持层。
- **Dashboard Feature Split (2026-05-28):** Dashboard 场景代码已迁入 `frontend/src/features/dashboard/`，`RiskWorkbench` 只保留兼容壳；后续新增工作台 UI、hook 和页面状态应优先放在 feature 目录，避免继续把首页组件变成聚合大文件。
- **Agency SaaS Metrics (2026-05-28):** 机构级 Dashboard 聚合入口是 `GET /api/dashboard/summary`，由 `backend/app/application/dashboard/service.py` 按 `ownership_filter` 和 `agency_id/user_id/admin` 范围汇总组合指标、风险分布、维度均值、告警和最近线路；当前不新增数据库 schema。
- **Dashboard Remediation Facts (2026-05-28):** Phase 2 开始引入 `remediation_records` 数据库事实表；Dashboard 的整改闭环率和复测通过率应从该表聚合，空数据时标记 `remediation_data_source=database_empty`，不要再用占位推断。
- **SRI Baseline Segmentation (2026-05-28):** `build_sri_profile` 现在在原有热力图之外输出 `baseline_segmentation` 和 `agency_dimension_comparison`；报告层无机构上下文时走内部基线，Dashboard 最近线路可传入机构维度均值形成数据库事实对比。
- **Report Artifact Selection (2026-05-28):** `ReportGeneratorTool.execute(..., formats=[...])` 可按调用场景只生成 `json/html/pdf` 中需要的 artifact；JSON API 应避免默认生成 PDF，防止 Dashboard/API 读取报表时承担不必要的 Pillow PDF 成本。
- **Frontend Navigation Landings (2026-05-27):** 移动端 `MobileNav` 暴露 `/assess` 和 `/live` 顶层入口；这两个路径需要静态 empty-state 页面，动态详情仍在 `/assess/[id]` 和 `/live/[id]`。
- **Next Dev Cache (2026-05-27):** 如果 Next dev 报 `ENOENT ... .next\\server\\pages\\_document.js` 并导致页面 500，删除生成目录 `silver-travel-risk/frontend/.next` 后重启 dev server 可恢复。
- **Next Dev Cache Recurrence (2026-05-28):** 该生成缓存问题也可能表现为 `ENOENT ... .next\\server\\vendor-chunks\\lucide-react.js`；处理方式相同：确认进程属于 `silver-travel-risk/frontend`，停止旧 dev 进程，删除 `.next`，再重启对应端口。
- **Report Numeric Null Safety (2026-05-28):** LLM/抽取链路可能把 `structured_data` 中的可选数值字段保留为 `None`；SILVERSHIELD 报告层比较 `max_consecutive_active_days`、`max_daily_walking_meters`、`nearest_hospital_km` 等字段前必须先归一化为数值默认值，否则真实上传评估会在 report step 触发 `NoneType` 比较 500。
- **Docker Backend Reload (2026-05-28):** `silver-travel-risk` 的 Docker 后端不是热重载运行；源码中新增 router 或修复服务代码后，需要 `docker compose restart backend` 才会反映到真实 `http://localhost/api/*` 路线。看到源码已包含路由但容器仍 404 时先重启确认。
- **SILVERSHIELD E2E Assertions (2026-05-28):** 报告页当前 H1 是 `SILVERSHIELD™ Senior Travel Risk Intelligence System`，行程名作为 supporting text 渲染；Playwright 测试不要再断言行程名是 heading，改查 SILVERSHIELD heading + trip name text + `Five-Dimension Dashboard`。
- **Frontend API Base URL (2026-05-28):** 浏览器端 API 默认地址应为同源 `/api`；如果回退到 `http://localhost:8000`，`http://localhost` 页面会触发 CORS preflight 失败，表现为登录态恢复失败和导出/按钮无反馈。MSW 测试 handler 应使用 `*/api/...` 兼容同源和绝对地址。
- **Docker PDF CJK Fonts (2026-05-28):** Pillow PDF 渲染在 Docker 中必须有 CJK 字体；backend 镜像需要 `fonts-noto-cjk`，`ReportGeneratorTool._pdf_font_candidates()` 应优先检查 Linux Noto CJK 路径，再回退 Windows 字体。验证可用 `fc-list :lang=zh` 和 `pypdfium2` 渲染导出 PDF 首页 PNG。
- **Frontend Phase 1 Data Models (2026-06-01):** `frontend/src/lib/sri.ts`, `benchmark.ts`, and `insurance.ts` are additive pure builders over static JSON in `frontend/src/data/`; tests assert deterministic output and fresh returned structures so callers cannot mutate imported model data.
- **Phase 5 Commercial Packaging P1 (2026-06-04):** `/government`, `/benchmark`, and `/insurance` commercial packaging验收依赖页面可截图的结构化证据模块：政府页需政策法规引用表和政策适配结论，benchmark 页需 6 国 2021-2025 多指标历史矩阵，insurance 页需默认可见案例库和不依赖 `title` 的案例说明。
- **Phase 3 Reapply Boundary (2026-06-02):** 如果当前 checkout 丢失 Phase 3 前端改动，应只重新应用 Dashboard 页面/组件层，保持 Phase 4 `pdf-generator.ts`、`ppt-generator.ts`、`report-generator.ts` 不恢复；`/report` 必须是 Dashboard 入口，`/report/[id]` 继续保留真实报告链路。
- **Frontend ESLint CLI (2026-06-02):** Next 15 项目不要继续用 `next lint`；当前前端 `npm run lint` 应执行 `eslint .`，`eslint.config.mjs` 显式注册 `@next/next` 插件规则以避开 `eslint-config-next`/Rushstack patch 报错。
- **Report Artifact Commercial Loop (2026-06-03):** `/api/report/pptx` 的 SaaS 化闭环在 Next server route 内完成：`artifact-storage.ts` 抽象 local/S3/MinIO provider，local 默认写对象、sidecar `.metadata.json` 和 `artifact-records.json` index；`report-auth-context.ts` 优先验证 HS256 Bearer JWT，缺少 `JWT_SECRET` 时允许 header/development fallback 但必须写入 `source`。
- **Production Artifact Persistence (2026-06-04):** Phase 5 将 artifact metadata 升级为后端 `report_artifacts` 表和 `/api/report-artifacts`、`/api/reports/{report_id}/artifacts`、`/api/report-artifacts/{id}/download` API；Next 的 `artifact-storage.ts` 继续负责对象 bytes 写入 local/S3/MinIO，但 metadata repository 可用 `ARTIFACT_REPOSITORY_PROVIDER=backend|local|mock` 切换，backend 模式必须传 Bearer token 或 `ARTIFACT_API_TOKEN`，失败 fallback 必须显式日志。
- **Phase 6 Verification Baseline (2026-06-04):** `007_align_model_schema` aligns SQLAlchemy metadata and Alembic history for `pii_audit_logs`, RAG vector dims, timestamp nullability, comments and artifact indexes; after this, `alembic check` on the disposable pgvector DB should return `No new upgrade operations detected.`.
- **Phase 6 Follow-up Closure (2026-06-04):** Local MinIO E2E now covers S3-compatible artifact upload without cloud credentials. `visual:pptx` supports `SOFFICE_PATH` and common Windows LibreOffice paths, but this workstation still needs an elevated or manually completed LibreOffice install before visual conversion can run locally.
- **Phase 7 Verification Design (2026-06-04):** Baseline PNGs are not generated or committed from this Windows workstation because LibreOffice is missing and `outputs/` is ignored. CI should run smoke by default, switch to strict only when `frontend/test-baselines/pptx-visual/` contains reviewed PNGs, and upload output/diff artifacts for review.
- **Phase 7 Local Verification (2026-06-04):** Standard `npm run artifacts:e2e:s3` can target local MinIO by loading ignored `.env.local` files from `silver-travel-risk/.env.local` and `silver-travel-risk/frontend/.env.local`; shell env keeps precedence. On this workstation LibreOffice exists at the Windows default install path, and `visual:pptx` smoke/baseline/strict can generate and compare the current single PNG output.
- **Phase 8 Visual Baseline Strict Mode (2026-06-04):** CI no longer falls back to PPTX visual smoke when the stable baseline exists; it runs `PPTX_VISUAL_MODE=strict` against `frontend/test-baselines/pptx-visual/` and uploads output/diff artifacts for review. Current baseline is one LibreOffice-generated summary PNG, not per-slide PNG.
- **P1 Delivery Smoke Env (2026-06-05):** 交付封版复现采用 Docker Postgres/Redis + 本机后端/前端：本机后端 `DATABASE_URL` 用 `localhost:5433`，`REDIS_URL` 用 `localhost:6379`；只有后端跑在 Docker Compose 容器内时才用 `postgres:5432` 和 `redis:6379`。
- **P2 Delivery Package (2026-06-05):** P2 交付包位于根目录 `delivery/`，截图位于 `delivery/screenshots/`；本轮真实 ID 为 `5ee4f6eb-3ff1-44e9-85d8-418e3064f612`，生产模式页面 `/`、`/assess/[id]`、`/report/[id]`、`/agent/[id]`、`/government`、`/benchmark`、`/insurance` 首访/刷新均为 200。
- **P3 Commercial Demo Package (2026-06-05):** P3 商业演示包装集中在根目录 `delivery/`，新增演示脚本、商业定位、报价包装、政府/保险/Benchmark 场景、截图索引、客户 FAQ 和演示风险控制材料；该阶段只包装交付口径，不修改业务代码、规则引擎或数据库 schema。
- **Final Demo Verification (2026-06-05):** 最终演示新真实 ID 为 `b76dd6df-e61e-47f0-a198-7ffeea70ab2b`。Next standalone 本机演示必须确保 `.next/standalone/.next/static` 存在，否则页面 200 但 `_next/static` 资源会 404；该目录属于生成物，不放入 `delivery/`。
- **Demo Data Status Controls (2026-06-06):** 客户演示前数据状态收敛应同时覆盖数据结构、页面和报告三层；统一使用 `DataStatusBadge`、`ComplianceStatusBadge`、`SourceDisclosurePanel` 展示 mock/internal reference/placeholder/client provided/anonymized/pending legal/compliance review，不要把 placeholder 包装为真实结论。
- **SILVERSHIELD Prototype Frontend (2026-06-06):** 高端桌面原型入口集中在 `silver-travel-risk/frontend/src/components/prototype/` 和 `src/data/silvershield-prototype.ts`；页面包括 `/executive-dashboard`、`/sri-scorecard`、`/risk-heatmap`、`/five-dimension-dashboard`、`/benchmark`、`/insurance`、`/government`、`/emergency-response`、`/report`。
- **银发护航三层 Product Design (2026-06-13):** 展示层品牌统一为“银发护航 · 银发出行风险智能平台”，网页主界面中文化；`frontend/docs/three-layer-design-system.md` 记录核心层/展示层/传播层路由、色彩、组件和验收规则。展示层主线为 `/executive-dashboard`、`/risk-heatmap`、`/five-dimension-dashboard`、`/benchmark`、`/insurance`、`/government`、`/emergency-response`、`/report-center`，`/report` 作为兼容入口复用报告中心；五维风险固定为体力、医疗、尊严、责任、体验。
- **Phase 4 Growth Layer (2026-06-13):** 传播层官网入口集中在 `/`、`/solutions`、`/scenarios`、`/insights`、`/cases`、`/pricing`、`/book-demo`，共享 `frontend/src/components/growth/GrowthLayer.tsx`。传播层应保持全中文、无全局语言切换，CTA 指向预约演示/样例报告/展示层；静态预约表单不得连接真实客户关系管理系统或邮件服务，案例和洞察必须标注脱敏样例/演示案例/内部参考/待正式发布。
- **Phase 4 Growth Screenshot QA (2026-06-13):** 传播层定向验收使用 `frontend/scripts/phase4-growth-verify.mjs`，只覆盖 7 个传播层路由和 1440/1920 桌面截图。fullPage 截图前需注入截图专用 CSS，将全局 sticky header 改为 static 并隐藏 toast/dev overlay，避免截图中段重复页头或环境控件污染。
- **Phase 4 Submit Prep (2026-06-13):** 提交 Phase 4 growth 时不要使用 `git add .`；工作区混有 Phase 1/2/3 页面、export/demo/client-closing 历史改动、日志、旧截图和 `tsconfig.tsbuildinfo`。应按路径精确纳入传播层页面、`GrowthLayer`、`growth-hero.png`、导航、`phase4-growth-verify.mjs`、`delivery/screenshots/phase4-growth-layer`、验收报告和 OpenWolf 记录。
- **Post Phase 4 Commit Strategy (2026-06-13):** Phase 4 已提交为 `76f4c20` 并打本地 tag `phase4-growth-layer-accepted`。后续不要继续新功能；先拆清剩余工作区。建议提交 A 为 `feat(showcase): unify Chinese product design showcase layer`，纳入三层设计系统、展示层 8 页、`components/prototype/**`、`data/silvershield-prototype.ts`、`lib/data-status.ts` 和展示层截图；提交 B 为 `feat(core): add Chinese core workflow product layer`，纳入 `/workspace`、`/upload`、`/data-upload`、`/assess`、`/report`、`/client/reports`、demo 路由、`components/core/**`、`ReportView.tsx` 和相关测试断言。
- **Core Commit B Boundary (2026-06-13):** 核心层提交 B 只纳入真实产品工作流：`/workspace`、`/upload`、`/data-upload`、`/assess`、`/report`、`/client/reports`、`/agent/demo`、`/assess/demo`、`/report/demo`、`components/core/**`、`ReportView.tsx`、`ReportView.test.tsx` 和配套中文 mock data。`AuthGate.tsx`、`/login`、e2e/spec、旧截图、日志和 `tsconfig.tsbuildinfo` 不属于本次 core 提交，除非后续用户明确要求。
- **Domestic Route Test Scenarios v0.1 (2026-06-13):** 国内热门路线样本集中在 `frontend/src/data/domestic-route-test-scenarios.ts`，包含 R01-R08、五维风险、测试重点、演示样本/内部参考/非真实客户数据边界和三种报告语言选项。当前已静态接入 `/workspace`、`/upload`、`/assess`、`/report`、`/client/reports`、`/risk-heatmap`、`/five-dimension-dashboard`、`/report-center`；不改后端、不接数据库。
- **Domestic Route Real Assessment Flow (2026-06-13):** 国内路线样本一键真实评估复用 `frontend/src/services/upload.service.ts` 的 `uploadAndAssess`，按钮组件在 `frontend/src/components/domestic-routes/DomesticRouteAssessmentButton.tsx`，文本转换在 `frontend/src/lib/domestic-route-to-itinerary-text.ts`。成功后跳转 `/report/{itinerary_id}`；R01/R05/R08 已在本地 3001 + 后端 8000 验证可生成真实报告。
- **Final Cleanup Boundary (2026-06-13):** 清理旧截图时要区分 untracked 验收副产物和 tracked 客户演示截图；`silver-travel-risk/delivery/screenshots/task-b-ai-authority` 下有已跟踪 PNG，不能整目录删除。日志、`delivery/logs/**`、旧 untracked screenshot archives 和 `tsconfig.tsbuildinfo` 可清理或恢复基线；`AuthGate + /login`、desktop packaging、staging scripts/docs 属于待确认的单独主题。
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

- **SRI as additive architecture (2026-05-28):** 先新增 `sri_profile` 统一报表数据层，再由报告页和 `/dashboard` 消费；不先改数据库 schema，也不先重写规则引擎。
- **SILVERSHIELD upgrade stays additive (2026-05-28):** 企业咨询式报告升级继续保持“规则引擎不动、数据库不扩列、运行时生成治理层字段”的策略；前端和导出层都围绕同一份生成式报告对象渲染，降低多份模板漂移风险。
- **Dashboard/SaaS migration stays scene-based (2026-05-28):** 目录重构从页面组件外移开始，以 Dashboard 场景为单位聚合 UI、hook、service、mock 和测试；暂不做全项目目录搬迁，避免在脏工作区制造不可审查的大重构。
- **Phase 3 SaaS gate (2026-05-28):** Phase 3 已先沉淀为 `docs/superpowers/plans/2026-05-28-phase3-saas.md` 和 `docs/architecture/phase3-saas-system.svg/png`；实现前需要人工确认 `tenant_id` 是否立即成为主 SaaS scope、报告 artifact 是否落文件/对象存储、套餐粒度、用户管理边界和机构基线计算方式。
- **Worktree base risk (2026-05-28):** 当前 `G:\银发AI项目` 工作区包含大量未提交 Phase 2/Phase C 改动；Phase 3 不能直接从 clean `master` 假设现有 SaaS/SRI 文件都已提交，创建 worktree 前必须确认基线来源。
- **Phase 3 SaaS decisions confirmed (2026-05-28):** 用户确认从沉淀后的当前状态建分支并提交；Phase 3 立即以 `tenant_id` 作为主 SaaS scope，PDF artifact 落文件/对象存储，套餐为 `starter/pro/enterprise`，租户管理员可以管理用户，机构基线异步计算。
- **Remediation metrics use additive schema (2026-05-28):** 为闭环率/复测通过率新增独立 `remediation_records` 表，而不是把状态塞进 `risk_reports` JSON；这样保留多次整改/复测留痕，并避免污染规则裁判结果。
