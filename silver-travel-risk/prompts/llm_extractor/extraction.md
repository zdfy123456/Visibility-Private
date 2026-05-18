---
module: llm_extractor
caller: services/llm_extractor.py:_build_messages()
description: 结构化提取模板
variables: [{raw_text}, {json_schema}]
---

请从以下行程文档中提取结构化数据。

## 行程文档

{raw_text}

## 输出格式要求

你的输出必须是合法的 JSON 对象，包含以下字段（未提及的字段设为 null）：

{json_schema}
