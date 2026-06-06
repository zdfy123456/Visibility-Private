# 环境变量与部署说明

## 后端必填变量

| 变量 | 用途 | 本地开发 | 生产部署 |
| --- | --- | --- | --- |
| `DATABASE_URL` | FastAPI / Alembic 连接 PostgreSQL | `localhost:5433` | `postgres:5432` 或托管数据库地址 |
| `REDIS_URL` | 缓存、事件流、就绪检查 | `redis://localhost:6379/0` | `redis://redis:6379/0` 或托管 Redis |
| `DASHSCOPE_API_KEY` | DashScope/Qwen LLM 调用 | 可用真实 key 冒烟 | 必填，不能提交 |
| `DASHSCOPE_MODEL` | Qwen 模型名 | `qwen-plus` | 按交付配置 |
| `LLM_BASE_URL` | OpenAI 兼容 DashScope endpoint | DashScope 兼容地址 | DashScope 兼容地址 |
| `JWT_SECRET` | 登录 token 签名 | 可用本地随机值 | 必填，至少 32 字符 |
| `ENCRYPTION_KEY` | 健康数据加密 | 本地可占位 | 生产必填，Base64 32 字节 |
| `CORS_ORIGINS` | 浏览器跨域 allowlist | `localhost:3000`、`127.0.0.1:3000` | 真实生产域名 |
| `ENV` | 运行模式 | `development` | `production` |
| `DEBUG` | 调试响应 | `false` 或按需 | `false` |

## 后端端口

- 本地生产模式：`uvicorn app.main:app --host 127.0.0.1 --port 8000`。
- Docker 生产模式：后端容器内部端口 `8000`，由 nginx 代理。

## 前端必填变量

| 变量 | 用途 | 本地开发 | 生产部署 |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | 浏览器 API base URL | `http://127.0.0.1:8000/api` | `/api` 或生产 API 地址 |
| 生产访问域名 | 浏览器入口和 CORS 来源 | `http://localhost:3000` | `https://your-domain.example` |

## 前端命令

```powershell
cd G:\银发AI项目\silver-travel-risk\frontend
rtk powershell -NoProfile -Command '$env:NEXT_PUBLIC_API_URL="http://127.0.0.1:8000/api"; npm run build'
rtk npm run start -- -p 3000
```

Docker/nginx 同源模式使用：

```powershell
rtk powershell -NoProfile -Command '$env:NEXT_PUBLIC_API_URL="/api"; npm run build'
```

## Migration 说明

部署前必须执行：

```powershell
cd G:\银发AI项目\silver-travel-risk\backend
rtk python -m alembic upgrade head
```

生产 Docker 镜像入口 `backend/docker-entrypoint.sh` 会在启动时执行 `alembic upgrade head`。

## 密钥规则

- 不提交真实 `.env`、`.env.production`、DashScope key、JWT secret、加密密钥、云存储凭据。
- `.env.example` 和 `.env.production.example` 只能放占位符。
- 交付验收时由运行环境注入真实值。
