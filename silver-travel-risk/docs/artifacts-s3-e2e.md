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

## 视觉回归 baseline

CI 已安装 LibreOffice 并执行 `npm run visual:pptx`。如果 `silver-travel-risk/outputs/pptx-visual-baseline/` 存在 PNG baseline，CI 使用 strict hash diff；否则先以 smoke 模式生成 `silver-travel-risk/outputs/pptx-visual-regression/`，供后续人工审查后沉淀 baseline。为降低字体差异误报，baseline 应在 CI 等价 Linux + LibreOffice 环境中生成。
