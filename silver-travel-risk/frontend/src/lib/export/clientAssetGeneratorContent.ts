import type {
  ClientAssetOption,
  ClientTypeOption,
  DataSourceOption,
  UseCaseOption,
} from "./exportTypes";

export const clientTypeOptions: ClientTypeOption[] = [
  {
    id: "travel-platform",
    label: { cn: "旅行平台", en: "Travel Platform" },
    previewLabel: {
      cn: "银发旅行平台",
      en: "senior travel platform",
    },
  },
  {
    id: "insurance-company",
    label: { cn: "保险公司", en: "Insurance Company" },
    previewLabel: {
      cn: "保险公司",
      en: "insurance company",
    },
  },
  {
    id: "government-tourism",
    label: { cn: "政府或文旅部门", en: "Government / Tourism Authority" },
    previewLabel: {
      cn: "政府或文旅部门",
      en: "government or tourism authority",
    },
  },
  {
    id: "investor",
    label: { cn: "投资机构", en: "Investor" },
    previewLabel: {
      cn: "投资机构",
      en: "investment organization",
    },
  },
  {
    id: "senior-service-group",
    label: { cn: "银发服务集团", en: "Senior Service Group" },
    previewLabel: {
      cn: "银发服务集团",
      en: "senior service group",
    },
  },
];

export const useCaseOptions: UseCaseOption[] = [
  {
    id: "pilot-proposal",
    label: { cn: "试点建议", en: "Pilot Proposal" },
    previewSummary: {
      cn: "建议从 3-5 条脱敏行程开始，验证风险分层、整改建议和客户内部决策价值。",
      en: "Start with 3-5 anonymized itineraries to validate risk segmentation, remediation advice, and internal decision value.",
    },
  },
  {
    id: "procurement-approval",
    label: { cn: "采购立项", en: "Procurement Approval" },
    previewSummary: {
      cn: "重点说明业务问题、预算理由、试点边界、数据安全和人工复核机制。",
      en: "Emphasize the business problem, budget rationale, pilot boundary, data safety, and human review workflow.",
    },
  },
  {
    id: "authority-communication",
    label: { cn: "权威沟通", en: "Authority Communication" },
    previewSummary: {
      cn: "适合用于行业沟通、政策交流和高层汇报，但必须保留非监管标准声明。",
      en: "Useful for industry communication, policy dialogue, and executive briefing, with clear non-regulatory disclaimers.",
    },
  },
  {
    id: "insurance-partnership",
    label: { cn: "保险合作", en: "Insurance Partnership" },
    previewSummary: {
      cn: "面向保险合作时，建议聚焦核保前风险识别、责任边界、证据留痕和人工复核流程，避免表达为核保、理赔或精算结论。",
      en: "For insurance partnership, focus on pre-underwriting risk visibility, liability boundaries, evidence capture, and human review workflow without framing the output as underwriting, claims, or actuarial conclusions.",
    },
  },
  {
    id: "commercial-close",
    label: { cn: "商务成交", en: "Commercial Close" },
    previewSummary: {
      cn: "围绕客户痛点、试点范围、价格包装、责任边界和下一步会议推动成交。",
      en: "Frame client pain, pilot scope, pricing package, responsibility boundary, and next meeting steps for closing.",
    },
  },
];

export const clientAssetOptions: ClientAssetOption[] = [
  { id: "demo-summary", label: { cn: "客户演示摘要", en: "Client demo summary" } },
  { id: "pilot-invitation", label: { cn: "试点邀请函", en: "Pilot invitation" } },
  { id: "approval-memo", label: { cn: "内部立项备忘录", en: "Internal approval memo" } },
  { id: "close-kit", label: { cn: "客户成交包", en: "Client close kit" } },
  { id: "authority-brief", label: { cn: "权威沟通摘要", en: "Authority brief" } },
  { id: "distribution-plan", label: { cn: "30 天传播计划", en: "30-day distribution plan" } },
];

export const packageLanguageOptions = [
  { id: "cn", label: { cn: "中文", en: "Chinese" } },
  { id: "en", label: { cn: "English", en: "English" } },
  { id: "bilingual", label: { cn: "中英双语", en: "Bilingual" } },
] as const;

export const dataSourceOptions: DataSourceOption[] = [
  {
    id: "demo-only",
    label: { cn: "Demo placeholder data", en: "Demo placeholder data" },
  },
  {
    id: "internal-reference",
    label: { cn: "Internal reference only", en: "Internal reference only" },
  },
  {
    id: "client-anonymized",
    label: {
      cn: "Client-provided anonymized data",
      en: "Client-provided anonymized data",
    },
    disabled: true,
  },
];
