# P1 交付封版检查清单

阶段判断：

- P0：核心真实链路通过。
- P1：交付文档、环境配置、复现流程封版。
- P2：部署验证、截图归档、交付包整理。
- P3：商业演示材料、报价包装、融资/政府版材料。

## P2 部署验证与交付包

- [x] 已检查生产 Docker Compose 配置；当前机器因缺少 `.env.production` 未直接启动生产 compose。
- [x] 未创建或提交真实 `.env.production`。
- [x] 已使用 Docker Postgres/Redis + 本机 FastAPI + Next production start 完成最小可行生产模式验证。
- [x] 已重新注册并上传生成新真实 ID：`5ee4f6eb-3ff1-44e9-85d8-418e3064f612`。
- [x] `/health` 返回 200。
- [x] `/ready` 返回 `redis: ok`、`postgres: ok`。
- [x] 注册接口通过。
- [x] 上传/评估接口通过。
- [x] `/` 首访和刷新返回 200。
- [x] `/assess/[真实ID]` 首访和刷新返回 200。
- [x] `/report/[真实ID]` 首访和刷新返回 200。
- [x] `/agent/[真实ID]` 首访和刷新返回 200。
- [x] `/government` 首访和刷新返回 200，截图已归档。
- [x] `/benchmark` 首访和刷新返回 200，截图已归档。
- [x] `/insurance` 首访和刷新返回 200，截图已归档。
- [x] 未发现 404。
- [x] 未发现 500。
- [x] 未发现 hydration error。
- [x] 未发现 runtime crash。
- [x] 已整理 `delivery/` 交付包。

## 环境配置

- [x] 明确主应用运行目录为 `silver-travel-risk/`。
- [x] 明确本地交付冒烟使用 `silver-travel-risk/.env`。
- [x] 新增 `silver-travel-risk/backend/.env.example`。
- [x] 新增 `silver-travel-risk/frontend/.env.example`。
- [x] 更新 `silver-travel-risk/.env.example`。
- [x] 顶层 `.env.example` 已收敛为入口提示，避免复制错运行配置。
- [x] 文档明确不提交真实密钥。
- [x] 文档明确 `backend/.env` 仍可能是占位。
- [x] 文档明确本地 P0 冒烟使用 `silver-travel-risk/.env` 覆盖 LLM 环境变量。
- [x] 文档明确交付部署前需要有效 DashScope/Qwen 配置。
- [x] CORS 默认 allowlist 包含 `http://localhost:3000`。
- [x] CORS 默认 allowlist 包含 `http://127.0.0.1:3000`。

## 复现命令

- [x] Docker Postgres / Redis 启动命令已写入 README。
- [x] 后端依赖安装命令已写入 README。
- [x] 后端 migration 命令已写入 README。
- [x] 后端启动命令已写入 README。
- [x] 前端依赖安装命令已写入 README。
- [x] 前端 build 命令已写入 README。
- [x] 前端 start 命令已写入 README。
- [x] 真实 ID 冒烟步骤已写入 README。

## P0 冒烟验收项

- [x] `npm run lint` 通过。
- [x] `npm run build` 通过。
- [x] `NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api npm run build` 通过。
- [x] `python -m alembic upgrade head` 通过。
- [x] `/health` 返回 200。
- [x] `/ready` 返回 200，`redis: ok`、`postgres: ok`。
- [x] 注册接口已在 P0 通过。
- [x] 上传评估接口已在 P0 通过。
- [x] 真实 ID 已生成：`80f02573-4759-4253-98b0-03df95b514b1`。
- [x] `/assess/[真实ID]` 首访通过。
- [x] `/assess/[真实ID]` 刷新通过。
- [x] `/report/[真实ID]` 首访通过。
- [x] `/report/[真实ID]` 刷新通过。
- [x] `/agent/[真实ID]` 首访通过。
- [x] `/agent/[真实ID]` 刷新通过。
- [x] 未发现 404。
- [x] 未发现 500。
- [x] 未发现 hydration error。
- [x] 未发现 runtime crash。

说明：Playwright 新浏览器上下文没有 P0 注册后的登录态，动态页会触发后端 API 401 未授权请求；本项不等同于 404/500 或页面 runtime crash。带登录态的真实链路已在 P0 冒烟通过。

## 生产演示注意事项

- 生产演示必须使用 `http://localhost:3000`。
- 前端 build 时需要设置 `NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api`。
- 后端需要可用 Postgres、Redis、LLM key。
- demo ID 的 404 不作为失败项。
- 真正验收对象必须是上传流程生成的真实 ID。

## 剩余风险

- LLM key 不应写入仓库；交付部署前必须由交付方在运行环境填入有效 DashScope/Qwen 配置。
- `backend/.env` 与 `silver-travel-risk/.env` 可能出现重复配置；本地和 Docker Compose 优先以 `silver-travel-risk/.env` 为准。
- 如果演示机改用非 `localhost:3000` 或 `127.0.0.1:3000` 的前端地址，需要同步调整 `CORS_ORIGINS`。
- 静态 demo ID 404 不代表系统失败；必须用上传流程生成的真实 ID 验收。
