# P0 冒烟测试报告

测试日期：2026-06-05

阶段结论：P0 核心真实链路已通过，可进入 P1 交付文档、环境配置、复现流程封版。

## 测试命令

本轮 P0 使用本地 Docker Postgres / Redis、FastAPI 后端、Next.js 前端完成真实链路冒烟。P1 封版复验命令如下：

```powershell
cd G:\银发AI项目\silver-travel-risk
rtk docker compose up -d postgres redis

cd G:\银发AI项目\silver-travel-risk\backend
rtk python -m alembic upgrade head
rtk python -m uvicorn app.main:app --host 127.0.0.1 --port 8000

cd G:\银发AI项目\silver-travel-risk\frontend
rtk npm run lint
rtk npm run build
rtk powershell -NoProfile -Command '$env:NEXT_PUBLIC_API_URL="http://127.0.0.1:8000/api"; npm run build'
rtk npm run start -- -p 3000
```

## 数据库配置修复

- Docker Postgres 容器：`silver-travel-risk-postgres-1`。
- 容器健康状态：healthy。
- Docker Compose 将容器内 `5432` 映射到宿主机 `localhost:5433`。
- `DATABASE_URL` 已修正为指向 compose Postgres 宿主机端口 `localhost:5433`。

## Migration 结果

- migration 已成功升级到 `007_align_model_schema`。
- P1 复验继续使用：

```powershell
cd G:\银发AI项目\silver-travel-risk\backend
rtk python -m alembic upgrade head
```

## 后端健康检查

- `/health`：200。
- `/ready`：200。
- `/ready` 依赖检查：
  - `redis: ok`
  - `postgres: ok`

## 注册接口结果

- `POST /api/auth/register`：成功。
- 验收含义：认证基础链路可用，可生成后续上传/评估所需登录态。

## 上传/评估结果

- `POST /api/risk-analysis/upload-and-assess`：成功。
- 验收含义：真实上传、解析、规则评估、入库和返回 ID 链路可用。

## 真实 ID 示例

```text
80f02573-4759-4253-98b0-03df95b514b1
```

该 ID 来自真实上传评估链路。真正验收对象必须是上传流程生成的真实 ID；静态 demo ID 的 404 不作为失败项。

## 页面验证结果

- `/assess/80f02573-4759-4253-98b0-03df95b514b1`：首访通过，刷新通过。
- `/report/80f02573-4759-4253-98b0-03df95b514b1`：首访通过，刷新通过。
- `/agent/80f02573-4759-4253-98b0-03df95b514b1`：首访通过，刷新通过。

本轮未发现：

- 404
- 500
- runtime crash
- hydration error

## LLM 配置说明

- 当前 `backend/.env` 仍可能是占位。
- 本地 P0 冒烟使用 `silver-travel-risk/.env` 的 LLM 环境变量覆盖。
- 交付部署前需要填入有效 DashScope/Qwen 配置。
- 不要把真实 LLM key 写入 `.env.example`、文档或 git。

## CORS 配置说明

- 推荐生产演示入口：`http://localhost:3000`。
- P1 已将后端默认 CORS allowlist 收敛为同时支持：
  - `http://localhost:3000`
  - `http://127.0.0.1:3000`
- 前端生产演示 build 需要：

```powershell
cd G:\银发AI项目\silver-travel-risk\frontend
rtk powershell -NoProfile -Command '$env:NEXT_PUBLIC_API_URL="http://127.0.0.1:8000/api"; npm run build'
```

## 剩余风险

- LLM key 不能随仓库交付；部署前必须在目标环境填入有效 DashScope/Qwen key。
- 如果交付方改用非 `localhost:3000` 或 `127.0.0.1:3000` 前端地址，需要同步调整 `CORS_ORIGINS`。
- P0 冒烟结果基于当前真实 ID；换库、清库或换环境后需要重新上传生成新的真实 ID。
- Redis 和 Postgres 是后端启动和 `/ready` 的硬依赖，演示前必须确认可用。

## 是否达到 P0 验收标准

已达到 P0 验收标准：

- 基础设施可用。
- migration 到当前 head。
- 后端健康检查和就绪检查通过。
- 注册、上传评估、真实 ID 页面首访和刷新通过。
- 未发现 404、500、runtime crash、hydration error。

## P1 封版复验结果

P1 文档和环境配置收敛后，重新执行验证：

- `npm run lint`：通过。
- `npm run build`：通过。
- `NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api npm run build`：通过。
- `python -m alembic upgrade head`：通过。
- `python -m uvicorn app.main:app --host 127.0.0.1 --port 8000`：启动成功。
- `npm run start -- -p 3000`：启动成功。
- `/`：首访 200，二次访问 200。
- `/health`：200。
- `/ready`：`{"status":"ready","checks":{"redis":"ok","postgres":"ok"}}`。
- `/assess/80f02573-4759-4253-98b0-03df95b514b1`：首访 200，二次访问 200。
- `/report/80f02573-4759-4253-98b0-03df95b514b1`：首访 200，二次访问 200。
- `/agent/80f02573-4759-4253-98b0-03df95b514b1`：首访 200，二次访问 200。

Playwright 新浏览器上下文没有 P0 注册后的登录态，因此动态页会出现后端 API 401 未授权资源请求。该结果说明鉴权生效，不属于 404、500、hydration error 或 runtime crash。带登录态的真实 ID 链路以 P0 冒烟结果为准。

## P2 部署验证结果

P2 优先检查 `silver-travel-risk/docker-compose.prod.yml`。当前机器未提供 `.env.production`，`docker compose -f docker-compose.prod.yml config` 被环境文件缺失阻断；本轮未创建或提交真实生产 env。

P2 改用最小可行生产模式验证：

- Docker Postgres / Redis：running，Postgres healthy，Redis healthy。
- 后端：`python -m uvicorn app.main:app --host 127.0.0.1 --port 8000` 启动成功。
- 前端：`NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api npm run build` 通过，`npm run start -- -p 3000` 启动成功。
- `/health`：200，`{"status":"ok","service":"silver-travel-risk"}`。
- `/ready`：200，`{"status":"ready","checks":{"redis":"ok","postgres":"ok"}}`。
- 注册接口：成功。
- 上传/评估接口：200，`success=true`、`code=OK`。
- 新真实 ID：`5ee4f6eb-3ff1-44e9-85d8-418e3064f612`。
- `/`：首访 200，刷新 200。
- `/assess/5ee4f6eb-3ff1-44e9-85d8-418e3064f612`：首访 200，刷新 200。
- `/report/5ee4f6eb-3ff1-44e9-85d8-418e3064f612`：首访 200，刷新 200。
- `/agent/5ee4f6eb-3ff1-44e9-85d8-418e3064f612`：首访 200，刷新 200。
- `/government`：首访 200，刷新 200。
- `/benchmark`：首访 200，刷新 200。
- `/insurance`：首访 200，刷新 200。

生产模式截图已归档到：

```text
delivery/screenshots/
```

P2 未发现：

- 404
- 500
- hydration error
- runtime crash

说明：报告页正文包含业务阈值文本 `2500m`，不是 HTTP 500 或错误态。
