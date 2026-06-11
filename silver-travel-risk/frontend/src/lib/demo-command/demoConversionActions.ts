import type { DemoConversionAction, DemoReadinessItem } from "./demoCommandTypes";

export const demoConversionActions: DemoConversionAction[] = [
  {
    id: "pilot-discussion",
    title: { cn: "Start Pilot Discussion", en: "Start Pilot Discussion" },
    href: "/pilot-invitation",
    clientStage: { cn: "客户已认可问题和试点价值。", en: "Client accepts the problem and pilot value." },
    clientPreparation: { cn: "准备 3-5 条脱敏行程样本。", en: "Prepare 3-5 anonymized itinerary samples." },
    delivery: { cn: "试点邀请、范围说明和验收口径。", en: "Pilot invitation, scope, and acceptance criteria." },
    riskBoundary: { cn: "试点不等于正式采购或长期合同。", en: "Pilot is not formal procurement or long-term contract." },
  },
  {
    id: "internal-approval",
    title: { cn: "Prepare Internal Approval", en: "Prepare Internal Approval" },
    href: "/internal-approval-kit",
    clientStage: { cn: "客户需要内部立项或预算说明。", en: "Client needs internal approval or budget rationale." },
    clientPreparation: { cn: "明确 sponsor、预算范围和数据边界。", en: "Clarify sponsor, budget range, and data boundary." },
    delivery: { cn: "内部立项包和管理层摘要。", en: "Internal approval kit and management memo." },
    riskBoundary: { cn: "不替代客户正式审批文件。", en: "Does not replace client's formal approval document." },
  },
  {
    id: "close-kit",
    title: { cn: "Review Client Close Kit", en: "Review Client Close Kit" },
    href: "/client-close-kit",
    clientStage: { cn: "客户进入报价、采购或签约讨论。", en: "Client enters pricing, procurement, or contracting discussion." },
    clientPreparation: { cn: "确认试点目标、报价口径和合同参与方。", en: "Confirm pilot goals, pricing frame, and contract stakeholders." },
    delivery: { cn: "成交包、试点说明和商务下一步。", en: "Close kit, pilot framing, and commercial next step." },
    riskBoundary: { cn: "不构成合同或法律意见。", en: "Not contract or legal advice." },
  },
  {
    id: "sales-assets",
    title: { cn: "Generate Sales Assets", en: "Generate Sales Assets" },
    href: "/export-center",
    clientStage: { cn: "客户需要可转发、可内部讨论的材料。", en: "Client needs material they can forward and discuss internally." },
    clientPreparation: { cn: "确认客户名称、类型、用途和脱敏数据边界。", en: "Confirm client name, type, use case, and anonymized data boundary." },
    delivery: { cn: "Mock 销售资产预览和导出准备度矩阵。", en: "Mock sales asset preview and export readiness matrix." },
    riskBoundary: { cn: "真实 PDF / PPT / AI 未接入。", en: "Real PDF / PPT / AI is not connected." },
  },
];

export const demoReadinessItems: DemoReadinessItem[] = [
  {
    id: "core-product",
    label: { cn: "Core Product Demo", en: "Core Product Demo" },
    status: { cn: "Ready with mock / demo data", en: "Ready with mock / demo data" },
    tone: "ready",
  },
  {
    id: "client-closing",
    label: { cn: "Client Closing Pages", en: "Client Closing Pages" },
    status: { cn: "Ready", en: "Ready" },
    tone: "ready",
  },
  {
    id: "ai-authority",
    label: { cn: "AI Authority Pages", en: "AI Authority Pages" },
    status: { cn: "Ready", en: "Ready" },
    tone: "ready",
  },
  {
    id: "export-center",
    label: { cn: "Export Center", en: "Export Center" },
    status: { cn: "Sealed / Mock pipeline", en: "Sealed / Mock pipeline" },
    tone: "sealed",
  },
  {
    id: "pdf-ppt",
    label: { cn: "PDF / PPT Export", en: "PDF / PPT Export" },
    status: { cn: "Not connected", en: "Not connected" },
    tone: "not-connected",
  },
  {
    id: "ai-generation-api",
    label: { cn: "AI Generation API", en: "AI Generation API" },
    status: { cn: "Not connected", en: "Not connected" },
    tone: "not-connected",
  },
  {
    id: "client-data-storage",
    label: { cn: "Client Sensitive Data Storage", en: "Client Sensitive Data Storage" },
    status: { cn: "Not used", en: "Not used" },
    tone: "not-used",
  },
];
