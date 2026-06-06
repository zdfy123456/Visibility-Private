# 最终交付包 Manifest

更新时间：2026-06-05

用途：说明 `delivery/` 交付包目录结构、文件用途、必须交付内容、不得交付内容、截图清单、已知限制和验收方式。

## 1. 交付包目录结构

```text
delivery/
├── README_DELIVERY.md
├── CHECKLIST.md
├── ENVIRONMENT.md
├── SMOKE_TEST_REPORT.md
├── release-notes.md
├── DEMO_SCRIPT.md
├── COMMERCIAL_POSITIONING.md
├── PRICING_PACKAGING.md
├── GOVERNMENT_SCENARIO.md
├── INSURANCE_SCENARIO.md
├── BENCHMARK_SCENARIO.md
├── SCREENSHOT_INDEX.md
├── CLIENT_FAQ.md
├── DEMO_RISK_CONTROL.md
├── FINAL_DEMO_NOTES.md
├── PACKAGE_MANIFEST.md
└── screenshots/
    ├── 01-home-desktop.png
    ├── 02-assess-real-id-desktop.png
    ├── 03-report-real-id-desktop.png
    ├── 04-agent-real-id-desktop.png
    ├── 05-government-desktop.png
    ├── 06-benchmark-desktop.png
    └── 07-insurance-desktop.png
```

## 2. 每个文件用途

| 文件 | 用途 |
| --- | --- |
| `README_DELIVERY.md` | 交付包入口，包含启动说明、P2/P3 索引和真实 ID 验收说明。 |
| `CHECKLIST.md` | P0/P1/P2 交付封版检查清单。 |
| `ENVIRONMENT.md` | 环境变量、migration、部署前配置和密钥边界说明。 |
| `SMOKE_TEST_REPORT.md` | P2 生产模式冒烟验证报告。 |
| `release-notes.md` | 当前交付版本说明和已知限制。 |
| `DEMO_SCRIPT.md` | 3/8/15 分钟演示脚本、客户路径和备用话术。 |
| `COMMERCIAL_POSITIONING.md` | 商业定位和不同客户价值主张。 |
| `PRICING_PACKAGING.md` | 高端报价包装和 10 万以上报价逻辑。 |
| `GOVERNMENT_SCENARIO.md` | 政府客户场景、采购/试点口径和复核边界。 |
| `INSURANCE_SCENARIO.md` | 保险客户场景和不替代核保/精算/合规边界。 |
| `BENCHMARK_SCENARIO.md` | Benchmark 指标体系、年度矩阵和 mock data 替换边界。 |
| `SCREENSHOT_INDEX.md` | 截图用途索引和客户材料适配说明。 |
| `CLIENT_FAQ.md` | 客户常见问题答疑。 |
| `DEMO_RISK_CONTROL.md` | 演示前检查、异常兜底和承诺边界。 |
| `FINAL_DEMO_NOTES.md` | 本轮最终演示真实 ID、访问地址、演示顺序和最终核对摘要。 |
| `PACKAGE_MANIFEST.md` | 本文件，说明最终交付包内容和验收方式。 |
| `screenshots/` | P2 生产模式截图归档，可作为离线演示兜底。 |

## 3. 必须交付文件

必须包含：

- `README_DELIVERY.md`
- `CHECKLIST.md`
- `ENVIRONMENT.md`
- `SMOKE_TEST_REPORT.md`
- `release-notes.md`
- `DEMO_SCRIPT.md`
- `COMMERCIAL_POSITIONING.md`
- `PRICING_PACKAGING.md`
- `GOVERNMENT_SCENARIO.md`
- `INSURANCE_SCENARIO.md`
- `BENCHMARK_SCENARIO.md`
- `SCREENSHOT_INDEX.md`
- `CLIENT_FAQ.md`
- `DEMO_RISK_CONTROL.md`
- `FINAL_DEMO_NOTES.md`
- `PACKAGE_MANIFEST.md`
- `screenshots/*.png`

## 4. 不能交付文件

交付包不得包含：

