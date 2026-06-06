# Insurance 正式条款与案例接入说明

入口文件：

- `silver-travel-risk/frontend/src/data/insurance-clause-map.ts`

当前条款和案例为 mock/internal reference，用于展示结构，不代表任何具体保险公司真实条款、核保结论、理赔结论或精算判断。

## 保单条款入口

正式接入时需要补齐：

- 保险公司
- 产品名称
- 条款标题
- 条款正文
- 来源文件
- 来源 URL 或文件路径
- 生效日期
- 适用场景
- 风险标签
- 保险合规复核状态
- 替换路径与备注

## 脱敏案例入口

正式接入时需要补齐：

- `case_id`
- `case_type`: `claim` / `complaint` / `dispute`
- `anonymization_status`
- `scenario_summary`
- `outcome_summary`
- `key_risk_lesson`
- `source_status`
- `compliance_review_status`

## 边界声明

本模块不构成保险建议、核保、理赔、精算、销售建议或法律意见。正式使用前需由保险合规、法务和客户授权责任方复核。
