# 银发行程风险裁判系统 — 部署文档

## 架构概览

```
┌────────────────────────────────────────────────┐
│                   Nginx (:80)                   │
│         反向代理 + 速率限制 + 安全头              │
├────────────────────────────────────────────────┤
│              Frontend (Next.js)                 │
│              生产模式 standalone                  │
├────────────────────────────────────────────────┤
│              Backend (FastAPI)                  │
│  Agent 编排 + 规则引擎 + LLM 提取 + 报告生成      │
├──────────────────┬─────────────────────────────┤
│   PostgreSQL 15  │        Redis 7              │
│   + pgvector     │  缓存 + 事件流 + 速率限制      │
└──────────────────┴─────────────────────────────┘
        可观测性 (可选): Jaeger + Prometheus + Grafana + Loki
```

## 环境要求

| 组件 | 最低版本 | 说明 |
|------|---------|------|
| Docker | 24.0+ | 容器运行时 |
| Docker Compose | 2.20+ | 服务编排 |
| Python | 3.12 | 后端运行环境 |
| Node.js | 22 LTS | 前端构建 |
| PostgreSQL | 15 + pgvector | 数据库 |
| Redis | 7 | 缓存 |

## 快速部署

### 1. 准备环境变量

```bash
cp .env.production.example .env.production
# 编辑 .env.production，填入真实密钥和 API Key
```

`.env.production` 不能提交到仓库。生产必填项：

| 分类 | 变量 |
|------|------|
| 数据库 | `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `DATABASE_URL` |
| Redis | `REDIS_URL` |
| DashScope/Qwen | `DASHSCOPE_API_KEY`, `DASHSCOPE_MODEL`, `LLM_BASE_URL` |
| 安全 | `JWT_SECRET`, `ENCRYPTION_KEY`, `JWT_ALGORITHM`, `JWT_EXPIRE_MINUTES` |
| CORS | `CORS_ORIGINS`，必须限制为真实生产域名 |
| 运行模式 | `ENV=production`, `DEBUG=false` |
| 端口/代理 | `NGINX_PORT`, `NGINX_SSL_PORT`, `API_BASE_URL` |

本地生产冒烟和 Docker 生产部署的地址不同：

- 本地生产冒烟：`DATABASE_URL` 使用 `localhost:5433`，`REDIS_URL` 使用 `localhost:6379`，前端 `NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api`。
- Docker 生产部署：`DATABASE_URL` 使用容器网络中的 `postgres:5432`，`REDIS_URL=redis://redis:6379/0`，前端 `NEXT_PUBLIC_API_URL=/api`。
- 前端生产访问域名由 DNS/nginx/证书配置决定，同时需要加入后端 `CORS_ORIGINS`。

### 2. 构建并启动

```bash
# 构建生产镜像
docker compose -f docker-compose.prod.yml build

# 启动所有服务
docker compose -f docker-compose.prod.yml up -d

# 查看状态
docker compose -f docker-compose.prod.yml ps

# 查看日志
docker compose -f docker-compose.prod.yml logs -f backend
```

### 3. 验证部署

```bash
# 健康检查
curl http://localhost:8000/health

# 就绪检查 (含 DB + Redis 连通性)
curl http://localhost:8000/ready

# API 文档
open http://localhost:8000/docs
```

### 4. 从 CI 部署

```bash
# 1. 拉取预构建镜像
docker pull ghcr.io/your-org/silver-risk-backend:v0.3.0
docker pull ghcr.io/your-org/silver-risk-frontend:v0.3.0

# 2. 使用部署脚本
chmod +x scripts/deploy.sh
./scripts/deploy.sh up v0.3.0
```

## 目录结构

```
silver-travel-risk/
├── docker-compose.prod.yml    # 生产 Docker Compose
├── docker-compose.observability.yml  # 可观测性栈 (可选)
├── nginx.prod.conf            # Nginx 生产配置
├── .env.production            # 环境变量 (不提交 Git)
├── .env.production.example    # 环境变量模板
├── backend/
│   ├── Dockerfile.prod        # 后端多阶段构建
│   └── docker-entrypoint.sh   # 启动脚本 (迁移 + uvicorn)
├── frontend/
│   └── Dockerfile.prod        # 前端多阶段构建 (standalone)
├── scripts/
│   └── deploy.sh              # 一键盘部署/回滚脚本
└── backups/
    └── db/                    # 数据库备份目录
```

## 金丝雀发布 (Canary Release)

### 流程

```
1. 构建 canary 镜像 → 2. 启动金丝雀实例 (独立端口)
→ 3. Nginx 分流 X% 流量 → 4. 观察期 (30min)
→ 5a. 全量发布 (promote) 或 5b. 回滚 (rollback)
```

### 启动金丝雀

