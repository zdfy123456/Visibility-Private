import type { ExportAsset } from "./exportTypes";

export const clientDocumentExports: ExportAsset[] = [
  {
    id: "client-demo-summary",
    asset: {
      cn: "客户演示摘要 PDF",
      en: "Client Demo Summary PDF",
    },
    source: "/client-demo",
    audience: {
      cn: "CEO / 业务负责人 / 战略团队",
      en: "CEO / Business Lead / Strategy Team",
    },
    scenario: {
      cn: "首次客户演示后，用于内部转发与价值复述。",
      en: "Used after the first client demo for internal forwarding and value recap.",
    },
    status: {
      cn: "当前仅为演示导出占位",
      en: "Demo export placeholder only",
    },
    compliance: {
      cn: "需在真实客户版本中替换为脱敏数据。",
      en: "Requires anonymized client-specific data before real use.",
    },
    riskTag: {
      cn: "内部参考 / 非正式交付",
      en: "Internal reference / Not official delivery",
    },
    actionLabel: {
      cn: "导出 PDF",
      en: "Export PDF",
    },
    actionType: "export",
    format: "PDF",
  },
  {
    id: "pilot-invitation",
    asset: {
      cn: "试点邀请函 PDF",
      en: "Pilot Invitation PDF",
    },
    source: "/pilot-invitation",
    audience: {
      cn: "潜在试点客户 / 业务负责人 / 项目 sponsor",
      en: "Potential pilot client / Business owner / Project sponsor",
    },
    scenario: {
      cn: "用于推动客户进入 3-5 条脱敏行程的试点评估。",
      en: "Used to move a client into a 3-5 anonymized itinerary pilot.",
    },
    status: {
      cn: "Mock export only",
      en: "Mock export only",
    },
    compliance: {
      cn: "真实版本需明确试点范围、数据边界与责任限制。",
      en: "Real version must define pilot scope, data boundary, and liability limits.",
    },
    riskTag: {
      cn: "低风险 / 需客户确认",
      en: "Low risk / Requires client confirmation",
    },
    actionLabel: {
      cn: "生成邀请函",
      en: "Generate Invitation",
    },
    actionType: "export",
    format: "PDF",
  },
  {
    id: "internal-approval-memo",
    asset: {
      cn: "客户内部立项备忘录 PDF",
      en: "Internal Approval Memo PDF",
    },
    source: "/internal-approval-kit",
    audience: {
      cn: "客户内部管理层 / 财务 / 采购 / 风控",
      en: "Client management / Finance / Procurement / Risk team",
    },
    scenario: {
      cn: "帮助客户向内部解释预算、试点价值和立项必要性。",
      en: "Helps the client explain budget, pilot value, and approval rationale internally.",
    },
    status: {
      cn: "演示占位",
      en: "Placeholder only",
    },
    compliance: {
      cn: "不得替代客户内部正式审批文件。",
      en: "Does not replace the client's formal internal approval document.",
    },
    riskTag: {
      cn: "需客户内部复核",
      en: "Requires client-side review",
    },
    actionLabel: {
      cn: "导出备忘录",
      en: "Export Memo",
    },
    actionType: "export",
    format: "PDF",
  },
  {
    id: "client-close-kit",
    asset: {
      cn: "客户成交包 PDF",
      en: "Client Close Kit PDF",
    },
    source: "/client-close-kit",
    audience: {
      cn: "CEO / 商务团队 / 采购团队",
      en: "CEO / Business Team / Procurement",
    },
    scenario: {
      cn: "用于商务报价、试点讨论、采购推进和签约前沟通。",
      en: "Used for commercial proposal, pilot discussion, procurement, and pre-contract alignment.",
    },
    status: {
      cn: "Mock export only",
      en: "Mock export only",
    },
    compliance: {
      cn: "需客户专属审查，不构成正式合同或法律意见。",
      en: "Needs client-specific review. Not a contract or legal advice.",
    },
    riskTag: {
      cn: "需商务与法务复核",
      en: "Requires commercial and legal review",
    },
    actionLabel: {
      cn: "导出成交包",
      en: "Export Close Kit",
    },
    actionType: "export",
    format: "PDF",
  },
  {
    id: "whitepaper-preview",
    asset: {
      cn: "白皮书预览 PDF",
      en: "Whitepaper Preview PDF",
    },
    source: "/whitepaper-preview",
    audience: {
      cn: "政府 / 行业协会 / 文旅机构 / 大客户",
      en: "Government / Industry association / Tourism authority / Enterprise client",
    },
    scenario: {
      cn: "用于建立行业权威感、政策沟通和高层汇报。",
      en: "Used to build authority, support policy communication, and brief senior stakeholders.",
    },
    status: {
      cn: "占位内容，仅供演示",
      en: "Placeholder content for demo only",
    },
    compliance: {
      cn: "不构成正式监管标准或政府文件。",
      en: "Not an official regulatory standard or government document.",
    },
    riskTag: {
      cn: "需来源与口径复核",
      en: "Requires source and methodology review",
    },
    actionLabel: {
      cn: "导出白皮书",
      en: "Export Whitepaper",
    },
    actionType: "export",
    format: "PDF",
  },
];
