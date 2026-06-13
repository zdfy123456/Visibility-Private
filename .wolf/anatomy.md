# anatomy.md

> Auto-maintained by OpenWolf. Last scanned: 2026-05-22T04:14:45.604Z
> Files: 732 tracked | Anatomy hits: 0 | Misses: 0

## ./

- `.gitignore` — Git ignore rules (~26 tok)
- `AGENTS.md` — 中文项目协作说明：项目概览、目录入口、技术栈、架构事实、安全红线、命令、测试策略和 OpenWolf/Git 约定 (~1900 tok)
- `AIAGENT.md` (~468 tok)
- `CCE.md` (~787 tok)
- `CLAUDE.md` — OpenWolf (~2922 tok)
- `docker-compose.yml` — Docker Compose services (~401 tok)
- `nginx.conf` — Nginx configuration (~63 tok)
- `README.md` — Project documentation (~142 tok)
- `XTJG.md` (~638 tok)
- `YFgn.md` (~222 tok)

## .claude/

- `settings.json` (~441 tok)
- `settings.local.json` (~608 tok)

## .claude/plan/

- `silver-risk-mvp.md` — 银发行程风险裁判系统 — MVP 实施计划 (~5046 tok)

## .claude/rules/

- `openwolf.md` (~313 tok)

## .github/

- `BRANCH_PROTECTION.md` — Branch Protection & CI/CD Configuration Guide (~4100 tok)
- `CODEOWNERS` — Code ownership rules (~221 tok)

## .github/workflows/

- `canary-release.yml` — CI: Canary Release (~2418 tok)
- `ci.yml` — CI: Lint, test, typecheck, migration, frontend PPTX LibreOffice visual smoke/strict-if-baseline, optional real S3/MinIO artifact E2E via secrets, docker build, security scan (~4800 tok)
- `codeql.yml` — CI: CodeQL static analysis (Python + JS/TS), weekly schedule (~320 tok)
- `dependency-review.yml` — CI: Dependency license + vulnerability review on PR dep changes (~230 tok)
- `deploy.yml` — CI: Deploy (~2642 tok)
- `pr-checks.yml` — CI: PR title lint (Conventional Commits), size label, auto-assign (~1200 tok)
- `rollback.yml` — CI: Rollback with DB downgrade + Docker rebuild via workflow_dispatch (~1800 tok)
- `stale.yml` — CI: Auto-close stale PRs (14d) and issues (60d), daily cron (~450 tok)

## .pytest_cache/

- `.gitignore` — Git ignore rules (~11 tok)
- `CACHEDIR.TAG` (~51 tok)
- `README.md` — Project documentation (~78 tok)

## .pytest_cache/v/cache/

- `lastfailed` (~19 tok)
- `nodeids` (~325 tok)

## .ruff_cache/

- `.gitignore` — Git ignore rules (~10 tok)
- `CACHEDIR.TAG` (~12 tok)

## .ruff_cache/0.15.10/

- `16423271847800879707` (~21 tok)
- `6251797776901389899` (~75 tok)

## C:/Users/Administrator/.claude/

- `settings.json` (~1296 tok)

## C:/Users/Administrator/.claude/plans/

- `nifty-gathering-duckling.md` — Phase C: 灰度上线 — 实施计划 (~861 tok)
- `robust-tickling-bonbon.md` — P0 质量基座 — 实施计划 (~980 tok)
- `steady-plotting-giraffe.md` — Phase 6: 行中动态评估 + V2 ReAct Agent + 移动端适配 (~1394 tok)

## C:/Users/Administrator/.claude/projects/g----AI--/memory/

- `project-silver-risk-technical-debt.md` — Silver Risk — 技术债务与下一步任务 (~679 tok)

## docs/

- `DEPLOY.md` — 银发行程风险裁判系统 — 部署文档；含生产 `.env.production` 必填变量、本地/容器地址差异和 Docker Compose 部署流程 (~1700 tok)
- `benchmark-annual-indicator-register.md` — Benchmark 年度指标库字段结构、pending source URL 规则和演示边界说明. (~420 tok)
- `dashboard-authenticated-screenshot.md` — Dashboard 真实登录态验证与首屏截图归档流程，禁止伪造 AuthGate/token/localStorage. (~420 tok)
- `DELIVERY_CHECKLIST.md` — P1/P2 交付封版检查清单：环境配置、复现命令、真实 ID 验收、生产模式页面和截图归档结果 (~1200 tok)
- `insurance-data-entry-guide.md` — Insurance 正式保单条款、脱敏理赔/投诉案例接入字段和合规复核边界. (~420 tok)
- `LAUNCH_CHECKLIST.md` — 银发行程风险裁判系统 — 首次用户验证 & 上线清单 (~997 tok)
- `pilot-sample-data.md` — ¥280,000 试点样本数据结构、placeholder 状态和交付边界说明. (~380 tok)
- `RELEASE_NOTES.md` — 当前封版 release notes：P0/P1/P2 通过内容、已知限制、真实 ID 规则和后续建议 (~900 tok)
- `SMOKE_TEST_REPORT.md` — P0/P1/P2 冒烟测试报告：数据库修复、migration、health/ready、注册、上传评估、真实 ID 页面、生产模式截图和剩余风险 (~1500 tok)
- `sri-refactor-blueprint.md` — SRI 重构蓝图：统一数据层、Dashboard、报告和 SaaS 演进顺序 (~1200 tok)
- `workflow-review-2026-05-11.md` — 工作流程审查报告 — 2026-05-11 (~996 tok)

## delivery/

- `README_DELIVERY.md` — P2/P3 交付包入口：启动说明、P2 验收材料、P3 商业演示包装索引、不包含内容、真实 ID 验收和截图目录 (~900 tok)
- `CHECKLIST.md` — P2 交付检查清单：P0/P1/P2 验收项、部署前注意事项和新真实 ID (~650 tok)
- `ENVIRONMENT.md` — 交付环境说明：后端/前端必填变量、本地/生产取值、migration 和密钥规则 (~900 tok)
- `SMOKE_TEST_REPORT.md` — P2 生产模式冒烟报告：compose 阻断原因、B 路径验证结果、页面状态和截图清单 (~900 tok)
- `release-notes.md` — 交付包内 release notes：P0/P1/P2 状态、已知限制和后续建议 (~450 tok)
- `DEMO_SCRIPT.md` — P3 商业演示脚本：3/8/15 分钟脚本、客户/政府/保险/投资人路径、页面讲法和技术问题备用话术 (~3600 tok)
- `COMMERCIAL_POSITIONING.md` — P3 商业定位：一句话/30 秒/2 分钟介绍、政府/保险/旅行社/养老机构/投资人价值主张和非普通旅游工具边界 (~1400 tok)
- `PRICING_PACKAGING.md` — P3 报价包装：基础演示、专业交付、政府/保险定制、私有化部署、年度维护、数据接入、API、咨询和 10 万以上报价逻辑 (~2600 tok)
- `GOVERNMENT_SCENARIO.md` — P3 政府版材料：适用部门、项目场景、演示话术、交付物、采购/试点口径和政策法规 mock data 复核边界 (~1800 tok)
- `INSURANCE_SCENARIO.md` — P3 保险版材料：险种场景、输出结果、演示话术、交付物和不替代精算/核保/合规边界 (~1300 tok)
- `BENCHMARK_SCENARIO.md` — P3 Benchmark 体系材料：新加坡/日本等对标、指标结构、横向比较、3-5 年矩阵用途和 mock data 替换边界 (~1500 tok)
- `SCREENSHOT_INDEX.md` — P3 截图说明：7 张截图对应页面、材料用途、政府/保险/投资人适配和截图边界 (~1500 tok)
- `CLIENT_FAQ.md` — P3 客户 FAQ：35 个客户答疑，覆盖定位、数据、部署、安全、API、验收、LLM key、真实 ID 和商业化 (~2400 tok)
- `DEMO_RISK_CONTROL.md` — P3 演示风险控制：演示前检查、环境变量、Postgres/Redis/LLM、真实 ID、401/404/上传/网络失败备用方案和承诺边界 (~1800 tok)
- `FINAL_DEMO_NOTES.md` — 最终对外演示备注：本轮新真实 ID、访问地址、后端/前端地址、演示顺序、检查项、兜底方案和最终核对摘要 (~1700 tok)
- `PACKAGE_MANIFEST.md` — 最终交付包 Manifest：目录结构、文件用途、必须/禁止交付内容、截图/文档清单、已知限制和验收方式 (~1700 tok)
- `silvershield-desktop-screenshot-acceptance-checklist-2026-06-06.md` — SILVERSHIELD 1920/1440 桌面端截图验收清单：10 个路由截图路径、页面结论、P0/P1/P2 问题、剩余风险和下一步建议。 (~1700 tok)

## delivery/route-tests/

- `README.md` — 国内热门路线实测样本包入口，记录 v0.1 数据边界、文件清单、页面接入和未扩展展示层页面。 (~500 tok)
- `domestic-hot-routes-v0.1.md` — 8 条国内热门路线样本清单、五维风险预期、页面接入结果、未扩展页面和验收标准。 (~1100 tok)

## delivery/screenshots/

- `01-home-desktop.png` — P2 production start 首页桌面截图 (~binary)
- `02-assess-real-id-desktop.png` — P2 production start `/assess/[真实ID]` 桌面截图 (~binary)
- `03-report-real-id-desktop.png` — P2 production start `/report/[真实ID]` 桌面截图 (~binary)
- `04-agent-real-id-desktop.png` — P2 production start `/agent/[真实ID]` 桌面截图 (~binary)
- `05-government-desktop.png` — P2 production start `/government` 桌面截图 (~binary)
- `06-benchmark-desktop.png` — P2 production start `/benchmark` 桌面截图 (~binary)
- `07-insurance-desktop.png` — P2 production start `/insurance` 桌面截图 (~binary)

## docs/architecture/

- `phase3-saas-system.svg` — Phase 3 SaaS 化系统分层架构图：Client、API/Policy、Application、Domain/Rendering、Data 分层和关键流向 (~3000 tok)
- `phase3-saas-system.png` — 上述 SVG 的 Playwright 截图导出，用于人工审查架构图 (~binary)

## docs/superpowers/

## docs/superpowers/plans/

- `2026-05-28-phase3-saas.md` — Phase 3 SaaS 实施计划：租户配置、模板、角色、套餐、品牌化报告、机构基线、线路画像、整改留痕、报告版本和 PDF 升级任务拆分 (~4800 tok)

## modules/

- `__init__.py` (~0 tok)
- `README.md` — Project documentation (~154 tok)

## memory/

- `observations.md` — 项目观察：记录 Phase 2 Dashboard/SRI 数据事实、权限策略和验证债务. (~230 tok)
- `evolution-log.md` — 自进化记录：记录 Phase 2 触发点、处理、验证和遗留. (~180 tok)

## modules/input_parser/

- `__init__.py` (~0 tok)
- `interface.py` — Document Parser Agent interface - Step 1 of the pipeline. (~226 tok)

## modules/report_generator/

- `__init__.py` (~0 tok)
- `interface.py` — Report Generator Agent interface - Step 4 of the pipeline. (~363 tok)

## modules/risk_engine/

- `__init__.py` (~0 tok)
- `interface.py` — Risk Engine Agent interface - Step 3 of the pipeline. (~628 tok)

## modules/travel_agent/

- `__init__.py` (~0 tok)
- `interface.py` — Travel Agent orchestrator - full pipeline coordinator. (~330 tok)

## prompts/llm_extractor/

- `extraction.md` — LLM 提取器 — 提取提示词模板 (~107 tok)
- `few_shot.json` — V2 enriched 3-example few-shot (桂林/西藏/港澳) (~280 tok)
- `system.md` — 角色约束 (~121 tok)

## prompts/report_generator/

- `fix_suggestions.md` — 报告生成器 — 改进建议生成 Prompt (~175 tok)
- `risk_summary.md` — 报告生成器 — 风险摘要生成 Prompt (~191 tok)

## prompts/risk_analysis/

- `enhanced_analysis.md` — LLM 增强分析 Prompt（Phase 5 可选） (~256 tok)

## prompts/safety/

- `input_guarding.md` — 输入加固 — LLM 提示词防护 (~186 tok)
- `pii_stripping.md` — PII 剥离 — 安全规则 (~184 tok)

## prompts/v2/

- `contradiction_handling.md` — 矛盾检测与消解 (~512 tok)
- `semantic_check.md` — 语义一致性校验 (~318 tok)

