# Artifact S3/MinIO E2E 验证

本项目的真实 S3/MinIO 凭据不得写入仓库。手动验证脚本只读取环境变量，并上传一个小文本对象，随后检查对象存在、生成短期下载 URL，最后清理测试对象。

## 环境变量

必填：

- `ARTIFACT_STORAGE_PROVIDER=s3` 或 `minio`
- `ARTIFACT_STORAGE_BUCKET`
- `ARTIFACT_STORAGE_ACCESS_KEY_ID`
- `ARTIFACT_STORAGE_SECRET_ACCESS_KEY`

常用可选：

- `ARTIFACT_STORAGE_REGION`，默认 `us-east-1`
- `ARTIFACT_STORAGE_ENDPOINT`，MinIO 通常需要，例如 `http://localhost:9000`
- `ARTIFACT_STORAGE_FORCE_PATH_STYLE=true`，MinIO 默认启用
- `ARTIFACT_E2E_STRICT=true`，缺少配置时返回失败；默认缺少配置时安全跳过

## 命令

```powershell
cd G:\银发AI项目\silver-travel-risk\frontend
rtk npm run artifacts:e2e:s3
```

脚本输出 JSON，`status=completed` 表示上传、存在性检查、签名下载 URL 生成和清理流程完成；`status=skipped` 表示缺少凭据且未启用 strict。

## 本地 MinIO E2E

没有真实 S3/MinIO 凭据时，可用本地 MinIO smoke 跑完整上传、HEAD、签名 URL 生成和清理链路：

```powershell
cd G:\银发AI项目\silver-travel-risk\frontend
rtk npm run artifacts:e2e:minio:local
```

该脚本会通过 `docker-compose.test.yml` 启动 `minio-test`，创建默认 bucket `silver-risk-artifacts-e2e`，并在测试结束后移除 MinIO 测试容器。可选变量：

- `TEST_MINIO_PORT`，默认 `59000`
- `TEST_MINIO_CONSOLE_PORT`，默认 `59001`
- `MINIO_ROOT_USER`，默认 `minioadmin`
- `MINIO_ROOT_PASSWORD`，默认 `minioadmin`
- `ARTIFACT_STORAGE_BUCKET`，默认 `silver-risk-artifacts-e2e`
- `ARTIFACT_E2E_KEEP_MINIO=true`，测试后保留 MinIO 容器便于手动排查

## PostgreSQL / pgvector 测试库

生产级 migration 验证使用隔离测试库，不复用本地开发库或生产库。项目提供 `docker-compose.test.yml`，使用 `pgvector/pgvector:pg15`，默认映射到本机 `55433`，数据目录使用 `tmpfs`，容器销毁后不保留测试数据。

```powershell
cd G:\银发AI项目\silver-travel-risk
rtk powershell -NoProfile -Command '$env:TEST_POSTGRES_PORT="55433"; $env:POSTGRES_USER="postgres"; $env:POSTGRES_PASSWORD="postgres"; $env:POSTGRES_DB="silver_risk_test"; docker compose -f docker-compose.test.yml up -d postgres-test'
```

连接字符串只应来自环境变量：

```powershell
$env:DATABASE_URL="postgresql+asyncpg://postgres:postgres@localhost:55433/silver_risk_test"
```

确认 pgvector：

```powershell
rtk powershell -NoProfile -Command '$env:TEST_POSTGRES_PORT="55433"; docker compose -f docker-compose.test.yml exec -T postgres-test psql -U postgres -d silver_risk_test -c "CREATE EXTENSION IF NOT EXISTS vector; SELECT extname FROM pg_extension WHERE extname = ''vector'';"'
```

## Alembic 验证

在测试库上执行完整升降级链路：

```powershell
cd G:\银发AI项目\silver-travel-risk\backend
rtk powershell -NoProfile -Command '$env:DATABASE_URL="postgresql+asyncpg://postgres:postgres@localhost:55433/silver_risk_test"; $env:JWT_SECRET="phase6-test-jwt-secret-that-is-long-enough"; $env:ENCRYPTION_KEY=""; python -m alembic upgrade head'
rtk powershell -NoProfile -Command '$env:DATABASE_URL="postgresql+asyncpg://postgres:postgres@localhost:55433/silver_risk_test"; $env:JWT_SECRET="phase6-test-jwt-secret-that-is-long-enough"; $env:ENCRYPTION_KEY=""; python -m alembic check'
rtk powershell -NoProfile -Command '$env:DATABASE_URL="postgresql+asyncpg://postgres:postgres@localhost:55433/silver_risk_test"; $env:JWT_SECRET="phase6-test-jwt-secret-that-is-long-enough"; $env:ENCRYPTION_KEY=""; python -m alembic downgrade 005_remediation_records'
rtk powershell -NoProfile -Command '$env:DATABASE_URL="postgresql+asyncpg://postgres:postgres@localhost:55433/silver_risk_test"; $env:JWT_SECRET="phase6-test-jwt-secret-that-is-long-enough"; $env:ENCRYPTION_KEY=""; python -m alembic upgrade head'
```

`alembic check` 必须输出 `No new upgrade operations detected.`。`007_align_model_schema` 用于补齐历史模型与 migration 的漂移，包括 `pii_audit_logs`、RAG 向量维度、timestamp nullability、必要索引和 comments。

## Vitest / typecheck

前端类型检查入口：

```powershell
cd G:\银发AI项目\silver-travel-risk\frontend
rtk npm run typecheck
rtk npm run test
```

API service 测试使用 MSW same-origin handler，避免把当前客户端的 `/api` 路由实现误判为 `http://localhost:8000` 绝对地址。benchmark fixture 断言应跟随 `benchmark-cases.json` 的当前事实更新。

## 视觉回归 baseline

CI 已安装 LibreOffice 并执行 `npm run visual:pptx`。如果 `silver-travel-risk/outputs/pptx-visual-baseline/` 存在 PNG baseline，CI 使用 strict hash diff；否则先以 smoke 模式生成 `silver-travel-risk/outputs/pptx-visual-regression/`，供后续人工审查后沉淀 baseline。为降低字体差异误报，baseline 应在 CI 等价 Linux + LibreOffice 环境中生成。

本机运行时脚本会依次查找：

- `SOFFICE_PATH` 指定的二进制路径
- PATH 中的 `soffice` 或 `libreoffice`
- Windows 常见路径 `C:\Program Files\LibreOffice\program\soffice.exe`

如果本机安装器没有写入 PATH，可显式设置：

```powershell
$env:SOFFICE_PATH="C:\Program Files\LibreOffice\program\soffice.exe"
rtk npm run visual:pptx
```
