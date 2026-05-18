# Shared — 前后端共享类型 & Mock 数据

银发行程风险裁判系统的唯一类型源 (Single Source of Truth)。

## 目录结构

```
shared/
├── README.md
├── types/
│   └── index.ts              # TypeScript 类型定义 (前端用)
├── schemas/
│   └── pydantic_models.py    # Python Pydantic 模型 (后端用)
└── mocks/
    └── mock_data.json        # Mock 数据 (前端/后端测试共用)
```

## 生成来源 (specs/*.json)

| Spec | 提取内容 |
|------|----------|
| `specs/llm_output_schema.json` | StructuredItinerary, DailySchedule |
| `specs/interfaces/risk_engine.json` | RiskAssessResult, DimensionScores, KillRule |
| `specs/interfaces/report_generator.json` | RiskReport, FixSuggestion |
| `specs/api_contracts/upload.json` | UploadResponseData, Itinerary |
| `specs/api_contracts/assess.json` | AssessResponseData |
| `specs/api_contracts/report.json` | RiskReport (API 视图) |
| `specs/interface_registry.json` | 字段交叉引用 |

## 使用方式

### 前端
```typescript
import type { StructuredItinerary, RiskReport, APIResponse } from "@/shared/types";
```

### 后端
```python
from shared.schemas.pydantic_models import StructuredItinerary, RiskAssessResult, APIResponse
```

### 测试
```python
import json
with open("shared/mocks/mock_data.json") as f:
    mocks = json.load(f)
data = StructuredItinerary(**mocks["structured_data"]["medium_risk"])
```

## 维护规则

1. 修改字段前先改 spec — specs/*.json 是唯一源
2. 同步更新 types/index.ts, schemas/pydantic_models.py, mocks/mock_data.json
3. 字段名不得单方面修改 — 前后端共用同一字段名
4. Mock 数据覆盖四种风险等级 + 边界情况 (all_nulls)
