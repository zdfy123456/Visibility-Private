# LLM 提取器 — 提取提示词模板

**模块**: `services/llm_extractor.py`
**调用方**: `LLMExtractorTool._build_messages()`
**变量注入**:
- `{raw_text}` — 经 PII 剥离后的行程纯文本
- `{json_schema}` — 目标 JSON Schema（来自 `specs/llm_output_schema.json`）
- `{health_tags}` — 客群慢病标签（可选）

---

请从以下行程文档中提取结构化数据：

<travel_document>
{raw_text}
</travel_document>

## 客群标签

本次评估目标客群标签：{health_tags}

## 输出 JSON Schema

{json_schema}

请严格按照上述 Schema 输出 JSON，确保所有字段类型正确。
