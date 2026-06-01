# 自进化记录

## 2026-05-28 Phase 2 Dashboard 与 SRI

- 触发点：Phase 2 要求增加 SRI 机构对比/基线分层，并把 Dashboard 整改闭环率、复测通过率从占位推断升级为数据库事实。
- 处理：新增 `remediation_records` 表和模型；扩展 `build_sri_profile` 的基线分层与机构维度对比；Dashboard summary 增加整改事实指标、角色展示策略和模板配置入口。
- 验证：`tests/test_sri_profile.py`、`tests/test_dashboard_service.py` 和 `RiskWorkbench.test.tsx` 通过；聚焦 ruff 规则 `I,F,B,UP` 通过。
- 遗留：全量 `npx tsc --noEmit` 仍有既有测试类型错误，已记录到 `.wolf/buglog.json`。

## 2026-05-28 真实 Playwright 路线与报告生成修复

- 触发点：用户要求启动项目并用 Playwright 真实跑完整评估报告路线；首次真实路线在 `/api/risk-analysis/upload-and-assess` report step 返回 500。
- 处理：清理损坏的 Next `.next` dev 缓存并重启 frontend；重启 backend 使现有 dashboard router 生效；为 `ReportGeneratorTool` 增加可选数值归一化，修复 `NoneType` 数值比较；同步 Playwright E2E 对 SILVERSHIELD 报告结构的断言。
- 验证：真实 Playwright 路线完成注册、文字输入、年龄段/慢病选择、评估和报告查看，生成报告 `29aa3493-a92f-43a5-9834-af6d4cba4206`；`tests/test_report_generator.py` 13/13 通过；`ruff check ... --ignore RUF001` 通过；`npm run test:e2e` 29/29 通过；`npm run test` 195/195 通过。

## 2026-05-28 PDF 导出按钮与 Docker 中文字体修复

- 触发点：用户反馈 PDF 报告文字看不见，点击导出按钮没有反应。
- 处理：将浏览器端 API 默认地址从直连 `http://localhost:8000` 改为同源 `/api`，避免 CORS 导致登录态恢复和导出请求失败；报告导出按钮增加生成中状态、失败 toast 和延迟释放下载 URL；backend Docker 镜像安装 `fonts-noto-cjk`，PDF 字体查找加入 Linux Noto CJK 路径；空 `trip_name` / `total_days` 改为报告友好的兜底值。
- 验证：前端 `api.test.ts` 与 `ReportView.test.tsx` 共 29 个测试通过；后端 `tests/test_report_generator.py` 15/15 通过；重建并重启 backend 后 `fc-list :lang=zh` 能列出 Noto CJK；真实 Playwright 注册/文字输入/评估/报告/PDF 下载通过，导出 PDF 首屏渲染为 `outputs/verification-ui-export-final-page1.png` 后中文清晰可见。
