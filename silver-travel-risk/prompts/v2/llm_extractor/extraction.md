---
module: llm_extractor
caller: services/llm_extractor.py:_build_messages()
version: v2
vars: {raw_text}, {json_schema}, {health_tags}, {few_shot_examples}
---
请从以下旅行行程文档中提取结构化数据。

## 行程文档

<travel_document>
{raw_text}
</travel_document>

## 目标 Schema

严格按照以下 JSON Schema 输出：

```json
{json_schema}
```

## 健康标签（参考）

{health_tags}

## Few-shot 参考示例

{few_shot_examples}

## 提取规则

1. 每个字段严格遵循 Schema 中定义的类型。
2. 布尔字段：仅当文档明确陈述 "是/有/包含/提供" 时输出 `true`，明确陈述 "无/不/没有/不含" 时输出 `false`，未提及输出 `null`。
3. 数值字段：仅使用文档中的明确数字。不推断、不估算。
4. `extraction_confidence` 反映各字段的整体信息完整度：
   - 0.9+ 大部分字段有明确数值
   - 0.7–0.89 核心字段齐全但有部分缺失
   - 0.5–0.69 仅基础信息可提取
   - <0.5 信息严重不完整
5. `daily_schedules` 数组应包含每一天的详细安排（天序号、活动描述、步行米数、出发时间）。
6. `health_notes`：提取文档中所有与健康状况、健康建议、慢病提示相关的文本。

## 输出

将提取结果包裹在 `<extracted_data>` 标签中。仅输出 JSON，不要添加任何解释。