## prompts/v2/few_shots/

- `city_sightseeing.json` (~507 tok)
- `classic_senior.json` (~709 tok)
- `cruise.json` (~480 tok)
- `high_plateau.json` (~674 tok)
- `hot_spring.json` (~493 tok)
- `long_drive.json` (~1272 tok)
- `shopping_heavy.json` (~916 tok)
- `trekking.json` (~844 tok)
- `tropical_beach.json` (~812 tok)
- `winter_ice.json` (~976 tok)

## silver-travel-risk/outputs/

- `real-case-guilin-yangshuo-senior-risk-report.pdf` — 真实案例“桂林阳朔五日休闲游”银发行程风险评估 PDF 报告输出 (~binary)
- `real-case-guilin-yangshuo-senior-risk-report-premium.pdf` — 8 页高价值版银发行程风险评估 PDF，包含老板结论、证据链、整改前后、基准、审批和附录 (~binary)

## prompts/v2/llm_extractor/

- `extraction.md` — 行程文档 (~204 tok)
- `system.md` — 银发旅游行程提取 — 系统角色定义 v2 (含全部扩展字段) (~1780 tok)

## reviews/

- `mvp-review.md` — 银发行程风险裁判系统 — MVP 综合审查报告 (~3707 tok)
- `roadmap-v2.md` — 银发行程风险裁判系统 — V2 技术路线图 (~4488 tok)

## shared/

- `README.md` — Project documentation (~358 tok)

## shared/mocks/

- `mock_data.json` (~3575 tok)

## shared/schemas/

- `pydantic_models.py` — Pydantic: DailySchedule (53 fields) (~4830 tok)

## shared/types/

