# P2 生产模式冒烟测试报告

测试日期：2026-06-05

## 验证方式

优先检查生产 Docker Compose；若本机无法完整闭环，则使用 Docker Postgres/Redis + 本机 FastAPI + Next production start 的最小可行生产模式验证。

本轮检查结论：

- `silver-travel-risk/docker-compose.prod.yml config` 因当前机器未提供 `.env.production` 被阻断。
- 未创建或提交真实 `.env.production`。
- 本轮采用 B 路径：Docker Postgres/Redis + 本机 FastAPI + Next production start。

## 验证结果

通过。后端、前端 production build/start、注册、上传评估、真实 ID 页面首访与刷新均完成。

## 新真实 ID

```text
5ee4f6eb-3ff1-44e9-85d8-418e3064f612
```

## 接口结果

- `/health`：200，`{"status":"ok","service":"silver-travel-risk"}`。
- `/ready`：200，`{"status":"ready","checks":{"redis":"ok","postgres":"ok"}}`。
- 注册接口：成功，`success=true`、`code=OK`。
- 上传/评估接口：200，`success=true`、`code=OK`。

## 页面结果

- `/`：首访 200，刷新 200，截图已归档。
- `/assess/5ee4f6eb-3ff1-44e9-85d8-418e3064f612`：首访 200，刷新 200，截图已归档。
- `/report/5ee4f6eb-3ff1-44e9-85d8-418e3064f612`：首访 200，刷新 200，截图已归档。
- `/agent/5ee4f6eb-3ff1-44e9-85d8-418e3064f612`：首访 200，刷新 200，截图已归档。
- `/government`：首访 200，刷新 200，截图已归档。
- `/benchmark`：首访 200，刷新 200，截图已归档。
- `/insurance`：首访 200，刷新 200，截图已归档。

## 错误检查

- 404：未发现。
- 500：未发现。
- hydration error：未发现。
- runtime crash：未发现。

说明：报告页正文包含业务阈值文本 `2500m`，曾命中通用字符串正则中的 `500`，已复核不是 HTTP 500 或错误态。

## 截图目录

`delivery/screenshots/`

截图文件：

- `01-home-desktop.png`
- `02-assess-real-id-desktop.png`
- `03-report-real-id-desktop.png`
- `04-agent-real-id-desktop.png`
- `05-government-desktop.png`
- `06-benchmark-desktop.png`
- `07-insurance-desktop.png`

## 剩余风险

- 真实 LLM key 不能写入仓库，部署前必须在运行环境填入有效 DashScope/Qwen 配置。
- 换库或清库后，真实 ID 会失效，验收必须重新上传生成 ID。
- Playwright fresh context 无登录态时动态 API 返回 401 是鉴权边界，不是链路失败。
