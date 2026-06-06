# P2 Release Notes

更新日期：2026-06-05

## 当前版本状态

当前版本完成 P0 核心链路、P1 文档封版和 P2 本地生产模式部署验证。

## P0 通过内容

- 数据库链路恢复。
- `/health` 和 `/ready` 通过。
- 注册、上传评估、真实 ID 页面首访和刷新通过。
- 未发现 404、500、runtime crash、hydration error。

## P1 封版内容

- 环境样例、README、交付检查清单、冒烟报告已整理。
- CORS 默认 allowlist 已支持 `localhost:3000` 和 `127.0.0.1:3000`。
- 未改业务模型、规则引擎、数据库 schema 或新增功能。

## P2 部署验证内容

- 生产 Docker Compose 配置存在，但当前机器未提供 `.env.production`，未创建或提交真实生产 env。
- 使用 Docker Postgres/Redis + 本机 FastAPI + Next production start 完成最小可行生产模式验证。
- 新真实 ID：`5ee4f6eb-3ff1-44e9-85d8-418e3064f612`。
- `/health`、`/ready`、注册、上传评估通过。
- `/`、`/assess/[真实ID]`、`/report/[真实ID]`、`/agent/[真实ID]`、`/government`、`/benchmark`、`/insurance` 首访和刷新均返回 200。
- 生产模式截图已归档到 `delivery/screenshots/`。
- 未发现 404、500、hydration error、runtime crash。

## 已知限制

- demo ID 的 404 不能当成失败项。
- 真实验收必须重新上传生成 ID。
- 真实 LLM key 不进入仓库。

## 后续建议

- 可以进入最终商业演示包装阶段。进入前应固定演示样例、截图和口径，并在目标环境填入真实 DashScope/Qwen 配置。
