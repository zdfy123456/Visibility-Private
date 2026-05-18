# 银发行程风险裁判系统 (Silver Travel Risk)

AI 驱动的银发旅游行程风险评估平台。

## 项目结构

```
apps/
  api/          FastAPI backend (Python)
  web/          Next.js 15 frontend (TypeScript)
modules/
  input_parser/     Document parser Agent interface
  risk_engine/      Risk assessment Agent interface
  travel_agent/     Full pipeline orchestrator
  report_generator/ Report generation Agent interface
specs/          Interface specs (JSON Schema)
```

## 快速开始

```bash
cp .env.example .env
docker compose up -d
```

Frontend: http://localhost:3000
Backend API: http://localhost:8000/docs
