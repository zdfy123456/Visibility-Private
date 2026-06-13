# 三层客户演示前检查清单

本清单用于每次客户演示前快速确认三层产品主线是否可讲、可看、可解释。检查时不需要连接真实客户关系管理系统、邮件系统或生产数据库。

## 1. 本地服务检查

- [ ] 已进入前端目录：`silver-travel-risk/frontend`。
- [ ] 已执行 `npm run build`。
- [ ] 如需本地预览，已执行 `npm run start` 或当前项目推荐的本地预览命令。
- [ ] 本地访问地址已确认。
- [ ] 演示前没有暴露真实密钥、真实客户数据或生产数据库连接。

## 2. 传播层检查

- [ ] `/` 可访问。
- [ ] `/solutions` 可访问。
- [ ] `/scenarios` 可访问。
- [ ] `/cases` 可访问。
- [ ] `/pricing` 可访问。
- [ ] `/book-demo` 可访问。
- [ ] 首页 CTA 可进入 `/book-demo`。
- [ ] `/book-demo` 静态表单可填写并出现中文反馈。
- [ ] 传播层页面主导航、按钮、标题和表单字段均为中文。
- [ ] 案例、洞察、报价页面可见脱敏样例、演示案例、内部参考或待正式发布等边界标记。

## 3. 展示层检查

- [ ] `/executive-dashboard` 可访问。
- [ ] `/risk-heatmap` 可访问。
- [ ] `/five-dimension-dashboard` 可访问。
- [ ] `/benchmark` 可访问。
- [ ] `/insurance` 可访问。
- [ ] `/government` 可访问。
- [ ] `/emergency-response` 可访问。
- [ ] `/report-center` 可访问。
- [ ] 展示层页面能说明管理层总览、风险热力、五维模型、基准对标、保险协同、治理监管、应急联动和报告交付。
- [ ] Benchmark、政策、保险内容有演示或内部参考边界。

## 4. 核心层检查

- [ ] `/workspace` 可访问。
- [ ] `/upload` 可访问。
- [ ] `/data-upload` 可访问。
- [ ] `/assess` 可访问。
- [ ] `/report` 可访问。
- [ ] `/client/reports` 可访问。
- [ ] 报告导出语言选项只出现在报告导出模块。
- [ ] 核心层页面强调工作台、数据接入、风险评估、报告生成和客户交付，不包装为营销页。

## 5. 截图与材料检查

- [ ] `delivery/screenshots/phase4-growth-layer` 存在。
- [ ] `delivery/screenshots/phase4-growth-layer` 包含 14 张传播层截图。
- [ ] `delivery/screenshots/three-layer-product-design-refresh` 存在。
- [ ] `delivery/screenshots/three-layer-product-design-refresh` 包含 16 张展示层截图。
- [ ] 核心层截图当前标记为待补充，不在本轮演示包内伪装为已完成截图归档。

## 6. 验证命令检查

- [ ] `npm run lint` 通过。
- [ ] `npm run build` 通过。
- [ ] `npm run test -- src/components/__tests__/ReportView.test.tsx` 通过。
- [ ] 如需复核传播层截图和 CTA，`PHASE4_BASE_URL=http://127.0.0.1:3100 node scripts/phase4-growth-verify.mjs` 通过。

## 7. 演示边界检查

- [ ] 已说明当前版本用于本地演示、客户沟通和试点前评估。
- [ ] 已说明页面中的案例、洞察、白皮书、Benchmark、政策、保险、报价等内容包含演示数据、脱敏样例、内部参考或待正式发布内容。
- [ ] 已说明当前输出不构成法律意见、保险核保/理赔结论、医疗建议、投资建议或正式监管文件。
- [ ] 已说明正式交付前需要客户授权数据、政策来源复核、保险条款复核和项目范围确认。
