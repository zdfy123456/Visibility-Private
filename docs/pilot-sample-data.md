# ¥280,000 试点样本数据说明

当前项目已建立 3-5 条试点样本的数据结构，入口文件为：

- `silver-travel-risk/frontend/src/data/pilot-trip-samples.ts`

当前样本均为 `placeholder`，仅用于说明试点交付需要的数据字段，不代表真实客户行程或真实 SRI™ 评估结果。

## 字段要求

- `trip_id`
- `sample_type`: `anonymized` / `real` / `placeholder`
- `verification_status`: `pending` / `verified`
- `source_status`: `client-provided` / `internal-demo` / `pending`
- `traveler_profile_summary`
- `destination`
- `duration_days`
- `mobility_constraints`
- `medical_or_assistance_needs`
- `itinerary_complexity`
- `risk_flags`
- `sri_score_or_placeholder`
- `recommended_controls`
- `data_status`

## 交付边界

¥280,000 试点包可包含 3-5 条行程样本评估、试点评估报告、风险评分说明和改进建议。不包含正式法律意见、保险核保、理赔、精算、医疗诊断或政府监管结论。

正式交付前需客户确认数据授权、脱敏状态、样本真实性和复核责任。
