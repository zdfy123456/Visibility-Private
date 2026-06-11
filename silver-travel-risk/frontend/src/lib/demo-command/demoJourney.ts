import type { DemoJourneyStage } from "./demoCommandTypes";

export const demoJourneyStages: DemoJourneyStage[] = [
  {
    id: "product-proof",
    stageNumber: "01",
    title: { cn: "Product Proof / 产品能力证明", en: "Product Proof" },
    objective: {
      cn: "证明系统不是概念页，而是具备风险评分、五维裁判、报告生成和 benchmark 能力。",
      en: "Prove this is not a concept page, but a working system with risk scoring, five-dimension judgment, report generation, and benchmark capability.",
    },
    routes: ["/executive-dashboard", "/five-dimension-dashboard", "/report", "/benchmark"],
    recommendedDuration: { cn: "8-12 分钟", en: "8-12 minutes" },
    clientMindsetShift: {
      cn: "从“这是概念吗？”变成“系统确实能评估风险”。",
      en: "From 'Is this just a concept?' to 'The system can evaluate risk.'",
    },
    primaryCta: { cn: "进入客户场景讲解", en: "Move into client relevance" },
    riskBoundary: {
      cn: "演示数据和结果用于说明能力，正式评估需客户提供脱敏行程和人工复核。",
      en: "Demo data and outputs illustrate capability. Formal assessment requires anonymized client itineraries and human review.",
    },
  },
  {
    id: "client-understanding",
    stageNumber: "02",
    title: { cn: "Client Understanding / 客户价值理解", en: "Client Understanding" },
    objective: {
      cn: "帮助客户理解这个系统为什么和自己有关，能解决什么业务问题。",
      en: "Help the client understand why the system matters to them and what business problem it solves.",
    },
    routes: ["/client-demo", "/sales-deck-preview"],
    recommendedDuration: { cn: "6-8 分钟", en: "6-8 minutes" },
    clientMindsetShift: {
      cn: "从“和我有什么关系？”变成“这能解决我的业务问题”。",
      en: "From 'Why does this matter to me?' to 'This solves my business problem.'",
    },
    primaryCta: { cn: "确认客户试点兴趣", en: "Confirm pilot interest" },
    riskBoundary: {
      cn: "客户价值说明不等于正式承诺，范围和验收口径需在试点前确认。",
      en: "Client value framing is not a formal commitment. Scope and acceptance criteria must be confirmed before pilot.",
    },
  },
  {
    id: "internal-approval",
    stageNumber: "03",
    title: { cn: "Internal Approval / 内部立项推进", en: "Internal Approval" },
    objective: {
      cn: "帮助客户把项目带回公司内部，推动预算、试点、采购和决策。",
      en: "Help the client take the project internally and move budget, pilot, procurement, and decision-making forward.",
    },
    routes: ["/internal-approval-kit", "/pilot-invitation", "/client-close-kit"],
    recommendedDuration: { cn: "8-10 分钟", en: "8-10 minutes" },
    clientMindsetShift: {
      cn: "从“我觉得不错”变成“我可以拿回内部立项”。",
      en: "From 'This looks good' to 'I can take this back for internal approval.'",
    },
    primaryCta: { cn: "进入试点邀请或成交包", en: "Move to pilot invitation or close kit" },
    riskBoundary: {
      cn: "内部立项材料不能替代客户正式审批、合同或法律意见。",
      en: "Internal approval assets do not replace the client's formal approval, contract, or legal advice.",
    },
  },
  {
    id: "authority-building",
    stageNumber: "04",
    title: { cn: "Authority Building / 行业权威建设", en: "Authority Building" },
    objective: {
      cn: "证明系统不仅能做风险评估，还能帮助建立行业话语权、持续生产观点、教育客户和推动市场认知。",
      en: "Show that the system supports not only risk assessment, but also authority building, viewpoint production, client education, and market awareness.",
    },
    routes: [
      "/ai-authority-engine",
      "/content-factory",
      "/thought-leadership-library",
      "/distribution-playbook",
      "/prompt-command-center",
    ],
    recommendedDuration: { cn: "8-12 分钟", en: "8-12 minutes" },
    clientMindsetShift: {
      cn: "从“这是工具”变成“这是行业权威能力”。",
      en: "From 'This is a tool' to 'This is an authority-building capability.'",
    },
    primaryCta: { cn: "展示内容生产和传播路径", en: "Show content and distribution workflow" },
    riskBoundary: {
      cn: "权威传播内容需事实来源、合规边界和人工审核，不构成官方标准。",
      en: "Authority content requires sources, compliance boundaries, and human review. It is not an official standard.",
    },
  },
  {
    id: "sales-export",
    stageNumber: "05",
    title: { cn: "Sales Asset Export / 销售资产导出", en: "Sales Asset Export" },
    objective: {
      cn: "把页面内容转化为客户可带走、可转发、可内部审批、可推进试点的销售资产。",
      en: "Turn page content into sales assets clients can take away, forward, approve internally, and use to advance a pilot.",
    },
    routes: ["/export-center", "/whitepaper-preview", "/authority-standard"],
    recommendedDuration: { cn: "6-8 分钟", en: "6-8 minutes" },
    clientMindsetShift: {
      cn: "从“看过页面”变成“我能拿文件推进决策”。",
      en: "From 'I saw the pages' to 'I can use these assets to move the decision forward.'",
    },
    primaryCta: { cn: "进入试点、立项或成交路径", en: "Move into pilot, approval, or closing path" },
    riskBoundary: {
      cn: "当前导出为 mock / placeholder，不生成真实 PDF、PPT 或 AI 内容。",
      en: "Current export is mock / placeholder only. It does not generate real PDF, PPT, or AI content.",
    },
  },
];

export const personaJourneyEmphasis: Record<string, string[]> = {
  "travel-platform": ["product-proof", "client-understanding", "sales-export"],
  "insurance-company": ["product-proof", "internal-approval", "sales-export"],
  "government-tourism": ["product-proof", "authority-building", "sales-export"],
  investor: ["product-proof", "authority-building", "internal-approval"],
  "senior-service-group": ["product-proof", "client-understanding", "internal-approval"],
};
