export type DataStatus =
  | "real_assessment"
  | "mock"
  | "internal_reference"
  | "placeholder"
  | "client_provided"
  | "anonymized"
  | "third_party_source"
  | "legal_review_required"
  | "verified"
  | "deprecated";

export type SourceType = "mock" | "client_authorized" | "internal_reference";

export type ReviewStatus = "pending_client_input" | "ready_for_assessment";

export type ComplianceStatus =
  | "pending_legal_review"
  | "pending_compliance_review"
  | "pending_insurance_compliance"
  | "internal_reviewed"
  | "compliance_reviewed"
  | "verified"
  | "ready_for_assessment"
  | "not_for_formal_assessment";

export interface DataStatusMeta {
  label: string;
  shortLabel: string;
  description: string;
  deliveryUse: string;
  className: string;
}

export const DATA_STATUS_META: Record<DataStatus, DataStatusMeta> = {
  real_assessment: {
    label: "真实评估",
    shortLabel: "真实",
    description: "来自当前系统评估链路的真实行程评估结果。",
    deliveryUse: "可用于受控演示和试点交付，正式交付前仍需人工复核。",
    className: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  mock: {
    label: "示例数据",
    shortLabel: "示例",
    description: "为商业演示构造的示例数据，不代表真实客户、真实政策或权威排名。",
    deliveryUse: "仅用于演示，正式交付前必须替换为可追溯数据源。",
    className: "border-amber-200 bg-amber-50 text-amber-800",
  },
  internal_reference: {
    label: "内部参考",
    shortLabel: "内部参考",
    description: "内部参考模型或内部假设口径，不等同于第三方权威数据。",
    deliveryUse: "可用于方案共创，正式交付前需确认来源、口径和复核责任。",
    className: "border-blue-200 bg-blue-50 text-blue-800",
  },
  placeholder: {
    label: "Placeholder",
    shortLabel: "Placeholder",
    description: "占位内容，仅用于展示结构或演示流程，不代表真实客户数据或正式结论。",
    deliveryUse: "不得用于正式评估；正式交付前必须替换为客户授权、脱敏或可追溯来源。",
    className: "border-orange-200 bg-orange-50 text-orange-800",
  },
  client_provided: {
    label: "客户提供",
    shortLabel: "客户数据",
    description: "由客户提供并需确认授权、脱敏和使用边界的数据。",
    deliveryUse: "可用于试点交付，需保留客户授权和数据处理记录。",
    className: "border-cyan-200 bg-cyan-50 text-cyan-800",
  },
  anonymized: {
    label: "已脱敏",
    shortLabel: "脱敏",
    description: "已按项目约定移除或模糊化个人敏感信息的数据。",
    deliveryUse: "仍需保留授权、脱敏方法和复核记录，方可进入正式评估。",
    className: "border-teal-200 bg-teal-50 text-teal-800",
  },
  third_party_source: {
    label: "第三方公开来源",
    shortLabel: "第三方",
    description: "来自公开第三方资料，需保留来源链接、年份和引用口径。",
    deliveryUse: "可用于报告引用，但正式发布前应复核原文和引用边界。",
    className: "border-violet-200 bg-violet-50 text-violet-800",
  },
  legal_review_required: {
    label: "待法务复核",
    shortLabel: "待复核",
    description: "涉及政策、法律、保险或合规解释，尚未完成正式复核。",
    deliveryUse: "不得作为正式法律、监管、核保或理赔结论。",
    className: "border-rose-200 bg-rose-50 text-rose-800",
  },
  verified: {
    label: "已复核",
    shortLabel: "已复核",
    description: "已按项目约定完成内部或外部复核。",
    deliveryUse: "可进入约定交付物，但仍不替代主管机关或专业机构最终判断。",
    className: "border-slate-300 bg-slate-100 text-slate-800",
  },
  deprecated: {
    label: "已过期",
    shortLabel: "过期",
    description: "数据、口径或引用已过期，不应继续用于客户结论。",
    deliveryUse: "仅用于历史追溯，不得用于当前交付判断。",
    className: "border-zinc-300 bg-zinc-100 text-zinc-700",
  },
};

export function getDataStatusMeta(status: DataStatus): DataStatusMeta {
  return DATA_STATUS_META[status];
}

export interface ComplianceStatusMeta {
  label: string;
  description: string;
  className: string;
}

export const COMPLIANCE_STATUS_META: Record<ComplianceStatus, ComplianceStatusMeta> = {
  pending_legal_review: {
    label: "待法务复核",
    description: "涉及政策、法律或监管解释，正式交付前需法务复核。",
    className: "border-rose-200 bg-rose-50 text-rose-800",
  },
  pending_compliance_review: {
    label: "待合规复核",
    description: "涉及客户交付、数据来源或合规边界，正式交付前需合规复核。",
    className: "border-amber-200 bg-amber-50 text-amber-800",
  },
  pending_insurance_compliance: {
    label: "待保险合规复核",
    description: "涉及保单条款、核保、理赔、精算或销售边界，正式交付前需保险合规复核。",
    className: "border-red-200 bg-red-50 text-red-800",
  },
  internal_reviewed: {
    label: "内部已读",
    description: "仅完成内部产品或研究复核，不等同于客户、法务或保险合规复核。",
    className: "border-blue-200 bg-blue-50 text-blue-800",
  },
  compliance_reviewed: {
    label: "合规已复核",
    description: "已按项目约定完成合规复核；仍不替代主管机关、法院、保险公司或专业机构最终判断。",
    className: "border-slate-300 bg-slate-100 text-slate-800",
  },
  verified: {
    label: "已复核",
    description: "已按当前数据结构标记为 verified；正式交付仍需按客户约定保留复核证据。",
    className: "border-slate-300 bg-slate-100 text-slate-800",
  },
  ready_for_assessment: {
    label: "可进入评估",
    description: "数据授权、来源和复核状态已达到本项目评估入口要求。",
    className: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  not_for_formal_assessment: {
    label: "不可正式评估",
    description: "当前内容为占位、示例或内部参考，不能作为正式评估输入或结论。",
    className: "border-orange-200 bg-orange-50 text-orange-800",
  },
};
