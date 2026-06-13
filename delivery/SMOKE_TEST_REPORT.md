# 三层产品主线冒烟测试报告

测试日期：2026-06-13

测试范围：银发护航 · 银发出行风险智能平台三层演示主线。

本报告只覆盖当前本地演示版的前端主线验证，不代表生产上线验收。

## 验证命令

前端目录：

```powershell
cd silver-travel-risk/frontend
```

执行命令：

```powershell
npm run lint
npm run build
npm run test -- src/components/__tests__/ReportView.test.tsx
PHASE4_BASE_URL=http://127.0.0.1:3100 node scripts/phase4-growth-verify.mjs
```

## 验证结果

- `npm run lint`：通过。
- `npm run build`：通过。
- `npm run test -- src/components/__tests__/ReportView.test.tsx`：通过，12 passed。
- `PHASE4_BASE_URL=http://127.0.0.1:3100 node scripts/phase4-growth-verify.mjs`：通过。

## 覆盖范围

### 传播层

已覆盖：

- `/`
- `/solutions`
- `/scenarios`
- `/cases`
- `/pricing`
- `/book-demo`

验证重点：

- CTA 链路。
- 中文化。
- 静态预约表单反馈。
- 演示、脱敏、内部参考、待正式发布边界声明。

### 展示层

已覆盖：

- `/executive-dashboard`
- `/risk-heatmap`
- `/five-dimension-dashboard`
- `/benchmark`
- `/insurance`
- `/government`
- `/emergency-response`
- `/report-center`

验证重点：

- 高端风险科技产品展示感。
- 管理层总览、五维模型、风险热力、基准对标、保险协同、治理监管、应急联动和报告交付。
- 展示层截图归档。

### 核心层

已覆盖：

- `/workspace`
- `/upload`
- `/data-upload`
- `/assess`
- `/report`
- `/client/reports`

验证重点：

- 工作台、上传、风险评估、报告生成、客户报告访问。
- ReportView 中文断言。
- 报告导出语言选项仅出现在导出流程。

## 截图归档

- `delivery/screenshots/phase4-growth-layer`：传播层 14 张截图。
- `delivery/screenshots/three-layer-product-design-refresh`：展示层 16 张截图。
- 核心层截图：待补充核心层截图。

## 已知提示

- Next ESLint plugin warning 为既有提示，不阻塞 build。
- Vitest Vite CJS deprecation 为既有提示，不阻塞 ReportView 测试。

## 未执行项

- 未跑全量 Playwright。
- 未连接真实生产数据库。
- 未连接真实客户关系管理系统。
- 未发送真实邮件。
- 未接入真实客户数据。
- 未验证生产部署域名、HTTPS、备份恢复或生产监控。

## 统一边界声明

当前版本用于本地演示、客户沟通和试点前评估。

页面中的案例、洞察、白皮书、Benchmark、政策、保险、报价等内容包含演示数据、脱敏样例、内部参考或待正式发布内容。

本系统当前输出不构成法律意见、保险核保/理赔结论、医疗建议、投资建议或正式监管文件。

正式交付前需要客户授权数据、政策来源复核、保险条款复核和项目范围确认。
