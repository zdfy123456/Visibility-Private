# 最终对外演示备注

更新时间：2026-06-05

用途：最终版本打包和对外演示前备注。本文只记录演示口径、访问地址、真实 ID、兜底方案和承诺边界，不包含真实密钥。

## 1. 本次最终演示真实 ID

本轮重新注册测试用户并上传评估后生成的新真实 ID：

```text
b76dd6df-e61e-47f0-a198-7ffeea70ab2b
```

说明：

- 该 ID 对应当前本机数据库中的真实评估记录。
- 换库、清库、重新初始化数据库或切换环境后，该 ID 可能失效。
- 演示前如发现详情页 404，必须重新注册/登录并上传行程生成新的真实 ID。

## 2. 演示访问地址

前端演示入口：

```text
http://localhost:3000
```

推荐直接访问：

```text
http://localhost:3000/assess/b76dd6df-e61e-47f0-a198-7ffeea70ab2b
http://localhost:3000/report/b76dd6df-e61e-47f0-a198-7ffeea70ab2b
http://localhost:3000/agent/b76dd6df-e61e-47f0-a198-7ffeea70ab2b
http://localhost:3000/government
http://localhost:3000/benchmark
http://localhost:3000/insurance
```

## 3. 后端地址

```text
http://127.0.0.1:8000
```

健康检查：

```text
http://127.0.0.1:8000/health
http://127.0.0.1:8000/ready
```

本轮最终核对结果：

```text
/health = 200
/ready = {"redis":"ok","postgres":"ok"}
```

## 4. 前端地址

```text
http://localhost:3000
```

本轮最终核对使用 production standalone 方式：

```powershell
cd G:\银发AI项目\silver-travel-risk\frontend
$env:PORT="3000"
$env:HOSTNAME="0.0.0.0"
$env:NEXT_PUBLIC_API_URL="http://127.0.0.1:8000/api"
node .next/standalone/server.js
```

注意：standalone 运行目录需要包含 `.next/standalone/.next/static` 和 `.next/standalone/public`。这些是本地构建生成物，不纳入交付包。

## 5. 推荐演示顺序

标准演示顺序：

```text
/
-> 上传/评估流程
-> /assess/b76dd6df-e61e-47f0-a198-7ffeea70ab2b
-> /report/b76dd6df-e61e-47f0-a198-7ffeea70ab2b
-> /agent/b76dd6df-e61e-47f0-a198-7ffeea70ab2b
-> /government
-> /benchmark
-> /insurance
-> delivery/screenshots
-> delivery/SMOKE_TEST_REPORT.md
-> delivery/ENVIRONMENT.md
```

短演示顺序：

```text
/
-> /report/b76dd6df-e61e-47f0-a198-7ffeea70ab2b
-> /government 或 /insurance
-> /benchmark
-> delivery/screenshots
```

## 6. 演示前检查项

演示前至少确认：

- Postgres 正常运行。
- Redis 正常运行。
- 后端 `/health` 返回 200。
- 后端 `/ready` 返回 `redis: ok`、`postgres: ok`。
- 前端 `http://localhost:3000` 返回 200。
- 当前真实 ID 页面可打开。
- 浏览器中没有 404、500、hydration error 或 runtime crash。
- `delivery/screenshots/` 可作为离线兜底材料。
- `delivery/SMOKE_TEST_REPORT.md` 可作为工程验证证据。
- `delivery/ENVIRONMENT.md` 可说明环境变量和密钥边界。

## 7. 真实 ID 失效处理

如果出现详情页 404：

1. 不把旧 ID 的 404 解释为系统失败。
2. 重新登录或注册测试用户。
3. 重新上传行程。
4. 获取新的真实 ID。
5. 重新访问：

```text
/assess/[新真实ID]
/report/[新真实ID]
/agent/[新真实ID]
```

备用话术：

> 真实 ID 对应当前数据库中的记录。换库、清库或重新部署后旧 ID 失效是正常数据生命周期问题，正式演示和验收应重新上传生成新的真实 ID。

## 8. LLM key 不可用处理

如果 DashScope/Qwen key 缺失、额度不足或网络不可用：

- 切换到 `delivery/screenshots/`。
- 展示 `delivery/SMOKE_TEST_REPORT.md`。
- 展示已生成的报告页面截图。
- 说明生产环境必须由运行环境注入真实 key。

备用话术：

> LLM 用于结构化提取和增强表达，不替代规则引擎最终裁判。现场如遇 key、额度或网络问题，可先用截图和冒烟报告展示已验证闭环，生产环境通过正式密钥和运维配置保障。

## 9. 网络或服务异常处理

如果网络或服务异常：

- 使用 `delivery/screenshots/` 完成离线演示。
- 使用 `delivery/SCREENSHOT_INDEX.md` 说明每张截图对应页面和用途。
- 使用 `delivery/DEMO_SCRIPT.md` 讲完整演示路径。
- 使用 `delivery/DEMO_RISK_CONTROL.md` 说明风险控制方案。

兜底顺序：

```text
delivery/SCREENSHOT_INDEX.md
delivery/screenshots/01-home-desktop.png
delivery/screenshots/02-assess-real-id-desktop.png
delivery/screenshots/03-report-real-id-desktop.png
delivery/screenshots/05-government-desktop.png
delivery/screenshots/06-benchmark-desktop.png
delivery/screenshots/07-insurance-desktop.png
delivery/SMOKE_TEST_REPORT.md
delivery/ENVIRONMENT.md
```

## 10. 不得承诺事项

对外演示不得承诺：

- 替代法律意见。
- 替代保险核保。
- 替代精算。
- 替代理赔结论。
- 替代医疗建议。
- 替代政府监管判断。
- 替代人工复核。
- 静态 demo ID 永久有效。
- 演示数据等同正式生产数据库。

推荐统一表述：

> 本系统定位为银发旅行风险评估辅助与报告生成系统，帮助客户完成风险解释、辅助决策和交付归档。最终法律、保险、医疗、监管和业务决策仍由专业人员和客户正式流程完成。

## 11. Mock data 与正式复核边界

政府政策法规、Benchmark 历史矩阵、保险场景数据如仍为 mock data 或商业包装演示数据：

- 对外正式使用前必须替换真实数据源。
- 必须补充数据来源、采集周期和指标口径。
- 政策法规必须补充原文链接、发布机关和发布日期。
- 政府材料必须进行正式法务复核。
- 保险材料必须由保险公司精算、核保、理赔和合规团队复核。

不得将 mock data 用作正式政策、保险、投资或法律判断依据。

## 12. 本轮最终核对结果摘要

```text
npm run lint：通过
npm run build：通过
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api npm run build：通过
python -m alembic upgrade head：通过
后端 /health：200
后端 /ready：redis ok、postgres ok
前端 production standalone：首页 200
7 个演示页面：首访 200、刷新 200
Playwright 登录态浏览器检查：无 404、无 500、无 hydration error、无 runtime crash
```
