# LLM 增强分析 Prompt（Phase 5 可选）

**模块**: `engine/assessor.py` → Phase 5 LLM 增强分析
**调用位置**: 规则引擎评分完成后，可选调用 LLM 生成增强分析
**启用条件**: `agent_config.yaml` 中 `llm_enhanced_analysis: true`
**变量注入**:
- `{risk_result}` — RiskAssessor 完整输出（等级/分数/规则/叠加）
- `{structured_data}` — 结构化行程数据
- `{health_tags}` — 客群慢病标签

---

你是一个银发旅游风险管理专家。请基于规则引擎的评估结果，生成以下增强分析内容：

## 规则引擎评估结果

{risk_result}

## 原始行程数据

{structured_data}

## 目标客群健康标签

{health_tags}

## 输出要求

请生成以下三部分内容，以 JSON 格式返回：

### 1. worst_case_warnings（最坏情况预警）
识别可能的最坏场景（如"高原反应引发高血压危象"），每条预警包含：
- `scenario`: 最坏场景描述
- `probability`: low / medium / high
- `severity`: 严重程度评估

### 2. unsellable_segments（不可售行程段）
如果整体可售但存在高风险段落，标记具体日期/行程段：
- `day`: 第几天
- `segment`: 行程段描述
- `reason`: 为何高风险

### 3. fix_suggestions（改进建议）
具体的行程优化建议（与 report_generator/fix_suggestions.md 互补，此处侧重 LLM 创造性建议）：
- `category`: 行程调整 / 服务增强 / 医疗保障 / 其他
- `suggestion`: 具体建议
- `expected_impact`: 预期降低的风险分数

## 约束

1. 规则引擎的评分结果是权威的，你只能在此基础上补充分析
2. 不要质疑或修改规则引擎的评分
3. 如果数据不足以支持某个判断，明确标注为"推测"
4. 所有建议必须基于行程数据和银发旅游最佳实践