```bash
# 在服务器上执行
./scripts/deploy.sh canary v0.3.1-canary 10

# 这会:
# 1. 拉取 canary 镜像
# 2. 在端口 8080 启动独立实例
# 3. 提示你配置 Nginx 流量分流
```

### 监控金丝雀指标

在 Grafana SLO Dashboard 中关注：
- 错误率 < 1%
- P95 延迟 < 5s
- Kill rule 触发无新回归
- 5 维评分与基线偏差 < 5%

### 全量发布

```bash
./scripts/deploy.sh promote
```

### 回滚

```bash
# 回滚到上一版本
./scripts/deploy.sh rollback

# 或指定版本
./scripts/deploy.sh rollback v0.2.5
```

## 特性开关 (Feature Flags)

所有灰度功能通过特性开关控制，无需重新部署。

### 管理 API

```bash
# 查看所有开关
curl -H "Authorization: Bearer <admin-token>" \
  http://localhost:8000/api/admin/feature-flags

# 启用金丝雀功能
curl -X PUT -H "Authorization: Bearer <admin-token>" \
  -H "Content-Type: application/json" \
  -d '{"enabled": true, "grayscale_pct": 20}' \
  http://localhost:8000/api/admin/feature-flags/react_agent_v2

# 恢复默认值
curl -X DELETE -H "Authorization: Bearer <admin-token>" \
  http://localhost:8000/api/admin/feature-flags/react_agent_v2
```

### 环境变量覆盖

```bash
# .env.production 中设置
FF_REACT_AGENT_V2=true    # 全局启用
FF_GRAYSCALE_PCT=20       # 灰度 20%
```

### 当前开关列表

| Key | 默认 | 说明 |
|-----|------|------|
| `react_agent_v2` | false | ReAct Agent V2 多轮自主推理 |
| `enhanced_analysis` | true | LLM 增强分析 (Phase 5) |
| `alert_agent` | true | 行中告警 Agent |
| `rag_retrieval` | false | RAG 知识库检索增强 |
| `mcp_tools` | false | MCP 外部工具 (天气/海拔/医院) |
| `langgraph_orchestrator` | true | LangGraph 编排器 |
| `supervisor_agent` | false | Supervisor 多 Agent 编排 |
| `cache_l2_redis` | true | L2 Redis 缓存层 |

## 监控与告警

### SLO 指标

| SLO | 目标 | 告警阈值 |
|-----|------|----------|
| 可用性 | 99.5% | < 99.0% |
| P95 延迟 | < 5s | > 10s |
| 错误率 | < 1% | > 5% |
| DashScope 月费用 | < ¥200 | > ¥150 (预警) |

### 访问监控面板

```bash
# 启动可观测性栈
docker compose -f docker-compose.prod.yml -f docker-compose.observability.yml up -d

# Grafana:  http://localhost:3000 (admin/admin)
# Jaeger:   http://localhost:16686
# Prometheus: http://localhost:9090
```

## 日常运维

### 日志查看

```bash
./scripts/deploy.sh logs backend     # 后端日志
./scripts/deploy.sh logs nginx       # Nginx 日志
docker compose -f docker-compose.prod.yml logs -f  # 全部日志
```

### 数据库备份

```bash
# 自动备份 (deploy.sh 在每次部署前自动执行)
# 手动备份:
docker compose -f docker-compose.prod.yml exec postgres \
  pg_dump -U silver_risk silver_risk | gzip > backup-$(date +%Y%m%d).sql.gz

# 恢复:
gunzip -c backup-20260521.sql.gz | \
  docker compose -f docker-compose.prod.yml exec -T postgres \
  psql -U silver_risk silver_risk
```

### 扩容

```bash
# 水平扩容后端
docker compose -f docker-compose.prod.yml up -d --scale backend=3
```

## 安全检查清单

- [ ] `.env.production` 中所有密钥已设置为强随机值
- [ ] `JWT_SECRET` ≥ 32 字符
- [ ] `ENCRYPTION_KEY` 为 Base64 编码的 32 字节密钥
- [ ] `DASHSCOPE_API_KEY` 已配置且使用国内 API
- [ ] 生产数据库密码不是默认值
- [ ] CORS_ORIGINS 限制为实际域名
- [ ] Nginx 安全头已启用 (X-Frame-Options, XSS-Protection 等)
- [ ] 健康数据确认走 AES-256-GCM 加密
- [ ] 日志确认不包含未脱敏的 PII

## 故障恢复

| 问题 | 操作 |
|------|------|
| 服务不可用 | `./scripts/deploy.sh health` 诊断 |
| 部署失败 | `./scripts/deploy.sh rollback` |
| 数据库损坏 | 从 `backups/db/` 恢复 |
| 内存不足 | `docker stats` 检查, 调整 `docker-compose.prod.yml` 中的 `deploy.resources.limits` |
| LLM API 不可用 | 规则引擎仍可独立评估 (LLM 为可选增强) |