- `node_modules`
- `.next`
- `venv`
- `.venv`
- `__pycache__`
- `.pytest_cache`
- `.ruff_cache`
- 临时日志
- 数据库 dump
- 真实密钥
- 真实 `.env`
- 真实 `.env.production`
- 云存储凭据
- JWT secret
- DashScope/Qwen 真实 key
- 大体积无关产物

说明：

- `.env.example`、`.env.production.example` 只能包含占位符。
- `.next/standalone` 是本地构建生成物，可用于生产模式验证，但不应放入 `delivery/` 交付包。

## 5. 截图清单

| 截图 | 页面 | 用途 |
| --- | --- | --- |
| `01-home-desktop.png` | `/` | 首页和工作台入口。 |
| `02-assess-real-id-desktop.png` | `/assess/[真实ID]` | 真实 ID 风险评估页面。 |
| `03-report-real-id-desktop.png` | `/report/[真实ID]` | 真实 ID 报告页面。 |
| `04-agent-real-id-desktop.png` | `/agent/[真实ID]` | Agent 处理轨迹页面。 |
| `05-government-desktop.png` | `/government` | 政府治理场景页面。 |
| `06-benchmark-desktop.png` | `/benchmark` | Benchmark 对标页面。 |
| `07-insurance-desktop.png` | `/insurance` | 保险风险场景页面。 |

截图核对结果：

- PNG 文件均可打开。
- 文件名清晰。
- 未发现明显 404、500、调试浮层、遮挡层或移动端误截图。

## 6. 文档清单

基础交付文档：

- `README_DELIVERY.md`
- `CHECKLIST.md`
- `ENVIRONMENT.md`
- `SMOKE_TEST_REPORT.md`
- `release-notes.md`

商业演示文档：

- `DEMO_SCRIPT.md`
- `COMMERCIAL_POSITIONING.md`
- `PRICING_PACKAGING.md`
- `GOVERNMENT_SCENARIO.md`
- `INSURANCE_SCENARIO.md`
- `BENCHMARK_SCENARIO.md`
- `SCREENSHOT_INDEX.md`
- `CLIENT_FAQ.md`
- `DEMO_RISK_CONTROL.md`

最终打包文档：

- `FINAL_DEMO_NOTES.md`
- `PACKAGE_MANIFEST.md`

## 7. 最终演示备注

最终演示备注见：

```text
delivery/FINAL_DEMO_NOTES.md
```

本轮最终演示真实 ID：

```text
b76dd6df-e61e-47f0-a198-7ffeea70ab2b
```

## 8. 已知限制

- 真实 DashScope/Qwen key 不能写入仓库，生产部署前必须由运行环境注入。
- 本轮仍未创建真实 `.env.production`，符合交付安全边界。
- 当前真实 ID 换库或清库后会失效，演示前应重新上传生成。
- 政府政策法规、Benchmark 历史矩阵、保险场景如仍含 mock data，对外正式使用前必须替换真实数据并做法务/合规复核。
- 系统不替代法律意见、保险核保、精算、理赔、医疗建议或政府监管判断。
- standalone 本地验证需要生成目录包含 `.next/standalone/.next/static`；该目录不纳入 `delivery/`。

## 9. 验收方式

建议验收步骤：

1. 核对 `delivery/` 必备文件存在。
2. 核对 `delivery/screenshots/` 7 张 PNG 可打开。
3. 确认交付包不包含真实密钥和禁止交付文件。
4. 启动 Postgres 和 Redis。
5. 运行 `python -m alembic upgrade head`。
6. 启动后端并访问 `/health`、`/ready`。
7. 启动前端 production。
8. 注册测试用户并上传行程。
9. 生成新的真实 ID。
10. 访问 `/`、`/assess/[真实ID]`、`/report/[真实ID]`、`/agent/[真实ID]`、`/government`、`/benchmark`、`/insurance`。
11. 确认所有页面首访 200、刷新 200。
12. 确认浏览器无 404、500、hydration error 和 runtime crash。

本轮最终核对已完成上述验收路径。
