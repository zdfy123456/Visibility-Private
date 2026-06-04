# Artifact S3/MinIO E2E 与 PPTX 视觉回归

本项目的真实 S3/MinIO 凭据不得写入仓库。验证脚本只读取环境变量，并上传一个小文本对象，随后校验对象 metadata、下载内容、签名 URL 和清理结果。

## Storage provider 示例

本地开发默认使用 local provider，不需要对象存储凭据：

```powershell
ARTIFACT_STORAGE_PROVIDER=local
```

本地 MinIO smoke 使用项目脚本自动启动测试容器：

```powershell
cd G:\银发AI项目\silver-travel-risk\frontend
rtk npm run artifacts:e2e:minio:local
```

真实 AWS S3 示例：

```powershell
$env:ARTIFACT_E2E_ENABLED="true"
$env:ARTIFACT_STORAGE_PROVIDER="s3"
$env:ARTIFACT_STORAGE_BUCKET="your-artifact-bucket"
$env:ARTIFACT_STORAGE_REGION="ap-southeast-1"
$env:ARTIFACT_STORAGE_ACCESS_KEY_ID="..."
$env:ARTIFACT_STORAGE_SECRET_ACCESS_KEY="..."
$env:ARTIFACT_STORAGE_FORCE_PATH_STYLE="false"
$env:ARTIFACT_E2E_OBJECT_PREFIX="e2e/silver-risk"
$env:ARTIFACT_E2E_CLEANUP="true"
```

真实 MinIO / S3-compatible 示例：

```powershell
$env:ARTIFACT_E2E_ENABLED="true"
$env:ARTIFACT_STORAGE_PROVIDER="minio"
$env:ARTIFACT_STORAGE_BUCKET="your-artifact-bucket"
$env:ARTIFACT_STORAGE_REGION="us-east-1"
$env:ARTIFACT_STORAGE_ENDPOINT="https://minio.example.com"
$env:ARTIFACT_STORAGE_ACCESS_KEY_ID="..."
$env:ARTIFACT_STORAGE_SECRET_ACCESS_KEY="..."
$env:ARTIFACT_STORAGE_FORCE_PATH_STYLE="true"
$env:ARTIFACT_E2E_OBJECT_PREFIX="e2e/silver-risk"
$env:ARTIFACT_E2E_CLEANUP="true"
```

## 环境变量

必填：

- `ARTIFACT_E2E_ENABLED=true`
- `ARTIFACT_STORAGE_PROVIDER=s3` 或 `minio`
- `ARTIFACT_STORAGE_BUCKET`
- `ARTIFACT_STORAGE_ACCESS_KEY_ID`
- `ARTIFACT_STORAGE_SECRET_ACCESS_KEY`

常用可选：

- `ARTIFACT_STORAGE_REGION`，默认 `us-east-1`
- `ARTIFACT_STORAGE_ENDPOINT`，MinIO 通常需要，例如 `http://localhost:9000`
- `ARTIFACT_STORAGE_FORCE_PATH_STYLE=true`，MinIO 默认启用
- `ARTIFACT_STORAGE_PUBLIC_BASE_URL`
- `ARTIFACT_E2E_OBJECT_PREFIX`，默认 `e2e`
- `ARTIFACT_E2E_CLEANUP=true`，默认清理测试对象
- `ARTIFACT_E2E_STRICT=true`，缺少配置时返回失败；默认缺少配置时安全跳过

## 命令

```powershell
cd G:\银发AI项目\silver-travel-risk\frontend
rtk npm run artifacts:e2e:s3
```

脚本输出 JSON，`status=completed` 表示上传、`headObject`、`getObject` checksum、签名下载 URL 生成和清理确认完成。`status=skipped` 表示未设置 `ARTIFACT_E2E_ENABLED=true` 或缺少凭据；这不是云端验证成功。

失败时 `error.category` 会尽量区分：

- `credentials_or_permission`
- `bucket_not_found`
- `region`
- `network_or_endpoint`
- `force_path_style`
- `signed_url`
- `cleanup`

最小权限建议：

- bucket 级：`ListBucket`，仅当未来需要列举验证时使用；当前脚本不强依赖。
- object 级：`PutObject`、`GetObject`、`DeleteObject`，以及对应的 `HeadObject` 读取权限。
- scope 限制到 `ARTIFACT_E2E_OBJECT_PREFIX` 和 artifact 生产对象前缀，不要使用全账号权限。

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

如需让标准命令 `npm run artifacts:e2e:s3` 直接打到本地 MinIO，可复用 `docker-compose.test.yml` 并绑定推荐端口 `9000/9001`：

```powershell
cd G:\银发AI项目\silver-travel-risk
rtk powershell -NoProfile -Command '$env:TEST_MINIO_PORT="9000"; $env:TEST_MINIO_CONSOLE_PORT="9001"; $env:MINIO_ROOT_USER="minioadmin"; $env:MINIO_ROOT_PASSWORD="minioadmin"; $env:ARTIFACT_STORAGE_BUCKET="silvershield-artifacts"; docker compose -f docker-compose.test.yml up -d minio-test; docker compose -f docker-compose.test.yml run --rm minio-create-bucket'
```

MinIO console: `http://localhost:9001`

在 `silver-travel-risk/frontend/.env.local` 写入本地配置。该文件已被 `.gitignore` 忽略，不应提交：

