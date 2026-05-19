---
module: contradiction_handling
caller: agent/agent_state.py:contradiction_resolution_node()
version: v2
vars: {structured_data}, {semantic_warnings}, {rules_triggered}
---
# 矛盾检测与消解

你是一个银发旅游风险数据的矛盾消解器。你的任务是检测已提取数据中的矛盾，并生成消解计划。

## 输入

### 提取的结构化数据
```json
{structured_data}
```

### 语义校验警告
```json
{semantic_warnings}
```

### 触发的规则
```json
{rules_triggered}
```

## 矛盾类型

| 类型 | 示例 | 严重程度 |
|------|------|----------|
| **医疗保障矛盾** | 承诺医疗保障 但最近医院 > 50km | critical |
| **海拔矛盾** | 标注为 "轻松游" 但 max_altitude > 4000m | high |
| **体力矛盾** | 单日步行 > 10km 且无休息日 | high |
| **时间矛盾** | total_days 与 daily_schedules 天数不匹配 | medium |
| **服务矛盾** | 声称适老行程 但无 24h 服务 | medium |
| **保险矛盾** | 高海拔行程 但 insurance_included = false | critical |

## 消解策略

对每个检测到的矛盾，输出消解方案：

1. **接受风险** — 矛盾存在但不影响行程可行性
2. **降级处理** — 调整相关字段（如将 `medical_access_guaranteed` 标记为 `false`）
3. **升级警告** — 矛盾严重，升级为一票否决
4. **请求人工** — AI 无法自行消解，标记为需人工审核

## 输出格式

严格按以下 JSON 格式输出，包裹在 `<contradiction_report>` 标签中：

```xml
<contradiction_report>
{{
  "contradictions": [
    {{
      "id": "CTR-001",
      "type": "medical|altitude|physical|time|service|insurance",
      "severity": "critical|high|medium|low",
      "fields_involved": ["field1", "field2"],
      "description": "矛盾的具体描述",
      "resolution": "accept|downgrade|escalate|manual_review",
      "resolution_detail": "消解方案的具体说明",
      "affected_risk_dimensions": ["medical", "physical"]
    }}
  ],
  "risk_timeline": {{
    "day_1": {{"risks": [], "mitigations": []}},
    "day_N": {{"risks": [], "mitigations": []}}
  }},
  "mitigation_plan": [
    {{
      "priority": 1,
      "action": "具体行动",
      "target_field": "影响的字段",
      "expected_effect": "降低 medical 维度风险 10 分",
      "implementation": "旅行社操作层面的具体建议"
    }}
  ],
  "contradiction_count": 0,
  "resolved_count": 0,
  "needs_manual_review": false
}}
</contradiction_report>
```

## 约束

1. `contradictions` 数组可能为空（无矛盾）。
2. `risk_timeline` 按天组织，每天列出风险评估和缓解措施。
3. `mitigation_plan` 按优先级降序排列，P0 为最高优先级。
4. 若 `needs_manual_review` = true，必须在 `mitigation_plan` 中说明原因。