- `index.ts` — 每日行程明细 (对应 specs/llm_output_schema.json#/properties/daily_schedules/items) (~2212 tok)

## silver-travel-risk/

- `.gitignore` — Git ignore rules (~58 tok)
- `docker-compose.observability.yml` — ── 可观测性栈 ───────────────────────────────────────────── (~1012 tok)
- `docker-compose.prod.yml` — ── 银发行程风险裁判系统 — 生产部署 ────────────────────── (~1048 tok)
- `docker-compose.test.yml` — 隔离测试服务 compose：`pgvector/pgvector:pg15` 测试库和本地 `minio-test`/`minio-create-bucket`，用于 Alembic 与 artifact S3-compatible E2E 验证. (~420 tok)
- `docker-compose.yml` — Docker Compose services (~345 tok)
- `nginx.conf` — Nginx configuration (~196 tok)
- `nginx.prod.conf` — ── 银发行程风险裁判系统 — Nginx 生产配置 ────────────────── (~882 tok)

## silver-travel-risk/.ruff_cache/

- `.gitignore` — Git ignore rules (~10 tok)
- `CACHEDIR.TAG` (~12 tok)

## silver-travel-risk/backend/

- `.env.example` — 后端本机运行环境变量示例：localhost:5433 Postgres、localhost:6379 Redis、DashScope/Qwen 占位、CORS allowlist (~350 tok)
- `alembic.ini` (~158 tok)
- `docker-entrypoint.sh` (~51 tok)
- `Dockerfile` — Docker container definition (~114 tok)
- `Dockerfile.prod` — ── 银发行程风险裁判系统 — 后端生产镜像 ────────────────── (~260 tok)
- `pyproject.toml` — Python project configuration (~179 tok)
- `requirements.txt` — Python dependencies (~277 tok)
- `ruff.toml` (~118 tok)

## silver-travel-risk/backend/.pytest_cache/

- `.gitignore` — Git ignore rules (~11 tok)
- `CACHEDIR.TAG` (~51 tok)
- `README.md` — Project documentation (~78 tok)

## silver-travel-risk/backend/.pytest_cache/v/cache/

- `lastfailed` (~1 tok)
- `nodeids` (~1549 tok)

## silver-travel-risk/backend/.ruff_cache/

- `.gitignore` — Git ignore rules (~10 tok)
- `CACHEDIR.TAG` (~12 tok)

## silver-travel-risk/backend/.ruff_cache/0.15.10/

- `18185674543108941346` (~39 tok)

## silver-travel-risk/backend/.ruff_cache/0.15.12/

- `13300155628413091376` (~269 tok)
- `8910857936121370902` (~192 tok)

## silver-travel-risk/backend/.venv/

- `.gitignore` — Git ignore rules (~1 tok)
- `.lock` (~0 tok)
- `CACHEDIR.TAG` (~12 tok)
- `pyvenv.cfg` (~54 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/

- `_cffi_backend.cp314-win_amd64.pyd` (~48038 tok)
- `_virtualenv.pth` (~5 tok)
- `_virtualenv.py` — Patches that are applied at runtime to the virtual environment. (~1241 tok)
- `81d243bd2c585b0f4821__mypyc.cp314-win_amd64.pyd` (~57247 tok)
- `a1_coverage.pth` (~55 tok)
- `jsonpatch.py` — Apply JSON-Patches (RFC 6902) (~8508 tok)
- `jsonpointer.py` — Identify specific nodes in a JSON document (RFC 6901) (~3014 tok)
- `py.py` — shim for pylib going away (~94 tok)
- `six.py` — Utilities for writing code that runs on Python 2 and 3 (~9916 tok)
- `typing_extensions.py` — _Sentinel: final, done, done, disjoint_base + 1 more (~45837 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/_pytest/

- `__init__.py` (~112 tok)
- `_argcomplete.py` — Allow bash-completion for argparse with argcomplete if installed. (~1079 tok)
- `_version.py` — file generated by vcs-versioning (~149 tok)
- `cacheprovider.py` — Implementation of the cache provider. (~6614 tok)
- `capture.py` — Per-test stdout/stderr capturing mechanism. (~10523 tok)
- `compat.py` — Python version compatibility code and random general utilities. (~2930 tok)
- `debugging.py` — Interactive debugging with PDB, the Python Debugger. (~3985 tok)
- `deprecated.py` — Deprecation messages and bits of code used elsewhere in the codebase that (~1032 tok)
- `doctest.py` — Discover and run doctests in modules and test files. (~7280 tok)
- `faulthandler.py` — pytest_addoption, pytest_configure, pytest_unconfigure, get_stderr_fileno + 5 more (~1215 tok)
- `fixtures.py` — mypy: allow-untyped-defs (~22481 tok)
- `freeze_support.py` — Provides a function to report all internal modules for using freezing (~372 tok)
- `helpconfig.py` — Version info, help messages, tracing configuration. (~2863 tok)
- `hookspec.py` — Hook specifications for pytest plugins which are invoked by pytest itself (~12292 tok)
- `junitxml.py` — Report test results in JUnit-XML format, for use with Jenkins and build (~7292 tok)
- `legacypath.py` — Add backward compatibility support for the legacy py path type. (~4740 tok)
- `logging.py` — Access and control log capturing. (~10067 tok)
- `main.py` — Core implementation of the testing process: init, session, runtest loop. (~12125 tok)
- `monkeypatch.py` — Monkeypatching and mocking functionality. (~4429 tok)
- `nodes.py` — mypy: allow-untyped-defs (~7583 tok)
- `outcomes.py` — Exception classes and constants handling test outcomes as well as (~2888 tok)
- `pastebin.py` — Submit failure or test session information to a pastebin service. (~1188 tok)
- `pathlib.py` — URL patterns: 1 routes (~10823 tok)
- `py.typed` (~0 tok)
- `pytester_assertions.py` — Helper plugin for pytester; should not be loaded on its own. (~644 tok)
- `pytester.py` — (Disabled by default) support for testing pytest and pytest plugins. (~17826 tok)
- `python_api.py` — mypy: allow-untyped-defs (~9056 tok)
- `python.py` — Python test discovery, setup and run of test functions. (~19644 tok)
- `raises.py` — of: raises, raises, raises, raises + 4 more (~17167 tok)
- `recwarn.py` — Record warnings during test function execution. (~3825 tok)
- `reports.py` — mypy: allow-untyped-defs (~6638 tok)
- `runner.py` — Basic collect and runtest protocol implementations. (~5653 tok)
- `scope.py` — Scope: next_lower, next_higher, from_user (~783 tok)
- `setuponly.py` — pytest_addoption, pytest_fixture_setup, pytest_fixture_post_finalizer, pytest_cmdline_main (~905 tok)
- `setupplan.py` — pytest_addoption, pytest_fixture_setup, pytest_cmdline_main (~339 tok)
- `skipping.py` — Support for skip/xfail functions and markers. (~3089 tok)
- `stash.py` — View: get (~883 tok)
- `stepwise.py` — class: pytest_addoption, pytest_configure, pytest_sessionfinish, last_cache_date + 7 more (~2197 tok)
- `subtests.py` — Builtin plugin that adds subtests support. (~3784 tok)
- `terminal.py` — Terminal reporting of the full testing process. (~18410 tok)
- `terminalprogress.py` — A plugin to register the TerminalProgressPlugin plugin. (~330 tok)
- `threadexception.py` — ThreadExceptionMeta: collect_thread_exception, cleanup, thread_exception_hook, pytest_configure + 3 more (~1416 tok)
- `timing.py` — Indirection for time functions. (~888 tok)
- `tmpdir.py` — Support for providing temporary directories to test functions. (~3579 tok)
- `tracemalloc.py` — tracemalloc_message (~223 tok)
- `unittest.py` — Discover and run std-library "unittest" style tests. (~6996 tok)
- `unraisableexception.py` — UnraisableMeta: gc_collect_harder, collect_unraisable, cleanup, unraisable_hook + 4 more (~1480 tok)
- `warning_types.py` — PytestWarning: simple, format, warn_explicit_for (~1257 tok)
- `warnings.py` — mypy: allow-untyped-defs (~1484 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/_pytest/_code/

- `__init__.py` — Python inspection/code generation API. (~149 tok)
- `code.py` — mypy: allow-untyped-defs (~16036 tok)
- `source.py` — mypy: allow-untyped-defs (~2221 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/_pytest/_io/

- `__init__.py` (~55 tok)
- `pprint.py` — mypy: allow-untyped-defs (~5607 tok)
- `saferepr.py` — SafeRepr: repr, repr_instance, safeformat, saferepr + 1 more (~1167 tok)
- `terminalwriter.py` — Helper functions for writing to terminals and files. (~2570 tok)
- `wcwidth.py` — wcwidth, wcswidth (~369 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/_pytest/_py/

- `__init__.py` (~0 tok)
- `error.py` — create errno-specific classes for IO or os calls. (~993 tok)
- `path.py` — local path implementation. (~14066 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/_pytest/assertion/

- `__init__.py` — Support for presenting detailed information in failing assertions. (~2035 tok)
- `rewrite.py` — .py" for example) we can't bail out based (~13774 tok)
- `truncate.py` — Utilities for truncating assertion output. (~1554 tok)
- `util.py` — Utilities for assertion debugging. (~5875 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/_pytest/config/

- `__init__.py` — Command line options, config-file and conftest.py processing. (~22658 tok)
- `argparsing.py` — mypy: allow-untyped-defs (~5840 tok)
- `compat.py` — URL configuration (~842 tok)
- `exceptions.py` — Declares UsageError (~90 tok)
- `findpaths.py` — URL configuration (~3680 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/_pytest/mark/

- `__init__.py` — Generic mechanism for marking and selecting python functions. (~2820 tok)
- `expression.py` — TokenType: lex, accept, accept, accept + 10 more (~3213 tok)
- `structures.py` — mypy: allow-untyped-defs (~6593 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/_yaml/

- `__init__.py` — This is a stub package designed to roughly emulate the _yaml (~401 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/alembic-1.18.4.dist-info/

- `entry_points.txt` (~12 tok)
- `INSTALLER` (~1 tok)
- `METADATA` (~1925 tok)
- `RECORD` (~2419 tok)
- `REQUESTED` (~0 tok)
- `top_level.txt` (~2 tok)
- `WHEEL` (~25 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/alembic-1.18.4.dist-info/licenses/

- `LICENSE` — Project license (~283 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/alembic/

- `__init__.py` (~27 tok)
- `__main__.py` (~23 tok)
- `command.py` — mypy: allow-untyped-defs, allow-untyped-calls (~7228 tok)
- `config.py` — URL configuration (~9996 tok)
- `context.py` — create proxy functions for (~56 tok)
- `context.pyi` — ### this file stubs are generated by tools/write_pyi.py - do not edit ### (~8675 tok)
- `environment.py` (~13 tok)
- `migration.py` (~12 tok)
- `op.py` — create proxy functions for (~48 tok)
- `op.pyi` — ### this file stubs are generated by tools/write_pyi.py - do not edit ### (~14226 tok)
- `py.typed` (~0 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/alembic/autogenerate/

- `__init__.py` (~156 tok)
- `api.py` — SQLAlchemy: AutogenContext (~6509 tok)
- `render.py` — mypy: allow-untyped-defs, allow-incomplete-defs, allow-untyped-calls (~10649 tok)
- `rewriter.py` — Rewriter: chain, add_column_nullable, add_column_idx, rewrites + 2 more (~2233 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/alembic/autogenerate/compare/

- `__init__.py` (~517 tok)
- `comments.py` — setup (~924 tok)
- `constraints.py` — mypy: allow-untyped-defs, allow-untyped-calls, allow-incomplete-defs (~7974 tok)
- `schema.py` — mypy: allow-untyped-calls (~485 tok)
- `server_defaults.py` — setup (~3084 tok)
- `tables.py` — mypy: allow-untyped-calls (~3032 tok)
- `types.py` — setup (~1145 tok)
- `util.py` — mypy: allow-untyped-defs, allow-incomplete-defs, allow-untyped-calls (~2721 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/alembic/ddl/

- `__init__.py` (~44 tok)
- `_autogen.py` — mypy: allow-untyped-defs, allow-incomplete-defs, allow-untyped-calls (~2650 tok)
- `base.py` — mypy: allow-untyped-defs, allow-incomplete-defs, allow-untyped-calls (~3422 tok)
- `impl.py` — mypy: allow-untyped-defs, allow-incomplete-defs, allow-untyped-calls (~8965 tok)
- `mssql.py` — mypy: allow-untyped-defs, allow-incomplete-defs, allow-untyped-calls (~4971 tok)
- `mysql.py` — mypy: allow-untyped-defs, allow-incomplete-defs, allow-untyped-calls (~5274 tok)
- `oracle.py` — mypy: allow-untyped-defs, allow-incomplete-defs, allow-untyped-calls (~1784 tok)
- `postgresql.py` — mypy: allow-untyped-defs, allow-incomplete-defs, allow-untyped-calls (~8691 tok)
- `sqlite.py` — mypy: allow-untyped-defs, allow-incomplete-defs, allow-untyped-calls (~2291 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/alembic/operations/

- `__init__.py` (~91 tok)
- `base.py` — mypy: allow-untyped-calls (~22410 tok)
- `batch.py` — mypy: allow-untyped-defs, allow-incomplete-defs, allow-untyped-calls (~7700 tok)
- `ops.py` — MigrateOperation: info, reverse, to_diff_tuple, constraint_type + 16 more (~28379 tok)
- `schemaobj.py` — mypy: allow-untyped-defs, allow-incomplete-defs, allow-untyped-calls (~2706 tok)
- `toimpl.py` — mypy: allow-untyped-defs, allow-incomplete-defs, allow-untyped-calls (~2419 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/alembic/runtime/

- `__init__.py` (~0 tok)
- `environment.py` — EnvironmentContext: my_function, is_offline_mode, is_transactional_ddl, requires_connection + 9 more (~12115 tok)
- `migration.py` — mypy: allow-untyped-defs, allow-incomplete-defs, allow-untyped-calls (~13837 tok)
- `plugins.py` — Plugin: remove, add_autogenerate_comparator, populate_autogenerate_priority_dispatch, setup_plugin_from_module (~1631 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/alembic/script/

- `__init__.py` (~29 tok)
- `base.py` — URL configuration (~10486 tok)
- `revision.py` — _CollectRevisionsProtocol: heads, bases (~17804 tok)
- `write_hooks.py` — mypy: allow-untyped-defs, allow-incomplete-defs, allow-untyped-calls (~1534 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/alembic/templates/async/

- `alembic.ini.mako` — A generic, single database configuration. (~1336 tok)
- `env.py` — this is the Alembic Config object, which provides (~683 tok)
- `README` (~16 tok)
- `script.py.mako` (~188 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/alembic/templates/generic/

- `alembic.ini.mako` — A generic, single database configuration. (~1336 tok)
- `env.py` — this is the Alembic Config object, which provides (~601 tok)
- `README` (~11 tok)
- `script.py.mako` (~188 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/alembic/templates/multidb/

- `alembic.ini.mako` — a multi-database configuration. (~1423 tok)
- `env.py` — run_migrations_offline, run_migrations_online (~1209 tok)
- `README` (~162 tok)
- `script.py.mako` (~330 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/alembic/templates/pyproject/

- `alembic.ini.mako` — A generic, single database configuration. (~209 tok)
- `env.py` — this is the Alembic Config object, which provides (~601 tok)
- `pyproject.toml.mako` (~800 tok)
- `README` (~16 tok)
- `script.py.mako` (~188 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/alembic/templates/pyproject_async/

- `alembic.ini.mako` — A generic, single database configuration. (~209 tok)
- `env.py` — this is the Alembic Config object, which provides (~683 tok)
- `pyproject.toml.mako` (~800 tok)
- `README` (~12 tok)
- `script.py.mako` (~188 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/alembic/testing/

- `__init__.py` (~371 tok)
- `assertions.py` — _ErrorContainer: assert_raises, assert_raises_context_ok, assert_raises_message, assert_raises_message_context_ok + 9 more (~1527 tok)
- `env.py` — URL configuration (~3472 tok)
- `fixtures.py` — SQLAlchemy: TestBase (~3409 tok)
- `requirements.py` — SuiteRequirements: schemas, autocommit_isolation, materialized_views, unique_constraint_reflection + 32 more (~1305 tok)
- `schemacompare.py` — SQLAlchemy: CompareTable (~1383 tok)
- `util.py` — testing/util.py (~958 tok)
- `warnings.py` — testing/warnings.py (~238 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/alembic/testing/plugin/

- `__init__.py` (~0 tok)
- `bootstrap.py` (~15 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/alembic/testing/suite/

- `__init__.py` (~83 tok)
- `_autogen_fixtures.py` — SQLAlchemy: ModelOne (~4058 tok)
- `test_autogen_comments.py` — SQLAlchemy: AutogenerateCommentsTest (~1796 tok)
- `test_autogen_computed.py` — SQLAlchemy: AutogenerateComputedTest (~1302 tok)
- `test_autogen_diffs.py` — SQLAlchemy: AlterColumnTest (~2399 tok)
- `test_autogen_fks.py` — SQLAlchemy: AutogenerateForeignKeysTest (~9409 tok)
- `test_autogen_identity.py` — SQLAlchemy: AutogenerateIdentityTest (~1664 tok)
- `test_environment.py` — Tests: proxy_transaction_rollback, proxy_transaction_commit, proxy_transaction_contextmanager_commit, proxy_transaction_contextmanager_rollback + 1... (~3394 tok)
- `test_op.py` — Test against the builders in the op.* module. (~384 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/alembic/util/

- `__init__.py` (~508 tok)
- `compat.py` — mypy: no-warn-unused-ignores (~1089 tok)
- `editor.py` — open_in_editor (~728 tok)
- `exc.py` — Declares CommandError (~284 tok)
- `langhelpers.py` — _ModuleClsMeta: create_module_class_proxy, translate, decorate, rev_id + 13 more (~3762 tok)
- `messaging.py` — write_outstream, status, err, obfuscate_url_pw + 4 more (~942 tok)
- `pyfiles.py` — URL configuration (~1345 tok)
- `sqla_compat.py` — mypy: allow-untyped-defs, allow-incomplete-defs, allow-untyped-calls (~4356 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/annotated_doc-0.0.4.dist-info/

- `entry_points.txt` (~9 tok)
- `INSTALLER` (~1 tok)
- `METADATA` — Declares attributes (~1751 tok)
- `RECORD` (~227 tok)
- `REQUESTED` (~0 tok)
- `WHEEL` (~24 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/annotated_doc-0.0.4.dist-info/licenses/

- `LICENSE` — Project license (~290 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/annotated_doc/

- `__init__.py` (~15 tok)
- `main.py` — Doc: hi (~308 tok)
- `py.typed` (~0 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/annotated_types-0.7.0.dist-info/

- `INSTALLER` (~1 tok)
- `METADATA` — Declares MyClass (~4013 tok)
- `RECORD` (~207 tok)
- `REQUESTED` (~0 tok)
- `WHEEL` (~24 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/annotated_types-0.7.0.dist-info/licenses/

- `LICENSE` — Project license (~289 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/annotated_types/

- `__init__.py` — Declares from (~3949 tok)
- `py.typed` (~0 tok)
- `test_cases.py` — Test file (~1834 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/anyio-4.13.0.dist-info/

- `entry_points.txt` (~10 tok)
- `INSTALLER` (~1 tok)
- `METADATA` (~1203 tok)
- `RECORD` (~1093 tok)
- `REQUESTED` (~0 tok)
- `top_level.txt` (~2 tok)
- `WHEEL` (~25 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/anyio-4.13.0.dist-info/licenses/

- `LICENSE` — Project license (~288 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/anyio/

- `__init__.py` — Declares as (~1763 tok)
- `from_thread.py` — _BlockingAsyncContextManager: run, run_sync, run_async_cm, started + 9 more (~5469 tok)
- `functools.py` — _InitialMissingType: cache_info, cache_parameters, cache_clear, cache_info + 12 more (~3451 tok)
- `lowlevel.py` — View: get, get, get (~1474 tok)
- `py.typed` (~0 tok)
- `pytest_plugin.py` — FreePortFactory: extract_backend_and_options, get_runner, pytest_addoption, pytest_configure + 10 more (~3650 tok)
- `to_interpreter.py` — _Worker: destroy, call, destroy, call + 4 more (~2029 tok)
- `to_process.py` — from: run_sync, send_raw_command, current_default_process_limiter, process_worker (~2800 tok)
- `to_thread.py` — run_sync, current_default_thread_limiter (~770 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/anyio/_backends/

- `__init__.py` (~0 tok)
- `_asyncio.py` — _State: close, get_loop, run, find_root_task + 2 more (~28422 tok)
- `_trio.py` — from: cancel, deadline, deadline, cancel_called + 25 more (~11819 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/anyio/_core/

- `__init__.py` (~0 tok)
- `_asyncio_selector_thread.py` — Selector: start, add_reader, add_writer, remove_reader + 3 more (~1608 tok)
- `_contextmanagers.py` — Declares _SupportsCtxMgr (~2062 tok)
- `_eventloop.py` — because: run, sleep, sleep_forever, sleep_until + 9 more (~1842 tok)
- `_exceptions.py` — BrokenResourceError: iterate_exceptions (~1260 tok)
- `_fileio.py` — from: wrapped, aclose, read, read1 + 35 more (~7333 tok)
- `_resources.py` — aclose_forcefully (~125 tok)
- `_signals.py` — open_signal_receiver (~291 tok)
- `_sockets.py` — URL configuration (~9992 tok)
- `_streams.py` — Declares create_memory_object_stream (~516 tok)
- `_subprocesses.py` — run_process, drain_stream, open_process (~2262 tok)
- `_synchronization.py` — from: set, is_set, wait, statistics + 29 more (~6018 tok)
- `_tasks.py` — _IgnoredTaskStatus: started, cancel, deadline, deadline + 8 more (~1553 tok)
- `_tempfile.py` — TemporaryFile: aclose, rollover, closed, read + 6 more (~5607 tok)
- `_testing.py` — TaskInfo: has_pending_cancellation, get_current_task, get_running_tasks, wait_all_tasks_blocked (~669 tok)
- `_typedattr.py` — TypedAttributeSet: typed_attribute, extra_attributes, extra, extra + 1 more (~717 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/anyio/abc/

- `__init__.py` (~820 tok)
- `_eventloop.py` — AsyncBackend: run, current_token, current_time, cancelled_exception_class + 43 more (~3037 tok)
- `_resources.py` — AsyncResource: aclose (~224 tok)
- `_sockets.py` — SocketAttribute: extra_attributes, from_socket, from_socket, send_fds + 9 more (~3750 tok)
- `_streams.py` — UnreliableObjectReceiveStream: receive, send, send_eof, receive + 5 more (~2138 tok)
- `_subprocesses.py` — Process: wait, terminate, kill, send_signal + 5 more (~591 tok)
- `_tasks.py` — TaskStatus: started, started, started, start_soon + 1 more (~1064 tok)
- `_testing.py` — TestRunner: run_asyncgen_fixture, run_fixture, run_test (~521 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/anyio/streams/

- `__init__.py` (~0 tok)
- `buffered.py` — BufferedByteReceiveStream: aclose, buffer, extra_attributes, feed_data + 6 more (~1790 tok)
- `file.py` — URL configuration (~1266 tok)
- `memory.py` — MemoryObjectStreamStatistics: statistics, receive_nowait, receive, clone + 9 more (~3069 tok)
- `stapled.py` — from: receive, send, send_eof, aclose + 9 more (~1255 tok)
- `text.py` — TextReceiveStream: receive, aclose, extra_attributes, send + 8 more (~1648 tok)
- `tls.py` — from: wrap, unwrap, aclose, receive + 4 more (~4373 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/asyncpg-0.31.0.dist-info/

- `INSTALLER` (~1 tok)
- `METADATA` — Declares library (~1212 tok)
- `RECORD` (~2069 tok)
- `REQUESTED` (~0 tok)
- `top_level.txt` (~2 tok)
- `WHEEL` (~27 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/asyncpg-0.31.0.dist-info/licenses/

- `LICENSE` — Project license (~3112 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/asyncpg/

- `__init__.py` — <see AUTHORS file> (~192 tok)
- `_asyncio_compat.py` — Backports from Python/Lib/asyncio for older Pythons (~753 tok)
- `_version.py` — This file MUST NOT contain anything but the __version__ assignment. (~188 tok)
- `cluster.py` — <see AUTHORS file> (~7202 tok)
- `compat.py` — <see AUTHORS file> (~728 tok)
- `connect_utils.py` — <see AUTHORS file> (~12786 tok)
- `connection.py` — <see AUTHORS file> (~29098 tok)
- `connresource.py` — <see AUTHORS file> (~408 tok)
- `cursor.py` — <see AUTHORS file> (~2710 tok)
- `introspection.py` — <see AUTHORS file> (~2754 tok)
- `pool.py` — <see AUTHORS file> (~12462 tok)
- `prepared_stmt.py` — <see AUTHORS file> (~2877 tok)
- `serverversion.py` — <see AUTHORS file> (~630 tok)
- `transaction.py` — <see AUTHORS file> (~2498 tok)
- `types.py` — <see AUTHORS file> (~1639 tok)
- `utils.py` — <see AUTHORS file> (~442 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/asyncpg/_testbase/

- `__init__.py` — <see AUTHORS file> (~4870 tok)
- `fuzzer.py` — <see AUTHORS file> (~2889 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/asyncpg/exceptions/

- `__init__.py` — DO NOT MODIFY, use tools/generate_exceptions.py to update (~8677 tok)
- `_base.py` — <see AUTHORS file> (~2732 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/asyncpg/pgproto/

- `__init__.pxd` — <see AUTHORS file> (~59 tok)
- `__init__.py` — <see AUTHORS file> (~63 tok)
- `buffer.pxd` — <see AUTHORS file> (~1250 tok)
- `buffer.pxi` (~26 tok)
- `buffer.pyx` — <see AUTHORS file> (~7078 tok)
- `consts.pxi` — <see AUTHORS file> (~78 tok)
- `cpythonx.pxd` — <see AUTHORS file> (~203 tok)
- `debug.pxd` — <see AUTHORS file> (~73 tok)
- `frb.pxd` — <see AUTHORS file> (~336 tok)
- `frb.pyx` — <see AUTHORS file> (~113 tok)
- `hton.pxd` — <see AUTHORS file> (~261 tok)
- `pgproto.cp314-win_amd64.pyd` (~67547 tok)
- `pgproto.pxd` — <see AUTHORS file> (~120 tok)
- `pgproto.pyi` — Declares CodecContext (~115 tok)
- `pgproto.pyx` — <see AUTHORS file> (~347 tok)
- `tohex.pxd` — <see AUTHORS file> (~99 tok)
- `types.py` — <see AUTHORS file> (~3775 tok)
- `uuid.pyx` — Declares char (~2828 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/asyncpg/pgproto/codecs/

- `__init__.pxd` — <see AUTHORS file> (~1678 tok)
- `bits.pyx` — <see AUTHORS file> (~406 tok)
- `bytea.pyx` — <see AUTHORS file> (~275 tok)
- `context.pyx` — <see AUTHORS file> (~174 tok)
- `datetime.pyx` — <see AUTHORS file> (~3541 tok)
- `float.pyx` — <see AUTHORS file> (~284 tok)
- `geometry.pyx` — <see AUTHORS file> (~1288 tok)
- `hstore.pyx` — <see AUTHORS file> (~558 tok)
- `int.pyx` — <see AUTHORS file> (~1246 tok)
- `json.pyx` — <see AUTHORS file> (~403 tok)
- `jsonpath.pyx` — <see AUTHORS file> (~230 tok)
- `misc.pyx` — <see AUTHORS file> (~134 tok)
- `network.pyx` — <see AUTHORS file> (~1082 tok)
- `numeric.pyx` — <see AUTHORS file> (~2862 tok)
- `pg_snapshot.pyx` — <see AUTHORS file> (~501 tok)
- `text.pyx` — <see AUTHORS file> (~418 tok)
- `tid.pyx` — <see AUTHORS file> (~427 tok)
- `uuid.pyx` — <see AUTHORS file> (~236 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/asyncpg/protocol/

- `__init__.py` — <see AUTHORS file> (~106 tok)
- `consts.pxi` — <see AUTHORS file> (~105 tok)
- `coreproto.pxd` — <see AUTHORS file> (~1709 tok)
- `coreproto.pyx` — <see AUTHORS file> (~11264 tok)
- `cpythonx.pxd` — <see AUTHORS file> (~169 tok)
- `encodings.pyx` — <see AUTHORS file> (~453 tok)
- `pgtypes.pxi` — <see AUTHORS file> (~1916 tok)
- `prepared_stmt.pxd` — <see AUTHORS file> (~308 tok)
- `prepared_stmt.pyx` — <see AUTHORS file> (~3582 tok)
- `protocol.cp314-win_amd64.pyd` (~191107 tok)
- `protocol.pxd` — <see AUTHORS file> (~535 tok)
- `protocol.pyi` — Declares ConnectionSettings (~2504 tok)
- `protocol.pyx` — <see AUTHORS file> (~9474 tok)
- `record.cp314-win_amd64.pyd` (~6652 tok)
- `record.pyi` — Declares Record (~206 tok)
- `recordcapi.pxd` — <see AUTHORS file> (~100 tok)
- `scram.pxd` — <see AUTHORS file> (~355 tok)
- `scram.pyx` — <see AUTHORS file> (~3983 tok)
- `settings.pxd` — <see AUTHORS file> (~293 tok)
- `settings.pyx` — <see AUTHORS file> (~1036 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/asyncpg/protocol/codecs/

- `__init__.py` (~0 tok)
- `array.pyx` — <see AUTHORS file> (~8097 tok)
- `base.pxd` — <see AUTHORS file> (~1817 tok)
- `base.pyx` — <see AUTHORS file> (~9436 tok)
- `pgproto.pyx` — <see AUTHORS file> (~4710 tok)
- `range.pyx` — <see AUTHORS file> (~1751 tok)
- `record.pyx` — <see AUTHORS file> (~649 tok)
- `textutils.pyx` — <see AUTHORS file> (~563 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/bcrypt-5.0.0.dist-info/

- `INSTALLER` (~1 tok)
- `LICENSE` — Project license (~2894 tok)
- `METADATA` — Declares signature (~2892 tok)
- `RECORD` (~227 tok)
- `REQUESTED` (~0 tok)
- `top_level.txt` (~2 tok)
- `WHEEL` (~27 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/bcrypt/

- `__init__.py` — you may not use this file except in compliance with the License. (~286 tok)
- `__init__.pyi` (~89 tok)
- `_bcrypt.pyd` (~80556 tok)
- `py.typed` (~0 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/certifi-2026.4.22.dist-info/

- `INSTALLER` (~1 tok)
- `METADATA` (~660 tok)
- `RECORD` (~257 tok)
- `REQUESTED` (~0 tok)
- `top_level.txt` (~2 tok)
- `WHEEL` (~25 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/certifi-2026.4.22.dist-info/licenses/

- `LICENSE` — Project license (~264 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/certifi/

- `__init__.py` (~27 tok)
- `__main__.py` (~70 tok)
- `cacert.pem` — Issuer: CN=COMODO ECC Certification Authority O=COMODO CA Limited (~63638 tok)
- `core.py` — URL patterns: 3 routes (~970 tok)
- `py.typed` (~0 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/cffi-2.0.0.dist-info/

- `entry_points.txt` (~19 tok)
- `INSTALLER` (~1 tok)
- `METADATA` (~701 tok)
- `RECORD` (~662 tok)
- `REQUESTED` (~0 tok)
- `top_level.txt` (~5 tok)
- `WHEEL` (~27 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/cffi-2.0.0.dist-info/licenses/

- `AUTHORS` (~56 tok)
- `LICENSE` — Project license (~300 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/cffi/

- `__init__.py` (~146 tok)
- `_cffi_errors.h` — ifndef CFFI_MESSAGEBOX (~1117 tok)
- `_cffi_include.h` — *******  CPython-specific section  ********* (~4302 tok)
- `_embedding.h` — ** Support code for embedding **** (~5368 tok)
- `_imp_emulation.py` — get_suffixes, find_module, load_dynamic (~846 tok)
- `_shimmed_dist_utils.py` (~638 tok)
- `api.py` — FFI: cdef, are, embedding_api, dlopen + 8 more (~12049 tok)
- `backend_ctypes.py` — CTypesType: cmp, set_ffi, load_library, new_void_type + 1 more (~12130 tok)
- `cffi_opcode.py` — CffiOp: as_c_expr, as_python_bytes, format_four_bytes (~1638 tok)
- `commontypes.py` — resolve_common_type, win_common_types (~802 tok)
- `cparser.py` — specifier: source, replace, replace, replace_keeping_newlines + 2 more (~12798 tok)
- `error.py` — Declares FFIError (~251 tok)
- `ffiplatform.py` — URL configuration (~1024 tok)
- `lock.py` — allocate_lock: acquire (~214 tok)
- `model.py` — type qualifiers (~6228 tok)
- `parse_c_type.h` — Declares char (~1708 tok)
- `pkgconfig.py` — pkg-config, https://www.freedesktop.org/wiki/Software/pkg-config/ integration for cffi (~1250 tok)
- `recompiler.py` — GlobalExpr: as_c_expr, as_python_expr, as_c_expr, as_python_expr + 12 more (~18717 tok)
- `setuptools_ext.py` — URL configuration (~2689 tok)
- `vengine_cpy.py` — DEPRECATED: implementation for ffi.verify() (~12538 tok)
- `vengine_gen.py` — DEPRECATED: implementation for ffi.verify() (~7697 tok)
- `verifier.py` — DEPRECATED: implementation for ffi.verify() (~3195 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/charset_normalizer-3.4.7.dist-info/

- `entry_points.txt` (~17 tok)
- `INSTALLER` (~1 tok)
- `METADATA` (~11108 tok)
- `RECORD` (~602 tok)
- `REQUESTED` (~0 tok)
- `top_level.txt` (~12 tok)
- `WHEEL` (~27 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/charset_normalizer-3.4.7.dist-info/licenses/

- `LICENSE` — Project license (~292 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/charset_normalizer/

- `__init__.py` (~444 tok)
- `__main__.py` (~33 tok)
- `api.py` — from_bytes (~11380 tok)
- `cd.cp314-win_amd64.pyd` (~2851 tok)
- `cd.py` — encoding_unicode_range, unicode_range_languages, encoding_languages, mb_encoding_languages + 5 more (~4463 tok)
- `constant.py` — Contain for each eligible encoding a list of/item bytes SIG/BOM (~12565 tok)
- `legacy.py` — ResultDict: detect (~783 tok)
- `md.cp314-win_amd64.pyd` (~2851 tok)
- `md.py` — CharInfo: final, update, feed_info, reset + 13 more (~8964 tok)
- `models.py` — CharsetMatch: multi_byte_usage, add_submatch, encoding, encoding_aliases + 18 more (~3769 tok)
- `py.typed` (~0 tok)
- `utils.py` — is_accentuated, remove_accent, unicode_range, is_latin + 24 more (~3630 tok)
- `version.py` (~36 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/charset_normalizer/cli/

- `__init__.py` (~42 tok)
- `__main__.py` — URL configuration (~3515 tok)

## silver-travel-risk/backend/.venv/Lib/site-packages/click/

- `__init__.py` (~1294 tok)
- `_compat.py` — URL configuration (~5341 tok)
- `_termui_impl.py` — ProgressBar: render_finish, pct, time_per_iteration, eta + 11 more (~8019 tok)
- `_textwrap.py` — TextWrapper: extra_indent, indent_only (~400 tok)
- `_utils.py` — Declares import (~270 tok)
- `_winconsole.py` — This module is based on the excellent work by Adam Bartoš who (~2419 tok)
- `core.py` — ParameterSource: batch, augment_usage_errors, iter_params_for_processing, sort_key (~38423 tok)
- `decorators.py` — to: pass_context, new_func, pass_obj, new_func + 24 more (~5275 tok)
- `exceptions.py` — ClickException: format_message, show, show, format_message + 4 more (~2844 tok)
- `formatting.py` — Can force a width.  This is used by the test system (~2780 tok)
- `globals.py` — get_current_context, get_current_context, get_current_context, push_context + 2 more (~550 tok)
- `parser.py` — _Option: takes_value, process, process, add_option + 2 more (~5432 tok)
- `py.typed` (~0 tok)
- `shell_completion.py` — CompletionItem: shell_complete, func_name, source_vars, source + 9 more (~5999 tok)
- `termui.py` — hidden_prompt_func, prompt, prompt_func, confirm + 4 more (~8982 tok)

## silver-travel-risk/backend/.venv/include/site/python3.14/greenlet/

- `greenlet.h` — ifndef Py_GREENLETOBJECT_H (~1406 tok)

## silver-travel-risk/backend/app/

- `config.py` — 应用配置 — 从环境变量加载. (~581 tok)
- `main.py` — 银发行程风险裁判系统 — FastAPI 入口. (~2244 tok)

## silver-travel-risk/backend/app/agent/

- `__init__.py` — Agent + MCP 导出 (~480 tok)
- `agent_state.py` — AgentState — LangGraph StateGraph 共享状态定义. (~646 tok)
- `alert_agent.py` — Alert Agent — 行中 Kill Rule 实时告警 + 紧急通知. (~2925 tok)
- `base.py` — Agent 工具基类 — 所有工具遵循统一接口. (~135 tok)
- `langgraph_orchestrator.py` — LangGraph StateGraph 编排器 — 6 节点 + 条件边. (~7491 tok)
- `langgraph_workflow.py` — LangGraph 风险评估工作流 — 4 节点 StateGraph 编排. (~1529 tok)
- `recommend_agent.py` — AI 行程改进建议 Agent — 规则驱动 + 可选 LLM 增强. (~1548 tok)
- `risk_engine_agent.py` — 风险引擎 Agent — 5 阶段流水线 (Phase 0-4), 调试接口. (~691 tok)
- `risk_engine_tool.py` — RiskEngine BaseTool 包装器 — 将 RiskAssessor 适配为工具接口. (~982 tok)
- `safety.py` — Agent 安全控制层 — 文件验证、PII 剥离（含审计日志）、速率限制. (~1178 tok)
- `supervisor_agent.py` — Supervisor Agent — 多 Agent 编排 + ReAct 循环 + 动态决策. (~10175 tok)
- `supervisor_topology.py` — Supervisor 拓扑可视化 — Agent 拓扑图 + 路由决策图 + 失败恢复策略. (~2997 tok)
- `travel_agent.py` — TravelAgent — 全链路行程风险评估编排 Agent。 (~2937 tok)

## silver-travel-risk/backend/app/api/

- `__init__.py` (~199 tok)
- `admin.py` — Admin API — Phase C 灰度: 用量监控 + 准确率验证. (~1320 tok)
- `assess.py` — Assess API - trigger and view risk assessments. (~8739 tok)
- `auth.py` — Auth API — 登录/注册/Token 刷新. (~920 tok)
- `dashboard.py` — Dashboard API：机构/个人/管理员范围的 SaaS 风险汇总入口 `GET /api/dashboard/summary`. (~900 tok)
- `feature_flags.py` — 特性开关 Admin API — 灰度发布运行时控制. (~633 tok)
- `live.py` — Live API — 行中动态风险评估 + 实时推送. (~5877 tok)
- `recommend.py` — AI Agent 推荐 API. (~857 tok)
- `report.py` — Report API. (~2106 tok)
- `upload_input.py` — Upload Input API — 纯文本 & Word 文件上传. (~1381 tok)
- `upload.py` — Upload API. (~1287 tok)

## silver-travel-risk/backend/app/application/assessment/

- `service.py` — Assessment pipeline use cases: legacy/LangGraph/Supervisor orchestration and report persistence (~9000 tok)
- `structured_enrichment.py` — Deterministic enrichment for LLM structured itinerary data before rule-engine scoring (~1800 tok)

## silver-travel-risk/backend/app/application/dashboard/

- `__init__.py` — Dashboard application service entrypoint. (~40 tok)
- `service.py` — Dashboard SaaS 聚合服务：按 ownership scope 汇总组合指标、风险分布、整改/复测事实、权限策略、模板入口和最近线路. (~3600 tok)

## silver-travel-risk/backend/app/application/reporting/

- `__init__.py` — Reporting application services entrypoint. (~30 tok)
- `sri.py` — SRI 报告数据层：按天热力图、管理摘要、基线分层、机构维度对比和组合视图。 (~3000 tok)

## silver-travel-risk/backend/app/cache/

- `__init__.py` — L1/L2/L3 多层缓存体系入口, 导出 CacheManager/CachePolicy/CacheTier/CacheNamespace (~195 tok)
- `__init__.py` — L1/L2/L3 多层缓存体系. (~207 tok)
- `bootstrap.py` — 全局 CacheManager 单例 + init_cache/get_cache/close_cache (~220 tok)
- `bootstrap.py` — 缓存系统 bootstrap — 创建全局 CacheManager 单例. (~235 tok)
- `config.py` — 各命名空间 TTL 策略 + MCP 工具级 TTL 覆盖 (~280 tok)
- `config.py` — 缓存配置 — 每个 CacheNamespace 的 TTL 策略. (~459 tok)
- `l1_memory.py` — L1MemoryCache — TTL + LRU 淘汰 + zlib 压缩 (~520 tok)
- `l1_memory.py` — L1 进程内存缓存 — TTL + LRU 淘汰, 支持压缩. (~1162 tok)
- `l2_redis.py` — L2RedisCache — Redis HASH 存储 + SCAN 清空 (~430 tok)
- `l2_redis.py` — L2 Redis 缓存 — 带 SWR 标记的分布层. (~1254 tok)
- `l3_postgres.py` — L3PostgresCache — cache_store 表 + UPSERT + 过期清理 (~550 tok)
- `l3_postgres.py` — L3 PostgreSQL 持久化缓存 — 用于报告和长生命周期数据. (~1837 tok)
- `manager.py` — CacheManager — L1→L2→L3 级联 + SWR + async refresh (~590 tok)
- `manager.py` — 多层 CacheManager — L1→L2→L3 级联 + SWR + 异步刷新. (~2048 tok)
- `metrics.py` — 缓存指标 — Prometheus Counter/Gauge. (~1349 tok)
- `metrics.py` — 缓存指标 — Prometheus Counter/Gauge. (~1123 tok)
- `policy.py` — CacheEntry, CachePolicy, CacheTier, CacheNamespace 数据模型 (~380 tok)
- `policy.py` — 缓存策略 — CachePolicy, CacheTier, CacheNamespace. (~448 tok)

## silver-travel-risk/backend/app/core/

- `auth.py` — JWT 认证 — Token 签发/验证 + FastAPI 依赖注入. (~689 tok)
- `feature_flags.py` — 特性开关 (Feature Flag) — 灰度发布与 A/B 测试. (~1456 tok)
- `ip_whitelist.py` — IP 白名单中间件 — Phase C 灰度上线 内部 IP 限制. (~975 tok)
- `logging.py` — 结构化日志 — structlog JSON 格式输出 (含 OTel Trace 关联). (~591 tok)
- `rate_limit.py` — 速率限制 — 全局 Limiter 实例, 供路由级装饰器使用. (~55 tok)

## silver-travel-risk/backend/app/data/

- `llm_prompts.py` — LLM 提示词模板 — 从 prompts/ 目录加载，支持版本切换。 (~2445 tok)

## silver-travel-risk/backend/app/events/

- `__init__.py` — Event-Driven Architecture — Redis Streams + WebSocket + FastAPI. (~424 tok)
- `bootstrap.py` — Events Bootstrap — 初始化事件基础设施. (~651 tok)
- `consumer.py` — EventConsumer — Redis Streams Consumer Group. (~1910 tok)
- `publisher.py` — EventPublisher — 向 Redis Streams 发布事件. (~1323 tok)
- `retry.py` — RetryQueue + DeadLetterQueue — 事件重试与死信管理. (~1876 tok)
- `router.py` — WebSocket + Event API 路由. (~985 tok)
- `schemas.py` — Event Schema — 事件驱动架构的核心类型定义. (~2054 tok)
- `websocket_manager.py` — WebSocketManager — 管理 WebSocket 连接, 按 trace_id 推送事件. (~1684 tok)

## silver-travel-risk/backend/app/mcp/

- `__init__.py` — MCP (Model Context Protocol) 工具系统. (~231 tok)
- `cache.py` — MCP Cache — Redis 缓存层. (~502 tok)
- `client.py` — MCP Client — JSON-RPC 2.0 通信层. (~2392 tok)
- `config.py` — MCP Server 配置 — 三个 MCP server 的连接参数和启动命令. (~904 tok)
- `manager.py` — MCP Manager — 一键初始化完整 MCP 栈. (~1271 tok)
- `registry.py` — MCP Tool Registry — 桥接 MCP tools → BaseTool 接口. (~987 tok)
- `router.py` — MCP Router — 路由层. (~2479 tok)
- `schemas.py` — MCP Tool 结构化的输入/输出 Schema — Pydantic 模型. (~792 tok)

## silver-travel-risk/backend/app/mcp/tools/

- `__init__.py` — MCP 业务工具 — 基于 MCPRouter 的高层封装. (~178 tok)
- `altitude.py` — get_altitude — 查询指定经纬度的海拔高度. (~1084 tok)
- `hospital.py` — find_nearest_hospital — 查询指定经纬度附近的医院. (~1882 tok)
- `weather.py` — get_weather_history — 查询指定日期和位置的天气历史. (~2158 tok)

## silver-travel-risk/backend/app/models/

- `__init__.py` (~26 tok)
- `audit.py` — PII 审计日志 SQLAlchemy 模型 — 记录每次脱敏操作的细节. (~397 tok)
- `itinerary.py` — 行程 SQLAlchemy 模型 — 健康数据列使用 AES-256-GCM 透明加密. (~635 tok)
- `live_snapshot.py` — 行中快照 SQLAlchemy 模型 — 持久化 RiskSnapshot 到 PostgreSQL. (~872 tok)
- `rag.py` — RAG 知识库 SQLAlchemy 模型 — 文档分块、向量存储、案例检索. (~1217 tok)
- `remediation.py` — 整改留痕 SQLAlchemy 模型：记录整改状态、复测状态、证据链接和归属字段. (~520 tok)
- `report_artifact.py` — 报告导出 artifact SQLAlchemy 模型：持久化 reportId、tenant/agency/user scope、storage key、URL、checksum 和 metadata_json. (~500 tok)
- `user.py` — 用户 SQLAlchemy 模型 — 认证与授权. (~219 tok)

## silver-travel-risk/backend/app/observability/

- `__init__.py` — 银发行程风险裁判系统 — OpenTelemetry 可观测体系. (~518 tok)
- `dashscope_monitor.py` — DashScope 用量监控 — Phase C 灰度上线. (~1042 tok)
- `instrumentation.py` — 自动检测 — FastAPI, SQLAlchemy, Redis, httpx, logging. (~607 tok)
- `langgraph_tracer.py` — LangGraph 节点追踪 — 每个 StateGraph 节点自动创建一个 OTel Span. (~1483 tok)
- `mcp_tracer.py` — MCP 工具调用追踪 — OTel Span 包装器. (~1113 tok)
- `metrics.py` — 业务指标 — Prometheus Histogram/Counter/Gauge. (~1728 tok)
- `otel.py` — OpenTelemetry SDK 初始化 — TracerProvider + MeterProvider + OTLP 导出. (~1469 tok)

## silver-travel-risk/backend/app/rag/

- `__init__.py` — RAG 知识库系统 — 分块 / 嵌入 / 检索 / 重排序. (~11 tok)
- `benchmark.py` — RAG 检索质量基准测试 — Recall@K, MRR, NDCG. (~1656 tok)
- `pipeline.py` — RAG 索引构建流水线 — 从 YAML/文本 到 pgvector. (~1225 tok)
- `retrieval_pipeline.py` — RAG 检索流水线 — 混合检索 + 重排序 → Top-K 结构化结果. (~1474 tok)

## silver-travel-risk/backend/app/rag/chunker/

- `__init__.py` — 文本分块模块. (~49 tok)
- `base.py` — 分块抽象基类. (~456 tok)
- `rule_chunker.py` — 规则分块器 — 将 rules.yaml 条目转为语义化 Chunk. (~2473 tok)

## silver-travel-risk/backend/app/rag/embedder/

- `__init__.py` — 嵌入生成模块. (~51 tok)
- `base.py` — 嵌入生成抽象基类. (~147 tok)
- `dashscope_embedder.py` — DashScope 文本嵌入 — 通过 OpenAI 兼容 SDK 调用. (~502 tok)

## silver-travel-risk/backend/app/rag/reranker/

- `__init__.py` — 重排序模块. (~48 tok)
- `base.py` — 重排序抽象基类. (~116 tok)
- `cross_encoder.py` — LLM Cross-Encoder 重排序 — 用 Qwen 做逐条相关性打分. (~790 tok)

## silver-travel-risk/backend/app/rag/retriever/

- `__init__.py` — 检索模块. (~108 tok)
- `base.py` — 检索抽象基类. (~265 tok)
- `bm25_retriever.py` — BM25 关键词检索器 — 纯 Python 实现，适合规则库规模. (~1305 tok)
- `hybrid_retriever.py` — 混合检索器 — 向量 + BM25 融合 (RRF). (~832 tok)
- `vector_retriever.py` — pgvector 向量检索器 — 余弦相似度 Top-K. (~697 tok)

## silver-travel-risk/backend/app/schemas/

- `input_schema.py` — Upload input schemas — text / Word file → unified response. (~192 tok)

## silver-travel-risk/backend/app/services/

- `accuracy_validator.py` — 准确率验证引擎 — Phase C 灰度上线. (~784 tok)
- `llm_extractor.py` — LLM 结构化提取服务 -- raw_text -> structured_data. (~3308 tok)
- `word_parser.py` — Word 文档解析服务 — .docx / .doc → 纯文本. (~1084 tok)

## silver-travel-risk/backend/data/

- `agent_config.yaml` — Agent 编排配置 (~466 tok)
- `golden_dataset.json` (~848 tok)
- `mcp_config.yaml` — MCP Server 连接参数 + 重试/缓存/降级策略 (~470 tok)
- `mcp_config.yaml` — MCP (Model Context Protocol) 配置 (~360 tok)
- `rules.yaml` — 银发行程风险规则库 V2 扩展版 — 10 kill + 76 dimension + 12 stacking + fix_suggestions (~11200 tok)

## silver-travel-risk/backend/data/fallback/

- `find_nearest_hospital.json` (~92 tok)
- `get_altitude.json` (~31 tok)
- `get_weather_history.json` (~55 tok)

## silver-travel-risk/backend/docs/

- `cache-topology.md` — 缓存拓扑文档 — Silver Travel Risk (~1036 tok)

## silver-travel-risk/backend/migrations/versions/

- `001_initial_schema.py` — Initial schema — itineraries + risk_reports (AES-256-GCM 加密) (~766 tok)
- `002_rag_tables.py` — RAG 知识库表 — 文档分块 + 向量存储 + 案例向量 (~1016 tok)
- `003_users.py` — Add users table for JWT authentication (~293 tok)
- `004_owner_constraints.py` — Add ownership columns to user-scoped data and create live_snapshots if needed. (~1600 tok)
- `005_remediation_records.py` — Add remediation_records table and indexes for整改闭环/复测事实聚合. (~920 tok)
- `006_report_artifacts.py` — Add report_artifacts table with scope, storage metadata, checksum, soft delete and report/scope indexes. (~900 tok)
- `007_align_model_schema.py` — Align SQLAlchemy metadata with Alembic history: PII audit logs, RAG vector dimension/nullability, timestamp nullability, comments and duplicate unique constraint cleanup. (~1400 tok)

## silver-travel-risk/backend/observability/

- `grafana-dashboards.yml` — Grafana Dashboard 自动加载 (~90 tok)
- `grafana-datasources.yml` — Grafana 数据源自动配置 (~122 tok)
- `loki-config.yaml` — Loki 配置 — 日志聚合 (~173 tok)
- `prometheus.yml` — Prometheus 抓取配置 (~178 tok)
- `promtail-config.yaml` — Promtail — Docker 日志采集 → Loki (~372 tok)

## silver-travel-risk/backend/observability/collector/

- `otel-collector-config.yaml` — OTel Collector — 接收 OTLP → 导出到 Jaeger + Prometheus (~305 tok)

## silver-travel-risk/backend/observability/dashboards/

- `agent-execution-timeline.json` (~1939 tok)
- `fastapi-overview.json` (~2610 tok)
- `latency-breakdown.json` (~2146 tok)
- `mcp-infrastructure.json` (~1891 tok)
- `slo-dashboard.json` (~1342 tok)
- `token-usage.json` (~1433 tok)

## silver-travel-risk/backend/tests/

- `conftest.py` — pytest 全局配置和共享 fixtures. (~1748 tok)
- `test_agent_state.py` — AgentState 状态机单元测试. (~1353 tok)
- `test_api_errors.py` — HTTP 集成测试 — 错误处理一致性. (~671 tok)
- `test_api_infrastructure.py` — HTTP 集成测试 — 基础设施端点 (health, ready, observability). (~236 tok)
- `test_api_upload.py` — HTTP 集成测试 — 上传 API 路由. (~547 tok)
- `test_cache.py` — 多层缓存体系 — 单元测试. (~3449 tok)
- `test_dashboard_service.py` — Dashboard SaaS 聚合服务单测：验证机构范围汇总和空个人范围. (~1000 tok)
- `test_events.py` — Events 事件系统单元测试 — schemas + publisher. (~3381 tok)
- `test_integration.py` — 前后端联调集成测试 — Schema 一致性 + 全流水线 + Mock 场景. (~5024 tok)
- `test_langgraph_orchestrator.py` — LangGraph Orchestrator 单元测试 — 6 节点 StateGraph + 条件边 (~3719 tok)
- `test_mcp.py` — MCP 工具系统单元测试 — altitude fallback, registry, config. (~2428 tok)
- `test_phase_c_grayscale.py` — Phase C 灰度上线 — 单元测试. (~1687 tok)
- `test_prompt_regression.py` — Prompt 回归测试 — v2 prompt 升级验收. (~2954 tok)
- `test_report_artifacts.py` — Report artifact API 单测：验证创建强制认证 owner、report/scope 查询过滤、下载信息不泄露 credentials. (~900 tok)
- `test_sri_profile.py` — SRI 报告数据层单测：按天热力图和无日程回退路径. (~900 tok)
- `test_supervisor_agent.py` — SupervisorAgent 决策逻辑单元测试. (~4187 tok)
- `test_supervisor_integration.py` — SupervisorAgent 集成测试 — 决策逻辑 + 降级路径 + ReAct 循环. (~4704 tok)
- `test_upload_input.py` — Integration tests — POST /api/upload-input. (~2392 tok)

## silver-travel-risk/backend/tests/test_rag/

- `__init__.py` (~0 tok)
- `test_chunker.py` — 规则分块器单元测试 — 纯 Python，无 DB 依赖. (~1391 tok)
- `test_pipeline.py` — RAG 流水线测试 — 纯逻辑，无 DB 依赖. (~1242 tok)
- `test_retriever_embedder.py` — RAG 检索器/嵌入器单元测试 — 测试纯 Python 逻辑 (不依赖数据库). (~1698 tok)

## silver-travel-risk/frontend/

- `.env.example` — 前端本地交付冒烟环境变量示例：NEXT_PUBLIC_API_URL、local artifact storage、S3/MinIO E2E 占位 (~300 tok)
- `Dockerfile.prod` — ── 银发行程风险裁判系统 — 前端生产镜像 ────────────────── (~256 tok)
- `package.json` — 前端脚本与依赖；包含 `typecheck`、`artifacts:e2e:s3` 和 `visual:pptx` 验证入口. (~520 tok)
- `vitest.config.ts` — /*.{test,spec}.{ts,tsx}"], (~436 tok)

## silver-travel-risk/frontend/e2e/

- `golden-path.spec.ts` — 核心链路 E2E：上传 → 评估 → 报告，报告断言已同步为中文标题和五维风险仪表盘。 (~1660 tok)
- `phase5-p1-screenshots.spec.ts` — 银发护航展示层桌面截图脚本：覆盖 `/executive-dashboard`、`/risk-heatmap`、`/benchmark`、`/government`、`/insurance`、`/investor`、`/sri-scorecard`、`/five-dimension-dashboard`、`/emergency-response`、`/report` 的 1920/1440 截图，并验证中文 KPI/热力图/保险 hover/focus 面板和核心报告导出页。 (~1800 tok)

## silver-travel-risk/frontend/public/

- `growth-hero.png` — Phase 4 传播层首页 Hero 本地位图视觉资产，表现风险识别、保障缺口、政策复核和报告交付链路。 (~binary)
- `manifest.json` (~117 tok)
- `sw.js` — Service Worker — 缓存关键静态资源, 离线提示 (~372 tok)

## silver-travel-risk/frontend/docs/

- `three-layer-design-system.md` — 银发护航三层产品架构与设计系统说明，定义核心层、展示层、传播层路由、品牌、色彩、组件复用和验收规则。 (~1600 tok)

## silver-travel-risk/frontend/src/app/

- `benchmark/page.tsx` — 银发护航展示层“基准对标”页，展示目的地成熟度、银发服务能力、2021-2025 趋势和演示数据边界。 (~260 tok)
- `agent/demo/page.tsx` — 核心层 Agent 演示追踪页，保留 `/agent/demo` 兼容路由，展示解析、规则裁判、报告草稿和人工复核轨迹，明确示例/内部参考/待复核边界。 (~520 tok)
- `assess/page.tsx` — 核心层风险评估流程页，展示基础校验、规则裁判、人工复核、报告生成步骤、五维评分预览和评估队列。 (~900 tok)
- `assess/demo/page.tsx` — 核心层演示评估页，保留 `/assess/demo` 兼容路由，使用示例数据展示规则评估、保障缺口和待复核结论。 (~520 tok)
- `book-demo/page.tsx` — 传播层“预约演示”页，提供静态前端表单、合作类型、关注场景和提交状态，不连接真实客户关系管理系统或邮件服务。 (~420 tok)
- `cases/page.tsx` — 传播层“案例与成果”页，展示脱敏样例、演示案例、内部参考、交付前后对比和样例报告入口，不暗示真实客户背书。 (~700 tok)
- `client/reports/page.tsx` — 核心层客户报告访问页，展示授权状态、报告版本、访问状态和交付边界，不接真实对象存储权限。 (~620 tok)
- `dashboard/page.tsx` — Dashboard 路由，复用 AuthGate + RiskWorkbench. (~70 tok)
- `dashboard/templates/page.tsx` — Dashboard 模板配置入口页：承接整改主题、复测闸门和报告输出模板分区. (~620 tok)
- `data-upload/page.tsx` — `/data-upload` 兼容别名，重定向到核心层 `/upload`。 (~30 tok)
- `emergency-response/page.tsx` — 银发护航展示层“应急联动”页，复用 GovernanceTimeline 展示升级梯队、响应阈值、责任矩阵和证据留存。 (~90 tok)
- `executive-dashboard/page.tsx` — 银发护航展示层“管理层风险总览”页，展示品牌、SRI™、关键指标、管理结论和证据/责任/决策登记表。 (~900 tok)
- `five-dimension-dashboard/page.tsx` — 银发护航展示层“五维风险模型”页，按体力、医疗、尊严、责任、体验展示 score/severity/driver/control gap/action。 (~420 tok)
- `government/page.tsx` — 银发护航展示层“治理监管”页，展示政策占位免责声明、治理关键词和政策引用/法务复核矩阵。 (~520 tok)
- `insights/page.tsx` — 传播层“洞察与白皮书”页，展示行业洞察、白皮书样例、Benchmark 专题、风险趋势和政策解读，并明确演示样例/内部参考/待正式发布状态。 (~700 tok)
- `insurance/page.tsx` — 银发护航展示层“保险协同”页，展示保障缺口矩阵、hover/focus 案例说明和触发/免责/证据/残余责任表。 (~520 tok)
- `investor/page.tsx` — Phase 3 Investor Dashboard 静态入口页，展示投资人视角风险质量和增长/赔付暴露. (~600 tok)
- `layout.tsx` — 全局 Next shell，品牌统一为银发护航；桌面导航以传播层首页/解决方案/场景/洞察/案例/报价/预约为主，并保留展示中心与核心工作台入口。 (~900 tok)
- `page.tsx` — 传播层首页，公开获客入口，展示行业问题、产品能力、三层体系、五维方法论、适用对象和 CTA；真实工作台保留在 `/workspace`。 (~1000 tok)
- `pricing/page.tsx` — 传播层“报价与合作”页，三档报价为 ¥98,000、¥280,000、¥680,000+，展示交付物、边界和合作路径，不连接真实支付或合同系统。 (~700 tok)
- `report/page.tsx` — 核心层报告生成与导出页，展示复核、导出语言选择、报告队列和交付边界；展示层报告中心保留在 `/report-center`。 (~850 tok)
- `report-center/page.tsx` — 展示层报告中心入口，复用 ReportCenterShowcase，集中展示报告目录、关键发现、导出语言和交付路线图。 (~80 tok)
- `report/demo/page.tsx` — 核心层演示报告导出页，保留 `/report/demo` 兼容路由，展示中文/英文/中英双语报告卡片和样例导出边界。 (~520 tok)
- `report/ReportPptExportButton.tsx` — `/report` 客户端 PPTX 导出与最近 artifact 列表控件；支持文件名定制、生成中/完成 toast、blob 下载、artifact URL 展示、列表刷新和下载回放. (~1700 tok)
- `risk-heatmap/page.tsx` — 银发护航展示层“风险热力图”页，展示概率 x 影响矩阵、重点风险清单和证据/责任/控制/决策说明。 (~220 tok)
- `scenarios/page.tsx` — 传播层“行业场景”页，覆盖跨境银发旅游、高龄团队游、医疗可达、保险缺口、应急联动、政策签证风险。 (~760 tok)
- `solutions/page.tsx` — 传播层“解决方案”页，面向企业、保险、政府和银发旅游运营风控展示痛点、解决方式、交付物、适用客户和试点路径。 (~760 tok)
- `sri-scorecard/page.tsx` — 中文 SRI™ 评分卡原型页，展示 A/C/M/E/H/T/I 权重公式、总分、风险等级条和通过/条件通过/暂缓/不通过决策建议。 (~700 tok)
- `upload/page.tsx` — 核心层数据上传工作台，展示 CSV/XLSX/XLS 导入、字段识别、数据复核、最近上传任务和授权/脱敏边界。 (~850 tok)
- `workspace/page.tsx` — 核心层主工作台，展示待处理任务、评估中行程、可交付报告、高风险预警、工作流和快捷入口。 (~900 tok)

## silver-travel-risk/frontend/src/app/api/report/artifacts/

- `route.ts` — 报告 artifact 列表 API；读取 metadata repository，按当前用户/reportId/limit 返回最近导出记录和 auth source. (~500 tok)

## silver-travel-risk/frontend/src/app/api/report/artifacts/[...key]/

- `route.ts` — 报告 artifact 回放下载 API；按 storage key 读取 provider 中的 PPTX bytes 和 metadata，检查 artifact record 用户边界，并返回原文件名/checksum/template/pageCount headers. (~750 tok)

## silver-travel-risk/frontend/src/app/api/report/pptx/

- `route.ts` — Phase 4 PPTX 服务端导出 API；POST 接收 report template + generated report data，GET 支持可定制文件名的浏览器下载。内置 executive advisory theme tokens 和 cover/summary/scorecard/matrix/heatmap/timeline/checklist/benchmark/appendix renderer helpers，并持久化 artifact、返回 storage key/URL/checksum/metadata headers. (~7600 tok)
- `route.test.ts` — Phase 4 PPTX route handler 测试，验证有效 payload 返回 PPTX/ZIP 字节、artifact headers 和回放 URL，并拒绝无效 payload. (~900 tok)

## silver-travel-risk/frontend/src/features/report/

- `ReportView.tsx` — 报告详情主视图，接入 PDF/HTML 导出、SRI 热力图面板和报告导出语言卡片；可见文案已中文化，保留既有 report hook/API 字段。 (~2800 tok)
- `SRIHeatmapPanel.tsx` — SRI 咨询式热力图与管理摘要面板. (~1800 tok)

## silver-travel-risk/frontend/src/features/dashboard/

- `DashboardView.tsx` — Dashboard 场景主视图：保留原工作台，并在底部追加 Phase 3 企业风险咨询层（SRI、Top risks、热力图、benchmark、保险、旅程生命周期）. (~7200 tok)
- `useDashboard.ts` — Dashboard summary hook：调用 `getDashboardSummary` 并管理 loading/error/data 状态. (~500 tok)
- `index.ts` — Dashboard feature barrel export. (~40 tok)

## silver-travel-risk/frontend/src/app/live/[id]/

- `page.tsx` — LiveAssessmentPage (~42 tok)

## silver-travel-risk/frontend/src/components/

- `AlertBanner.tsx` — AlertBanner (~764 tok)
- `BenchmarkTable.tsx` — Phase 3 国家成熟度对标表格组件，内部按 average_readiness 计算最高成熟度市场. (~720 tok)
- `dashboardLabels.ts` — Phase 3 Dashboard 展示层中文 label 映射 helper，集中 baseline、market、heatmap、insurance 文案翻译. (~520 tok)
- `ExecutiveSummary.tsx` — Phase 3 企业级 Dashboard 摘要组件，展示 SRI 总分、峰值暴露、基准偏离和 Top 5 risks. (~900 tok)
- `FileUpload.tsx` — ALLOWED_EXTS (~2664 tok)
- `InsuranceExposureMatrix.tsx` — Phase 3 保险与责任暴露矩阵组件，按 severity 展示承保关注点. (~650 tok)
- `JourneyLifecycleMap.tsx` — Phase 3 旅程生命周期风险闭环图组件，展示准入、售前、行中、收尾、复盘阶段. (~560 tok)
- `LiveRiskView.tsx` — Field (~4332 tok)
- `MobileNav.tsx` — 移动端传播层导航，链接首页、方案、场景、报价、预约和核心工作台。 (~850 tok)
- `ProcessingStatus.tsx` — STEPS (~566 tok)
- `RealtimeAgentTraceView.tsx` — 事件流展示面板 (~931 tok)
- `RiskHeatmap.tsx` — Phase 3 SRI 按天和五维度风险热力图组件. (~760 tok)
- `RiskMatrix.tsx` — Phase 3 Top 5 残余风险矩阵组件，导出 `RiskMatrixItem` 类型，UI 标注相对指数. (~760 tok)
- `RiskRadar.tsx` — Phase 3 Recharts 五维风险雷达组件，不新增图表依赖. (~520 tok)
- `SupervisorDecisionPanel.tsx` — ACTION_ICONS (~1160 tok)
- `TextInputPanel.tsx` — TextInputPanel (~988 tok)
- `WordUploadPanel.tsx` — formatSize (~1878 tok)

## silver-travel-risk/frontend/src/components/domestic-routes/

- `DomesticRouteAssessmentButton.tsx` — 国内热门路线一键真实评估按钮：将静态路线样本转文本、调用现有 uploadAndAssess、显示生成状态并跳转 `/report/{itinerary_id}`。 (~1100 tok)

## silver-travel-risk/frontend/src/components/common/

- `ComplianceStatusBadge.tsx` — 统一合规/法务/保险复核状态徽标，消费 `COMPLIANCE_STATUS_META`. (~180 tok)
- `DataStatusBadge.tsx` — 统一数据状态徽标，展示 mock/internal reference/placeholder/client provided 等状态. (~170 tok)
- `SourceDisclosurePanel.tsx` — 页面级数据来源、口径和复核边界说明面板，组合 DataStatusBadge 与 ComplianceStatusBadge. (~360 tok)

## silver-travel-risk/frontend/src/components/core/

- `CoreLayer.tsx` — 核心层共享页面壳、KPI 卡片、面板、工作流步骤条和快捷操作组件，服务 `/workspace`、`/upload`、`/assess`、`/report` 和 demo 路由。 (~1500 tok)

## silver-travel-risk/frontend/src/components/growth/

- `GrowthLayer.tsx` — 传播层共享组件，包含 GrowthShell/Hero/Section/CTA、方案/场景/洞察/案例/报价卡、方法论区块、预约静态表单和边界提示。 (~3200 tok)

## silver-travel-risk/frontend/src/components/prototype/

- `BenchmarkTable.tsx` — 银发护航展示层基准对标宽表组件，展示多市场多指标评分、2021-2025 趋势和中文管理解释。 (~650 tok)
- `GovernanceTimeline.tsx` — 应急联动时间线/责任矩阵组件，展示响应阈值、现场责任人、医疗协作、保险联络、政府或领事升级和证据留存。 (~500 tok)
- `HeatmapGrid.tsx` — 概率 x 影响风险热力图组件，风险卡 hover/focus 展示风险驱动、证据要求、责任人、控制动作和决策状态。 (~950 tok)
- `InsightPanel.tsx` — 右侧三项关键洞察面板，展示责任人和通过/条件通过/暂缓/不通过决策。 (~220 tok)
- `InsuranceMatrix.tsx` — 保险协同矩阵组件，hover/focus 展示案例说明、残余责任和建议动作。 (~760 tok)
- `KpiCard.tsx` — 指标卡片组件，hover/focus 展示指标定义、风险含义、证据要求和建议动作。 (~600 tok)
- `PrototypeShell.tsx` — 银发护航展示层页面 shell，包含深海军蓝背景、展示层标识、页面标题和管理结论侧栏；全局导航由 layout 提供。 (~900 tok)
- `ReportCenterShowcase.tsx` — 中文报告中心展示组件，集中呈现报告预览、目录、关键发现、三语导出卡片和交付路线图。 (~1100 tok)
- `RiskBadge.tsx` — 风险等级和决策徽标组件，将 LOW/MODERATE/HIGH/SEVERE/CRITICAL 与 Go/Conditional Go/Hold/No-Go 映射为中文标签。 (~360 tok)

## silver-travel-risk/frontend/src/components/__tests__/

- `AssessmentView.test.tsx` — skeletons (~816 tok)
- `FileUpload.test.tsx` — getFileInput (~1182 tok)
- `LiveRiskView.test.tsx` — Mock useParams from next/navigation (already global-mocked, but we need "id") (~786 tok)
- `MobileNav.test.tsx` — mocks (~806 tok)
- `Phase3DashboardComponents.test.tsx` — Phase 3 Dashboard 组件最小回归测试：ExecutiveSummary 基准持平、Benchmark leader、RiskMatrix 相对指数文案. (~780 tok)
- `ProcessingStatus.test.tsx` — progress (~600 tok)
- `RealtimeAgentTraceView.test.tsx` — Mock the useAgentEvents hook (~1195 tok)
- `ReportView.test.tsx` — skeletons (~1078 tok)
- `RiskWorkbench.test.tsx` — Dashboard 兼容壳测试：验证机构组合视图和上传区域. (~500 tok)
- `SupervisorDecisionPanel.test.tsx` — decisions (~896 tok)
- `TextInputPanel.test.tsx` — onParsed (~983 tok)
- `WordUploadPanel.test.tsx` — onParsed (~1501 tok)

## silver-travel-risk/frontend/src/data/

- `benchmark-history.json` — Phase 5 Benchmark 2021-2025 多国多指标历史矩阵 fixture，包含 6 国趋势解读和保险/医疗转运/监管等对比指标。 (~1600 tok)
- `benchmark-markets.json` — Phase 1 cross-market senior-travel readiness benchmark fixture used by frontend benchmark model utilities. (~220 tok)
- `domestic-route-test-scenarios.ts` — 国内热门路线实测样本 v0.1，集中定义 R01-R08、五维风险、测试重点、边界声明和报告语言选项。 (~3000 tok)
- `insurance-exposures.json` — Phase 1 insurance and liability exposure fixture used by frontend insurance model utilities. (~260 tok)
- `pilot-trip-samples.ts` — ¥280,000 试点样本 placeholder/schema 配置，包含 sample/source/verification/data status 和建议控制项. (~900 tok)
- `sri-baselines.json` — Phase 1 SRI baseline segments and heatmap bands used by frontend SRI model utilities. (~420 tok)
- `silvershield-prototype.ts` — 银发护航展示层演示数据，集中定义指标、SRI™ 因子、热力图风险、五维风险、基准对标、保险协同、政策引用、应急响应和报告目录。 (~3600 tok)

## silver-travel-risk/frontend/src/hooks/

- `useUpload.ts` — Exports useUpload (~631 tok)

## silver-travel-risk/frontend/src/lib/

- `api.ts` — API client：上传、线路、评估、报告、PDF 导出和 Dashboard summary. (~2300 tok)
- `artifact-storage.ts` — 前端服务端报告 artifact storage provider + metadata repository；支持 local、S3、MinIO 配置，默认 local 写对象、`.metadata.json` 和 JSON index，可替换为真实对象存储. (~2200 tok)
- `benchmark.ts` — Phase 1 pure benchmark model builder: imports benchmark JSON and returns fresh `Benchmarking` structures with computed readiness averages. (~700 tok)
- `domestic-route-to-itinerary-text.ts` — 国内路线样本转真实评估输入 helper，生成可上传行程文本、默认年龄段和演示健康风险标签。 (~850 tok)
- `insurance.ts` — Phase 1 pure insurance-liability model builder: imports exposure JSON and derives deterministic severity from typed route risk inputs. (~850 tok)
- `report-auth-context.ts` — Next report export 用户上下文解析 helper；优先验证 HS256 Bearer JWT，缺少密钥/token 时降级为 header-fallback/development/anonymous 并标记 source. (~800 tok)
- `sri.ts` — Phase 1 pure SRI model builder: imports baseline JSON and returns stable `SRIProfile` heatmap, baseline and agency comparison structures. (~2600 tok)
- `types.ts` — Exports RiskLevel, ProcessingStatus, UploadStatus, Itinerary, SRIProfile, DashboardSummary + more. (~3200 tok)
- `useAgentEvents.ts` — 流水线步骤定义 (~2083 tok)

## silver-travel-risk/frontend/scripts/

- `artifacts-e2e-minio-local.mjs` — 本地 MinIO artifact E2E 包装脚本：启动 compose 测试 MinIO、创建 bucket、调用 S3-compatible E2E 并清理容器. (~650 tok)
- `artifacts-e2e-s3.mjs` — 真实/本地 S3-compatible artifact E2E 脚本：需要 ARTIFACT_E2E_ENABLED=true，自动读取项目和前端 `.env.local`，上传小对象、校验 HEAD/GET/checksum/contentType/size、生成 signed URL、清理并确认删除，缺配置时安全跳过. (~1700 tok)
- `pptx-visual-regression.mjs` — 可选 PPTX slide PNG 视觉回归脚本；支持 SOFFICE_PATH/SOFFICE_BIN、跨平台路径探测、Windows soffice.com + 临时 profile、smoke/baseline/strict 模式、byte-level threshold 和 diff artifact 输出. (~2000 tok)
- `phase4-growth-verify.mjs` — Phase 4 传播层定向验收脚本；覆盖 `/`、`/solutions`、`/scenarios`、`/insights`、`/cases`、`/pricing`、`/book-demo` 的 1440/1920 截图、CTA href、中文关键文案、边界声明、无横向溢出和 `/book-demo` 静态表单反馈；使用截图专用 CSS 避免 sticky header 和环境浮层污染 fullPage 截图. (~1500 tok)

## silver-travel-risk/frontend/test-baselines/

- `pptx-visual/phase4-report-preview.png` — 已审查的 PPTX visual strict baseline；当前 LibreOffice 批量转换输出为单张汇总 PNG，CI strict diff 以此为稳定基线. (~binary)

## silver-travel-risk/frontend/src/lib/__tests__/

- `artifact-storage.test.ts` — Artifact storage 单测：覆盖 local artifact + metadata index 持久化、backend metadata fallback、S3 缺失凭证错误、MinIO path-style 配置. (~760 tok)
- `benchmark.test.ts` — Phase 1 benchmark JSON import and pure builder stability tests. (~450 tok)
- `insurance.test.ts` — Phase 1 insurance JSON import, deterministic severity and fresh-return tests. (~480 tok)
- `ppt-generator.test.ts` — Phase 4 PPT generator metadata contract test，验证 server renderer endpoint 和 pageCount. (~320 tok)
- `report-auth-context.test.ts` — Report artifact auth context 单测：生产 JWT_SECRET 缺失 fail fast、header fallback 标记 source. (~360 tok)
- `sri.test.ts` — Phase 1 SRI JSON import, heatmap band and fresh-return stability tests. (~650 tok)

## silver-travel-risk/docs/

- `artifacts-s3-e2e.md` — Artifact S3/MinIO 手动 E2E、本地 MinIO 标准命令验证、真实对象存储 secrets 策略、隔离 pgvector 测试库、Alembic 验证、Vitest/typecheck 和 PPTX visual smoke/baseline/strict 策略说明. (~1800 tok)

## silver-travel-risk/frontend/src/services/

- `agent.service.ts` — 获取 Agent 执行追踪。 (~941 tok)
- `dashboard.service.ts` — Dashboard summary service wrapper for feature-layer consumption. (~120 tok)

## silver-travel-risk/frontend/src/services/__tests__/

- `agent.service.test.ts` — API routes: GET (8 endpoints) (~1293 tok)

## silver-travel-risk/frontend/src/tests/

- `setup.storage.ts` — Pre-setup: localStorage must exist before MSW imports CookieStore (~183 tok)
- `setup.ts` — Declares IntersectionObserverMock (~632 tok)

## silver-travel-risk/scripts/

- `create-shortcut.ps1` — 银发AI — 桌面快捷方式创建脚本 (~534 tok)
- `deploy.sh` — ── 银发行程风险裁判系统 — 部署与回滚脚本 ────────────────── (~1963 tok)
- `launcher.bat` (~268 tok)
- `launcher.ps1` — 银发行程风险裁判系统 — 一键启动 (PowerShell) (~637 tok)
## Session additions 2026-06-11/

- `silver-travel-risk/frontend/src/app/export-center/page.tsx` — `/export-center` App Router 页面，挂载 Sales Asset Export Center metadata 和 `ExportCenterShell`. (~80 tok)
- `silver-travel-risk/frontend/src/components/export/ExportCenterShell.tsx` — 导出中心客户端 shell：语言状态、mock export toast、Clipboard copy、客户文件资产、权威内容、生成器、矩阵、路线图和免责声明组合. (~1900 tok)
- `silver-travel-risk/frontend/src/components/export/ExportHero.tsx` — 高端咨询风 hero，含中英切换、export dossier 视觉卡片和 mock pipeline 边界说明. (~900 tok)
- `silver-travel-risk/frontend/src/components/export/ExportLanguageToggle.tsx` — 中文 / English segmented toggle. (~180 tok)
- `silver-travel-risk/frontend/src/components/export/ExportAssetCard.tsx` — 销售资产卡片组件，支持 mock export 和 Copy Draft 已复制状态. (~1100 tok)
- `silver-travel-risk/frontend/src/components/export/ExportStatusBadge.tsx` — export 页面状态徽标. (~180 tok)
- `silver-travel-risk/frontend/src/components/export/ExportDisclaimerBand.tsx` — 数据与合规边界 disclaimer band. (~520 tok)
- `silver-travel-risk/frontend/src/components/export/ClientAssetGenerator.tsx` — 客户专属资产生成器前端预览，表单只存在本地状态，不保存客户数据. (~2500 tok)
- `silver-travel-risk/frontend/src/components/export/ExportReadinessMatrix.tsx` — 导出准备度矩阵表格. (~900 tok)
- `silver-travel-risk/frontend/src/components/export/ExportRoadmap.tsx` — PDF/PPT/AI/客户工作区后续接入路线图. (~750 tok)
- `silver-travel-risk/frontend/src/lib/export/exportTypes.ts` — export center 类型定义. (~350 tok)
- `silver-travel-risk/frontend/src/lib/export/exportAssets.ts` — 客户文件导出静态资产数据. (~1000 tok)
- `silver-travel-risk/frontend/src/lib/export/authorityExportAssets.ts` — 权威传播内容导出静态资产数据. (~1500 tok)
- `silver-travel-risk/frontend/src/lib/export/clientAssetGeneratorContent.ts` — 客户类型、场景、资产、语言和数据来源选项. (~900 tok)
- `silver-travel-risk/frontend/src/lib/export/exportReadinessMatrix.ts` — Export Readiness Matrix 静态行数据. (~850 tok)
- `silver-travel-risk/frontend/src/lib/export/exportRoadmap.ts` — Export Integration Roadmap 静态阶段数据. (~900 tok)
- `delivery/screenshots/export-center/export-center-1440.png` — `/export-center` 1440px 桌面验证截图. (~binary)
- `delivery/screenshots/export-center/export-center-1920.png` — `/export-center` 1920px 桌面验证截图. (~binary)
- `silver-travel-risk/frontend/e2e/export-center.spec.ts` — `/export-center` 二次验收 Playwright spec：覆盖访问、1440/1920 无页面级横向溢出、中英文切换、mock export toast、Copy Draft、客户生成器、disabled 控件、合规声明和全页截图输出. (~1900 tok)
- `delivery/screenshots/export-center-1440.png` — `/export-center` 1440px 全页桌面验收截图，隐藏全局 header/footer 和环境悬浮控件. (~binary)
- `delivery/screenshots/export-center-1920.png` — `/export-center` 1920px 全页桌面验收截图，隐藏全局 header/footer 和环境悬浮控件. (~binary)
- `silver-travel-risk/frontend/src/app/demo-command-center/page.tsx` — `/demo-command-center` App Router 页面，挂载 Demo Command Center metadata 和 `DemoCommandCenterShell`. (~80 tok)
- `silver-travel-risk/frontend/src/components/demo-command/` — Demo Command Center 高端演示总控组件目录，包含 Hero、persona selector、journey timeline、route cards、script panel、conversion/readiness/disclaimer 和 shell. (~5200 tok)
- `silver-travel-risk/frontend/src/lib/demo-command/` — Demo Command Center 类型与 constants，集中管理 personas、journey stages、routes、scripts、conversion actions 和 readiness 状态. (~6200 tok)
- `silver-travel-risk/frontend/e2e/demo-command-center.spec.ts` — `/demo-command-center` Playwright spec：覆盖路由访问、1440/1920 无页面级横向溢出、中英文切换、persona 选择、route launch href、Copy Script、disclaimer 和无真实 `/api/**` 请求. (~1300 tok)
- `silver-travel-risk/frontend/e2e/three-layer-product-design-screenshots.spec.ts` — 三层 Product Design 正式截图归档 spec；需 `THREE_LAYER_SCREENSHOT_ARCHIVE=true`，覆盖核心产品层/客户成交层/AI 权威层 18 页 x 1440/1920，共 36 张截图，并检查 heading、行动入口、边界文案和页面级横向溢出. (~2200 tok)
- `silver-travel-risk/frontend/scripts/run-three-layer-screenshots.mjs` — 跨平台 Node 包装脚本，设置 `THREE_LAYER_SCREENSHOT_ARCHIVE=true` 后运行三层截图归档 spec，避免普通 e2e 默认写入 delivery 截图目录. (~180 tok)
- `delivery/screenshots/three-layer-product-design/` — 三层 Product Design 正式验收截图归档目录，包含 core/closing/authority 前缀命名的 36 张 1440/1920 全页 PNG. (~binary)
- `delivery/screenshots/phase4-growth-layer/` — Phase 4 传播层验收截图目录，包含 7 个获客路由各 1440px/1920px 全页 PNG，共 14 张. (~binary)
- `delivery/phase4-growth-layer-acceptance.md` — Phase 4 传播层验收报告，记录截图清单、CTA、中文化、边界声明、视觉抽查、lint/build 和发现问题. (~1200 tok)
