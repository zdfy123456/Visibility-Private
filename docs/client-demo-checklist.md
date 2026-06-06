# 客户演示前 Checklist

## A. 数据检查

- 是否生成新的真实评估 ID。
- 当前演示 ID 是否有效。
- 是否存在过期 mock data。
- 是否所有 mock/internal reference 已标注。
- 是否所有 placeholder 均显式标注为 placeholder only / not for formal assessment。
- 是否页面、报告、数据结构三层都能看出 dataStatus、sourceType、reviewStatus 或复核状态。
- Benchmark 来源是否显示。
- Benchmark 是否显示 sourceName、sourceUrl/pendingSourceUrl、sourceYear、metricDefinition、updateFrequency、dataStatus。
- Benchmark 是否明确当前为 mock/internal reference，正式交付需接入可追溯年度指标库。
- Government 政策复核状态是否显示。
- Government 是否显示 issuingAuthority、publicationDate、officialSourceUrl、jurisdiction、applicability。
- Government 是否显示 legalReviewStatus 和 complianceReviewStatus。
- Insurance 条款状态是否显示。
- Insurance 是否显示 policyDocumentName、policyDocumentType、authorizedCaseStatus、claimCaseSource、anonymizationStatus、complianceReviewStatus。
- Insurance 是否明确真实保单 PDF/Word、客户或保险方授权脱敏案例、保险合规复核仍待补齐。
- Dashboard 是否已用真实登录态验证。
- Dashboard 首屏截图是否已归档。
- Benchmark 数据状态是否已标注。
- Government 政策来源字段是否已补齐或标记 pending。
- Insurance 条款/案例来源字段是否已补齐或标记 pending。
- Investor 数字是否均标注 assumption/scenario/for discussion only。
- Investor 是否明确当前数字为沟通假设，不构成融资材料或投资建议。
- ¥280,000 试点样本是否已由客户授权；如未授权，是否仍标记为 placeholder。
- ¥280,000 试点样本是否明确 client-provided sample required、placeholder only、not for formal assessment。
- 是否提示正式评估需客户提供 3-5 条真实或脱敏行程。
- 所有 mock/internal reference/demo only 标签是否肉眼可见。
- 所有 mock/internal reference/placeholder 是否全站可见标注。
- 截图与演示 ID 是否为当次有效数据。

## B. 技术检查

- 前端服务是否启动。
- 后端服务是否启动。
- Redis 是否启动。
- Postgres 是否启动。
- LLM key 是否注入。
- 对象存储是否可用。
- 登录态是否有效。
- 报告导出是否可用。
- 登录流程是否使用真实 login/register，不通过伪造 token、localStorage 或绕过 AuthGate。

## C. 演示检查

- Dashboard 首屏是否正常。
- Benchmark 截图是否无固定栏遮挡。
- Government 页面是否无布局错位。
- Insurance hover/focus 是否可见。
- Report 是否可导出。
- Pricing 三档是否展示完整。
- Investor 数据假设是否展示。
- Pricing 页 ¥280,000 样本是否不会被误认为真实客户数据。
- Report 页 Benchmark/Insurance 模块是否显示数据来源和复核边界。
- 正式演示 ID、截图、报告和交付包路径是否已记录。
- 法务/保险合规复核状态是否已记录。

## D. 兜底材料

- 是否准备截图。
- 是否准备 PDF 报告样例。
- 是否准备 PPT 或讲解提纲。
- 是否准备无网络演示方案。
- 是否准备失败时解释话术。
- 是否准备 Dashboard 真实登录截图替代材料。
- 是否准备客户无法提供真实样本时的 placeholder 解释话术。

## E. 交付归档路径

- Dashboard 真实登录截图建议路径：`delivery/screenshots/dashboard-authenticated-first-screen.png`。
- 试点样本说明：`docs/pilot-sample-data.md`。
- Dashboard 截图流程：`docs/dashboard-authenticated-screenshot.md`。
- Benchmark 年度指标库说明：`docs/benchmark-annual-indicator-register.md`。
- Insurance 正式条款/案例接入说明：`docs/insurance-data-entry-guide.md`。

## F. 正式交付前禁止事项

- 禁止把 placeholder 包装为真实客户数据、真实评估结果或正式结论。
- 禁止伪造真实 benchmark 年度指标、来源 URL、政策权威结论、保险条款、理赔案例、投诉案例或投资数据。
- 禁止删除或弱化法律、保险、医疗、政府监管、投资相关风险提示。
- 禁止使用未经客户或保险方授权的真实个人信息、健康数据、保单文本、理赔案例或投诉案例。
- 禁止将 Investor 页面沟通假设直接用于融资材料、估值依据、投资建议或财务承诺。
- 禁止将 Government 页面内部解读作为法律意见、政策解释结论或政府监管判断。
- 禁止将 Insurance 页面内容作为核保、理赔、精算、保险销售建议或保险公司最终解释。
