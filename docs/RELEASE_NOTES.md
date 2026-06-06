# Silver Travel Risk Release Notes

更新日期：2026-06-05

## 当前版本状态

当前版本已完成 P2：部署验证、截图归档、交付包整理。规则引擎仍是最终裁判，LLM 仅用于结构化提取、建议或增强分析。

## P0 通过内容

- 数据库链路已恢复。
- `/health` 返回 200。
- `/ready` 返回 `redis: ok`、`postgres: ok`。
- 注册接口通过。
- 上传/评估接口通过。
- 已通过真实上传生成验收 ID。
- `/assess/[真实ID]`、`/report/[真实ID]`、`/agent/[真实ID]` 首访和刷新通过。
- 未发现 404、500、runtime crash、hydration error。

## P1 封版内容

- 已更新环境样例：根目录 `.env.example`、`silver-travel-risk/.env.example`、`backend/.env.example`、`frontend/.env.example`。
- 已更新 `README.md`。
- 已新增 `docs/DELIVERY_CHECKLIST.md` 和 `docs/SMOKE_TEST_REPORT.md`。
- CORS 默认 allowlist 已包含 `http://localhost:3000` 和 `http://127.0.0.1:3000`。
- 未修改业务模型、规则引擎、数据库 schema 或新增业务功能。
- 唯一代码配置改动是 `backend/app/config.py` 默认 CORS origins 扩展。

## P2 部署验证内容

P2 使用生产模式页面完成部署前最后验证和截图归档。最终验证结果以 `delivery/SMOKE_TEST_REPORT.md` 和 `delivery/screenshots/` 为准。

- 生产 Docker Compose 配置存在，但当前机器未提供 `.env.production`，未创建或提交真实生产 env。
- 使用 Docker Postgres/Redis + 本机 FastAPI + Next production start 完成最小可行生产模式验证。
- 新真实 ID：`5ee4f6eb-3ff1-44e9-85d8-418e3064f612`。
- `/health`：200，`status=ok`。
- `/ready`：200，`redis=ok`、`postgres=ok`。
- 注册接口：成功。
- 上传/评估接口：成功。
- `/assess/[真实ID]`、`/report/[真实ID]`、`/agent/[真实ID]` 首访和刷新均为 200。
- `/government`、`/benchmark`、`/insurance` 首访和刷新均为 200，截图已归档。
- 未发现 404、500、hydration error、runtime crash。

## 已知限制

- 真实 LLM key 不能写入仓库，部署前必须在运行环境填入有效 DashScope/Qwen 配置。
- `backend/.env` 与 `silver-travel-risk/.env` 可能重复；本地交付复现以 `silver-travel-risk/.env` 和 host 端口为准。
- 换库或清库后，历史真实 ID 会失效。
- Playwright fresh context 没有登录态时，动态 API 返回 401 是鉴权边界，不是 P0/P2 链路失败。
- 不能把 demo ID 的 404 当成失败项；真实验收必须重新上传生成 ID。

## 后续建议

- 生产部署前由交付方在目标环境注入真实 DashScope/Qwen key、JWT secret、加密密钥、数据库密码和生产 CORS 域名。
- 商业演示前固定一套可复现的真实上传样例，并记录当次生成的真实 ID。
- 正式上线前增加目标域名、HTTPS 证书、备份恢复、日志脱敏和访问控制复核。
