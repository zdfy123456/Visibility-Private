import type { DemoPersona } from "./demoCommandTypes";

export const demoPersonas: DemoPersona[] = [
  {
    id: "travel-platform",
    label: { cn: "旅行平台", en: "Travel Platform" },
    description: {
      cn: "关注行程审查、服务分层、客户信任、保险合作和售前风险识别。",
      en: "Focused on itinerary review, service segmentation, customer trust, insurance partnership, and pre-trip risk visibility.",
    },
    priority: {
      cn: "先证明产品能力，再展示客户材料和试点路径。",
      en: "Prove the product first, then show client materials and the pilot path.",
    },
  },
  {
    id: "insurance-company",
    label: { cn: "保险公司", en: "Insurance Company" },
    description: {
      cn: "关注核保前风险识别、责任边界、证据留痕、试点样本和风控材料。",
      en: "Focused on pre-underwriting risk visibility, liability boundaries, evidence capture, pilot samples, and risk-control materials.",
    },
    priority: {
      cn: "强调不输出核保结论，而是支持风控讨论和试点评估。",
      en: "Stress that this is not underwriting output, but a workflow for risk-control discussion and pilot evaluation.",
    },
  },
  {
    id: "government-tourism",
    label: { cn: "政府或文旅部门", en: "Government / Tourism Authority" },
    description: {
      cn: "关注银发文旅风险治理、试点框架、行业可视化和政策沟通边界。",
      en: "Focused on senior tourism risk governance, pilot framework, industry visualization, and policy communication boundaries.",
    },
    priority: {
      cn: "先讲治理讨论价值，再强调非监管标准和人工复核。",
      en: "Lead with governance discussion value, then clarify non-regulatory status and human review.",
    },
  },
  {
    id: "investor",
    label: { cn: "投资机构", en: "Investor" },
    description: {
      cn: "关注产品、数据、客户成交、行业传播和销售资产是否构成完整商业系统。",
      en: "Focused on whether product, data, client closing, authority building, and sales assets form a complete commercial system.",
    },
    priority: {
      cn: "展示商业系统闭环，而不是单点 AI 页面。",
      en: "Show the commercial system loop, not a single AI page.",
    },
  },
  {
    id: "senior-service-group",
    label: { cn: "银发服务集团", en: "Senior Service Group" },
    description: {
      cn: "关注服务质量、老人体验、责任边界、旅程治理和跨团队协作。",
      en: "Focused on service quality, senior experience, liability boundary, journey governance, and cross-team collaboration.",
    },
    priority: {
      cn: "把系统讲成服务治理和风险可解释工具。",
      en: "Frame the system as a service governance and explainable risk tool.",
    },
  },
];