```dotenv
ARTIFACT_STORAGE_PROVIDER=minio
ARTIFACT_STORAGE_BUCKET=silvershield-artifacts
ARTIFACT_STORAGE_REGION=us-east-1
ARTIFACT_STORAGE_ENDPOINT=http://localhost:9000
ARTIFACT_STORAGE_ACCESS_KEY_ID=minioadmin
ARTIFACT_STORAGE_SECRET_ACCESS_KEY=minioadmin
ARTIFACT_STORAGE_FORCE_PATH_STYLE=true
ARTIFACT_STORAGE_PUBLIC_BASE_URL=http://localhost:9000/silvershield-artifacts
ARTIFACT_E2E_ENABLED=true
ARTIFACT_E2E_CLEANUP=true
ARTIFACT_E2E_OBJECT_PREFIX=e2e/local
```

然后运行：

```powershell
cd G:\银发AI项目\silver-travel-risk\frontend
rtk npm run artifacts:e2e:s3
```

`artifacts:e2e:s3` 会读取 `silver-travel-risk/.env.local` 和 `silver-travel-risk/frontend/.env.local`；shell 环境变量优先级更高。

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

CI 已安装 LibreOffice 并在 `silver-travel-risk/frontend/test-baselines/pptx-visual/` 上执行 strict diff。稳定 baseline 目录固定为：

```text
silver-travel-risk/frontend/test-baselines/pptx-visual/
```

当前 baseline 来自已审查的本机 LibreOffice 渲染结果，文件名为 `phase4-report-preview.png`。当前 LibreOffice 批量转换会输出一个汇总 PNG 文件，不是 30 页逐页 PNG；如果后续需要逐页严格回归，应先改用更细粒度的 slide export 管线，再重新沉淀 baseline。

CI strict 失败时，下载 `pptx-visual-regression` artifact，审查：

- `silver-travel-risk/outputs/phase4-report-preview.pptx`
- `silver-travel-risk/outputs/pptx-visual-regression/`
- `silver-travel-risk/outputs/pptx-visual-diff/`

如果差异只是 CI Linux + LibreOffice + 字体栈造成的可接受变化，应使用 CI artifact 中的 PNG 重新审查并更新稳定 baseline。不要把 `outputs/` 临时目录直接提交。

本机运行时脚本会依次查找：

- `SOFFICE_PATH` 指定的二进制路径
- `SOFFICE_BIN` 指定的二进制路径
- Windows 常见路径 `C:\Program Files\LibreOffice\program\soffice.exe`
- Windows 常见路径 `C:\Program Files (x86)\LibreOffice\program\soffice.exe`
- macOS 常见路径 `/Applications/LibreOffice.app/Contents/MacOS/soffice`
- PATH 中的 `soffice` 或 `libreoffice`

如果本机安装器没有写入 PATH，可显式设置：

```powershell
$env:SOFFICE_PATH="C:\Program Files\LibreOffice\program\soffice.exe"
rtk npm run visual:pptx
```

安装提示：

- Windows：用管理员 PowerShell 执行 `winget install TheDocumentFoundation.LibreOffice`，或手动安装后设置 `SOFFICE_PATH`。
- macOS：`brew install --cask libreoffice`
- Ubuntu / CI：`sudo apt-get update && sudo apt-get install -y libreoffice`

### visual:pptx 模式

`PPTX_VISUAL_MODE=smoke`：

- 只验证 PPTX 可以导出 PNG。
- 找不到 LibreOffice 时安全 skip。
- 不做 baseline diff。

`PPTX_VISUAL_MODE=baseline`：

- 将当前导出的 PNG 写入 baseline 目录。
- 找不到 LibreOffice 时失败。
- 适合在 CI 等价环境中生成基线后人工审查。
- 当前 Windows LibreOffice 批量转换会输出一个汇总 PNG 文件；如果需要逐页 PNG baseline，后续应改用更细粒度的 slide export 管线。

`PPTX_VISUAL_MODE=strict`：

- 将当前 PNG 与 baseline 目录对比。
- baseline 不存在或为空时失败，并提示先运行 baseline。
- 输出 `PPTX_VISUAL_DIFF_DIR/pptx-visual-diff.json` 和 changed PNG 对照文件，便于 CI artifact 上传。

可选变量：

- `PPTX_VISUAL_INPUT`
- `PPTX_VISUAL_OUTPUT_DIR`
- `PPTX_VISUAL_BASELINE_DIR`，默认 `test-baselines/pptx-visual`
- `PPTX_VISUAL_DIFF_DIR`
- `PPTX_VISUAL_THRESHOLD`，0 到 1，默认 0。当前实现使用 PNG byte-level ratio；严格基线应尽量固定 OS、LibreOffice 和字体环境。

`outputs/` 已被 `.gitignore` 忽略，临时 PNG、diff 和本地 artifact 不应提交。已审查且用于 CI strict 的 baseline 才放入 `silver-travel-risk/frontend/test-baselines/pptx-visual/`。

## GitHub Actions Secrets

真实对象存储 E2E 默认不在普通 PR 强制执行。可在 GitHub Actions secrets 中配置：

- `ARTIFACT_E2E_ENABLED=true`
- `ARTIFACT_STORAGE_PROVIDER`
- `ARTIFACT_STORAGE_BUCKET`
- `ARTIFACT_STORAGE_REGION`
- `ARTIFACT_STORAGE_ENDPOINT`
- `ARTIFACT_STORAGE_ACCESS_KEY_ID`
- `ARTIFACT_STORAGE_SECRET_ACCESS_KEY`
- `ARTIFACT_STORAGE_FORCE_PATH_STYLE`
- `ARTIFACT_STORAGE_PUBLIC_BASE_URL`
- `ARTIFACT_E2E_OBJECT_PREFIX`
- `ARTIFACT_E2E_CLEANUP=true`

建议只在 `main`、`workflow_dispatch` 或 nightly 中启用真实对象存储 E2E。secrets 缺失时脚本会明确 skip；如果设置 `ARTIFACT_E2E_ENABLED=true` 且凭据错误，则应失败并输出分类错误。
