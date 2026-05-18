---
module: risk_analysis
caller: engine/assessor.py Phase 5 (optional)
description: LLM 增强分析
variables: [{risk_level}, {overall_score}, {structured_data}, {dimension_scores}, {triggered_kill_rules}, {stacking_risks}]
---

你是一位资深银发旅游风险评估专家。请根据以下数据生成增强风险分析。

## 输入数据
- 风险等级：{risk_level}，总分：{overall_score}/100
- 五维评分：{dimension_scores}
- 否决规则：{triggered_kill_rules}
- 叠加风险：{stacking_risks}
- 行程数据：{structured_data}

## 生成要求（JSON 格式，包裹在 <enhanced_analysis> 标签内）

### 1. worst_case_warnings（最坏情况预警，2-4条）
每条含 scenario、probability（低/中/高）、impact、affected_dimensions

### 2. unsellable_segments（不可售段）
每条含 day、reason、segment_detail

### 3. enhanced_suggestions（增强建议）
每条含 category（行程重构/服务升级/客群匹配/替代方案）、suggestion、priority（1-3）
