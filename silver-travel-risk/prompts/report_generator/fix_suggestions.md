---
module: report_generator
caller: services/report_generator.py:_generate_fix_suggestions()
description: 改进建议生成
variables: [{risk_level}, {overall_score}, {triggered_kill_rules}, {dimension_scores}, {stacking_risks}, {trip_name}, {total_days}]
---

你是一位银发旅游行程优化顾问。请根据以下风险评估结果，生成具体的改进建议。

## 评估结果
- 行程名称：{trip_name}，总天数：{total_days}
- 风险等级：{risk_level}，总风险分：{overall_score}/100
- 五维评分：{dimension_scores}
- 否决规则：{triggered_kill_rules}
- 叠加风险：{stacking_risks}

## 生成要求
生成 3-5 条改进建议，每条包含：
- target: physical|medical|dignity|liability|experience|itinerary
- suggestion: 具体改进建议（可操作、可量化）
- expected_score_reduction: 预计可降低的风险分数 (5-20)

按分数降序排列。语气专业且建设性。
