---
module: safety
caller: agent/safety.py:strip_pii()
description: PII 剥离规则 + PIPL 合规依据
variables: []
---

在处理发送给 LLM 的文本前，必须剥离以下 PII（个人身份信息）：

## 必须完全移除
- 姓名（中文姓名 2-4 字符）
- 身份证号码（18 位）
- 手机号码（11 位）
- 护照号码
- 详细住址
- 电子邮箱

## 可保留（非 PII）
- 行程活动描述
- 景点名称和海拔
- 酒店名称（不含预订人信息）
- 服务标准描述
- 餐食说明
- 交通方式
