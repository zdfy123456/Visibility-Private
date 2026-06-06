# 银发行程风险裁判系统 (Silver Travel Risk)

Silver Travel Risk 是 AI 驱动的银发旅游行程风险评估平台。核心流程为：上传行程文件或文本，结构化提取，规则引擎评估风险，生成可解释评估页、报告页和 Agent 建议页。

规则引擎是最终裁判；LLM 只用于结构化提取、建议或增强分析，不能替代规则判定。

## 目录

```text
silver-travel-risk/
  backend/      FastAPI backend (Python)
  frontend/     Next.js 15 frontend (TypeScript)
  docs/         交付与验证文档
modules/        历史 Agent 接口草稿
shared/         共享类型与样例
```

主应用目录是 `silver-travel-risk/`。交付、演示、部署复现命令默认在该目录下执行。

## 环境变量

本地交付冒烟优先使用 `silver-travel-risk/.env`。复制示例：

```powershell
cd G:\银发AI项目\silver-travel-risk
copy .env.example .env
```

后端直接在 `backend/` 目录运行命令时，可复制 `backend/.env.example` 为 `backend/.env`。前端需要固定 API 地址时，可复制 `frontend/.env.example` 为 `frontend/.env.local`。

P1 交付冒烟采用“Docker Postgres/Redis + 本机后端/前端”方式，因此 `DATABASE_URL` 使用 `localhost:5433`，`REDIS_URL` 使用 `localhost:6379`。如果把后端也放进 Docker Compose 容器运行，则容器内地址应改为 `postgres:5432` 和 `redis:6379`。

LLM key 注意事项：

- 当前 `backend/.env` 可能仍是占位配置。
- 本地 P0 冒烟使用 `silver-travel-risk/.env` 中的 LLM 环境变量覆盖。
- 交付部署前必须填入有效 DashScope/Qwen 配置。
- 不要提交真实密钥。

CORS 注意事项：

- 推荐演示访问地址：`http://localhost:3000`。
- 当前后端默认 allowlist 已包含 `http://localhost:3000` 和 `http://127.0.0.1:3000`。
- 如果改用其他前端域名或端口，需要同步修改 `CORS_ORIGINS`。

生产部署变量入口：

- `silver-travel-risk/.env.production.example` 是生产环境模板。
- 复制为 `.env.production` 后由运行环境填入真实值；不要提交 `.env.production`。
- 后端生产必填：`DATABASE_URL`、`REDIS_URL`、`DASHSCOPE_API_KEY`、`DASHSCOPE_MODEL`、`LLM_BASE_URL`、`JWT_SECRET`、`ENCRYPTION_KEY`、`CORS_ORIGINS`、`ENV=production`、`DEBUG=false`。
- 前端生产必填：`NEXT_PUBLIC_API_URL`。Docker/nginx 同源部署使用 `/api`，本机生产冒烟使用 `http://127.0.0.1:8000/api`。
- 生产访问域名需要同时配置 DNS/反向代理和后端 `CORS_ORIGINS`。
- 本地开发变量主要是 `localhost:5433`、`localhost:6379`、`http://localhost:3000`、`http://127.0.0.1:8000/api`；生产部署不要照搬本地端口配置。

## 本地基础设施

启动 Docker Postgres 和 Redis：

```powershell
cd G:\银发AI项目\silver-travel-risk
rtk docker compose up -d postgres redis
```

Postgres 容器端口是 `5432`，宿主机端口是 `localhost:5433`。Redis 使用 `localhost:6379`。

检查容器状态：

```powershell
rtk docker compose ps
```

## 后端启动

安装依赖：

```powershell
cd G:\银发AI项目\silver-travel-risk\backend
rtk python -m pip install -r requirements.txt
```

执行 migration：

```powershell
rtk python -m alembic upgrade head
```

启动后端：

```powershell
rtk python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

检查：

```powershell
rtk powershell -NoProfile -Command "Invoke-WebRequest http://127.0.0.1:8000/health"
rtk powershell -NoProfile -Command "Invoke-WebRequest http://127.0.0.1:8000/ready"
```

## 前端启动

安装依赖：

```powershell
cd G:\银发AI项目\silver-travel-risk\frontend
rtk npm install
```

生产演示 build 需要设置：

```powershell
rtk powershell -NoProfile -Command '$env:NEXT_PUBLIC_API_URL="http://127.0.0.1:8000/api"; npm run build'
```

启动前端：

```powershell
rtk npm run start -- -p 3000
```

访问 `http://localhost:3000`。生产演示必须使用 `http://localhost:3000` 作为浏览器入口。

## P0 冒烟验证

P0 验收对象必须是上传流程生成的真实 ID。静态 demo ID 的 404 不作为失败项。

建议顺序：

1. 确认 Postgres 和 Redis 可用。
2. 执行 `python -m alembic upgrade head`。
3. 后端访问 `/health` 和 `/ready`。
4. 调用 `POST /api/auth/register` 注册测试用户。
5. 调用 `POST /api/risk-analysis/upload-and-assess` 上传真实文件并评估。
6. 记录返回的真实 ID。
7. 访问并刷新：
   - `/assess/[真实ID]`
   - `/report/[真实ID]`
   - `/agent/[真实ID]`
8. 浏览器控制台和服务端日志确认无 404、500、runtime crash、hydration error。

本轮 P0 示例真实 ID：

```text
80f02573-4759-4253-98b0-03df95b514b1
```

## 交付文档

- `docs/DELIVERY_CHECKLIST.md`
- `docs/SMOKE_TEST_REPORT.md`
- `docs/RELEASE_NOTES.md`
- `delivery/README_DELIVERY.md`
- `delivery/ENVIRONMENT.md`
- `delivery/SMOKE_TEST_REPORT.md`
- `delivery/screenshots/`

进入部署验证和交付包整理前，先按上述两份文档复核。

## P2 部署验证结果

P2 已完成本地生产模式验证和截图归档。

- 新真实 ID：`5ee4f6eb-3ff1-44e9-85d8-418e3064f612`。
- `/health`：200。
- `/ready`：`redis: ok`、`postgres: ok`。
- 注册、上传评估通过。
- `/`、`/assess/[真实ID]`、`/report/[真实ID]`、`/agent/[真实ID]` 首访和刷新均为 200。
- `/government`、`/benchmark`、`/insurance` 首访和刷新均为 200，截图已归档。
- 未发现 404、500、hydration error、runtime crash。

生产 Docker Compose 配置存在，但当前机器没有 `.env.production`，因此 P2 没有创建或提交真实生产 env；实际部署前需从 `.env.production.example` 复制并注入真实生产配置。
