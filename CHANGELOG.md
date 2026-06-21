# Changelog

## 2026-06-21

### Added

- 新增 ChatGPT 可读取的项目观察文件：`PROJECT_STATUS.md`、`QA_REPORT.md`、`docs/AI_CONTEXT.md`、`docs/DESIGN_REVIEW.md`、`docs/CLIENT_DEMO_SCRIPT.md`。
- 新增 `npm run visual:review`，通过 Playwright 截取 8 个关键页面并输出到 `screenshots/latest/`。
- 新增 `npm run export:reports`，将四套 PDF/PPTX 样例同步到 `outputs/pdf/` 和 `outputs/pptx/`。
- 新增 R09 demo data 风险判定印证字段，包含 `judgementId`、`evidenceDigest`、`judgementStatus`、`verifyUrl`、`reviewDueDate`、`evidenceItems`、`noGoGates`、`responsibleOwner` 和 `versionHistory`。

### Verification

- `npm run lint` 通过。
- `npm run visual:review` 通过，8 张页面截图已生成。
- `npm run export:reports` 通过，四套 PDF 与四套 PPTX 已生成到根目录输出目录。
- `npm run test` 当前失败 1 个既有断言，详见 `QA_REPORT.md`。
