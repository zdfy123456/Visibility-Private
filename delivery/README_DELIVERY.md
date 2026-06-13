# 银发护航三层客户演示包

项目名称：银发护航 · 银发出行风险智能平台

当前版本定位：本地客户演示 / 三层产品演示版

本交付包用于客户演示、内部讲解、试点前沟通和项目交付说明。它不是生产上线包，也不包含真实客户数据、真实政策库、真实保险条款库、客户关系管理系统或邮件系统接入。

## 三层产品结构

### 传播层：获客与权威塑造

传播层面向首次接触客户、渠道伙伴、保险合作初筛和银发旅游相关合作方，用于解释行业问题、建立专业信任、展示解决方案和引导预约演示。

核心路由：

- `/`
- `/solutions`
- `/scenarios`
- `/cases`
- `/pricing`
- `/book-demo`

### 展示层：成交演示与决策展示

展示层面向企业管理层、政府/园区、保险机构、投资人和决策会，用高端产品化界面展示风险总览、风险热力、五维模型、基准对标、保险协同、治理监管、应急联动和报告交付能力。

核心路由：

- `/executive-dashboard`
- `/risk-heatmap`
- `/five-dimension-dashboard`
- `/benchmark`
- `/insurance`
- `/government`
- `/emergency-response`
- `/report-center`

### 核心层：真实操作与交付能力

核心层面向项目负责人、运营团队、交付团队、技术评审和客户执行团队，用于展示工作台、数据接入、风险评估、报告生成和客户报告查看。

核心路由：

- `/workspace`
- `/upload`
- `/data-upload`
- `/assess`
- `/report`
- `/client/reports`

## 三条客户演示路线

### 路线 1：外部客户首次看到

```text
/ → /solutions → /scenarios → /cases → /pricing → /book-demo
```

适合对象：首次接触客户、渠道伙伴、保险合作初筛、银发旅游相关合作方。

讲解重点：行业问题 → 解决方案 → 场景痛点 → 案例样例 → 报价合作 → 预约演示。

### 路线 2：成交演示

```text
/executive-dashboard
→ /risk-heatmap
→ /five-dimension-dashboard
→ /benchmark
→ /insurance
→ /government
→ /emergency-response
→ /report-center
```

适合对象：企业管理层、政府/园区、保险机构、投资人、决策会。

讲解重点：管理层总览 → 区域风险 → 五维模型 → 基准对标 → 保险协同 → 治理监管 → 应急联动 → 报告交付。

### 路线 3：交付能力展示

```text
/workspace
→ /upload 或 /data-upload
→ /assess
→ /report
→ /client/reports
```

适合对象：项目负责人、运营团队、交付团队、技术评审、客户执行团队。

讲解重点：工作台 → 数据接入 → 风险评估 → 报告生成 → 客户交付。

## 截图目录

- `delivery/screenshots/phase4-growth-layer`：传播层 14 张截图。
- `delivery/screenshots/three-layer-product-design-refresh`：展示层 16 张截图。
- 核心层截图：待补充核心层截图。

## 验证结果摘要

最近一次主线验证结果：

- `npm run lint`：通过。
- `npm run build`：通过。
- `npm run test -- src/components/__tests__/ReportView.test.tsx`：通过，12 passed。
- `PHASE4_BASE_URL=http://127.0.0.1:3100 node scripts/phase4-growth-verify.mjs`：通过。

已知提示：

- Next ESLint plugin warning 为既有提示，不阻塞 build。
- Vitest Vite CJS deprecation 为既有提示，不阻塞 ReportView 测试。

## 不包含内容

本演示包不包含：

- 真实客户数据。
- 真实生产数据库连接。
- 真实客户关系管理系统接入。
- 真实邮件发送能力。
- 真实政策库建设。
- 真实保险条款库或核保/理赔系统接入。
- 生产部署凭证、密钥、`.env`、数据库 dump、`node_modules` 或 `.next` 生成物。

## 统一边界声明

当前版本用于本地演示、客户沟通和试点前评估。

页面中的案例、洞察、白皮书、Benchmark、政策、保险、报价等内容包含演示数据、脱敏样例、内部参考或待正式发布内容。

本系统当前输出不构成法律意见、保险核保/理赔结论、医疗建议、投资建议或正式监管文件。

正式交付前需要客户授权数据、政策来源复核、保险条款复核和项目范围确认。
