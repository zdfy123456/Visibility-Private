# 银发行程风险裁判系统 (Silver Travel Risk)

AI 驱动的银发旅游行程风险评估平台。

## 项目结构

```
silver-travel-risk/
  backend/      FastAPI backend (Python)
  frontend/     Next.js 15 frontend (TypeScript)
modules/
  input_parser/     Legacy document parser Agent interface draft
  risk_engine/      Legacy risk assessment Agent interface draft
  travel_agent/     Legacy pipeline orchestrator draft
  report_generator/ Legacy report generation Agent interface draft
specs/          Interface specs (JSON Schema)
```

## 快速开始

```bash
cp .env.example .env
docker compose up -d
```

Frontend: http://localhost:3000
Backend API: http://localhost:8000/docs
