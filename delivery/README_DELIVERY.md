# Silver Travel Risk 交付包说明

交付阶段：P2 部署验证、截图归档、交付包整理；P3 最终商业演示包装

## 启动说明

主应用目录：

```powershell
cd G:\银发AI项目\silver-travel-risk
```

本地生产模式推荐路径：

```powershell
rtk docker compose up -d postgres redis

cd G:\银发AI项目\silver-travel-risk\backend
rtk python -m alembic upgrade head
rtk python -m uvicorn app.main:app --host 127.0.0.1 --port 8000

cd G:\银发AI项目\silver-travel-risk\frontend
rtk powershell -NoProfile -Command '$env:NEXT_PUBLIC_API_URL="http://127.0.0.1:8000/api"; npm run build'
rtk npm run start -- -p 3000
```

如使用生产 Docker Compose，先复制并填写：

```powershell
cd G:\银发AI项目\silver-travel-risk
copy .env.production.example .env.production
rtk docker compose -f docker-compose.prod.yml up -d --build
```

## 交付包内容

- `README_DELIVERY.md`：交付包入口说明。
- `CHECKLIST.md`：P0/P1/P2 验收清单。
- `SMOKE_TEST_REPORT.md`：P2 生产模式冒烟验证报告。
- `ENVIRONMENT.md`：环境变量、migration 和部署前配置说明。
- `release-notes.md`：本次封版说明。
- `screenshots/`：生产模式截图归档。

## P3 商业演示包装索引

- `DEMO_SCRIPT.md`：3 分钟、8 分钟、15 分钟演示脚本，客户/政府/保险/投资人演示路径和技术问题备用话术。
- `COMMERCIAL_POSITIONING.md`：产品定位、客户价值主张和“非普通旅游工具、非简单 AI 聊天”的商业口径。
- `PRICING_PACKAGING.md`：基础演示版、专业交付版、政府/保险定制版、企业私有化部署版和 10 万以上报价逻辑。
- `GOVERNMENT_SCENARIO.md`：政府客户场景、适用部门、项目口径、交付物和政策法规数据边界。
- `INSURANCE_SCENARIO.md`：保险客户场景、可服务险种、输出结果、交付物和核保/精算/合规边界。
- `BENCHMARK_SCENARIO.md`：新加坡、日本等银发旅游 Benchmark 体系、指标结构、年度矩阵和 mock data 标注。
- `SCREENSHOT_INDEX.md`：截图与页面、材料用途、政府/保险/投资人适用关系。
- `CLIENT_FAQ.md`：客户答疑 FAQ，覆盖系统定位、数据、部署、安全、API、验收和商业化。
- `DEMO_RISK_CONTROL.md`：演示前检查、真实 ID 重新生成、401/404/LLM/网络失败备用方案和演示承诺边界。
- `FINAL_DEMO_NOTES.md`：最终演示真实 ID、访问地址、演示顺序、兜底方案和最终核对摘要。
- `PACKAGE_MANIFEST.md`：最终交付包目录结构、文件用途、必须/禁止交付内容、截图清单和验收方式。

## 不包含内容

本交付包不包含真实密钥、`.env`、`.env.production`、`node_modules`、`.next`、`venv`、临时日志或数据库 dump。

## 真实 ID 验收说明

静态 demo ID 的 404 不作为失败项。真实验收必须通过注册和上传评估流程重新生成真实 ID，再访问：

- `/assess/[真实ID]`
- `/report/[真实ID]`
- `/agent/[真实ID]`

## 当前状态

P2 已通过本地生产模式验证。

新真实 ID：

```text
5ee4f6eb-3ff1-44e9-85d8-418e3064f612
```

截图目录：

```text
delivery/screenshots/
```

本轮生产 Docker Compose 因当前机器未提供 `.env.production` 未直接启动；实际部署前应由运行环境从 `.env.production.example` 复制并填入真实生产变量。本轮未创建或提交真实 `.env.production`。
