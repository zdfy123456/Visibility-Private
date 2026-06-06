import type { DataStatus } from "@/lib/data-status";

export type InsuranceClauseType = "coverage" | "exclusion" | "claim" | "complaint" | "note";
export type InsuranceClauseSourceType =
  | "policy_terms"
  | "claim_case"
  | "complaint_case"
  | "internal_reference"
  | "mock";
export type PolicyDocumentType = "pdf" | "word" | "text" | "unknown";
export type AuthorizedCaseStatus = "pending_authorization" | "client_authorized" | "public_source" | "not_applicable";
export type ClaimCaseSource = "client_authorized_case" | "insurer_authorized_case" | "public_case" | "internal_reference" | "pending";
export type AnonymizationStatus = "placeholder" | "anonymized" | "not_applicable";
export type InsuranceComplianceReviewStatus =
  | "pending_insurance_compliance"
  | "internal_reviewed"
  | "verified";

export interface InsuranceClauseMapItem {
  id: string;
  policyName: string;
  insurer: string;
  clauseType: InsuranceClauseType;
  clauseTitle: string;
  clauseText: string;
  sourceType: InsuranceClauseSourceType;
  sourceDocument: string;
  sourceUrl: string | null;
  effectiveDate: string;
  policyDocumentName: string;
  policyDocumentType: PolicyDocumentType;
  authorizedCaseStatus: AuthorizedCaseStatus;
  claimCaseSource: ClaimCaseSource;
  anonymizationStatus: AnonymizationStatus;
  applicableScenario: string;
  riskTag: string;
  reviewStatus: "unreviewed" | "internal_reviewed" | "legal_review_required" | "verified";
  notes: string;
  dataStatus: DataStatus;
  replacementPath: string;
  complianceReviewStatus: InsuranceComplianceReviewStatus;
  legalDisclaimer: string;
}

export interface InsuranceCaseEntry {
  case_id: string;
  case_type: "claim" | "complaint" | "dispute";
  anonymization_status: "placeholder" | "anonymized" | "not_applicable";
  anonymizationStatus: AnonymizationStatus;
  authorizedCaseStatus: AuthorizedCaseStatus;
  claimCaseSource: ClaimCaseSource;
  scenario_summary: string;
  outcome_summary: string;
  key_risk_lesson: string;
  source_status: "client_provided" | "internal_demo" | "pending";
  compliance_review_status: InsuranceComplianceReviewStatus;
  complianceReviewStatus: InsuranceComplianceReviewStatus;
  data_status: DataStatus;
  dataStatus: DataStatus;
  policyDocumentName: string;
  policyDocumentType: PolicyDocumentType;
  legalDisclaimer: string;
}

export const insuranceClauseTypeLabels: Record<InsuranceClauseType, string> = {
  coverage: "保障责任",
  exclusion: "免责条款",
  claim: "理赔触发",
  complaint: "投诉/争议",
  note: "核保提示",
};

export const insuranceClauseMap: InsuranceClauseMapItem[] = [
  {
    id: "IC-01",
    policyName: "银发旅行险示例方案 A",
    insurer: "示例保险公司",
    clauseType: "coverage",
    clauseTitle: "意外医疗与紧急救援保障",
    clauseText: "示例条款：在约定保障期间内，对旅行意外导致的医疗费用和紧急救援提供限额内保障。",
    sourceType: "mock",
    sourceDocument: "示例条款占位，不对应真实保险合同",
    sourceUrl: null,
    effectiveDate: "2026-06-05",
    policyDocumentName: "待接入真实保单文本 PDF/Word",
    policyDocumentType: "unknown",
    authorizedCaseStatus: "not_applicable",
    claimCaseSource: "pending",
    anonymizationStatus: "not_applicable",
    applicableScenario: "常规银发跟团游、城市休闲线路。",
    riskTag: "医疗转运",
    reviewStatus: "legal_review_required",
    notes: "示例条款，仅用于演示条款映射结构，正式交付需接入真实保单文本。",
    dataStatus: "mock",
    replacementPath: "接入客户指定保险产品条款 PDF/Word，逐条映射保障责任、限额、除外责任和报案义务。",
    complianceReviewStatus: "pending_insurance_compliance",
    legalDisclaimer: "不构成核保、理赔、精算或保险销售建议；正式使用以真实保险合同和保险合规复核为准。",
  },
  {
    id: "IC-02",
    policyName: "银发旅行险示例方案 A",
    insurer: "示例保险公司",
    clauseType: "exclusion",
    clauseTitle: "既往症及未披露健康状况免责",
    clauseText: "示例条款：对投保前已存在且未按要求披露的疾病或症状，保险人可按合同约定处理。",
    sourceType: "mock",
    sourceDocument: "示例条款占位，不对应真实保险合同",
    sourceUrl: null,
    effectiveDate: "2026-06-05",
    policyDocumentName: "待接入真实保单文本 PDF/Word",
    policyDocumentType: "unknown",
    authorizedCaseStatus: "not_applicable",
    claimCaseSource: "pending",
    anonymizationStatus: "not_applicable",
    applicableScenario: "慢病客群、需长期用药或存在心脑血管风险的行程。",
    riskTag: "既往症",
    reviewStatus: "legal_review_required",
    notes: "不代表任何具体保险公司条款，需由保险合规和法务复核。",
    dataStatus: "mock",
    replacementPath: "接入真实保单既往症、健康告知、除外责任和等待期条款，并保留页码/条款编号。",
    complianceReviewStatus: "pending_insurance_compliance",
    legalDisclaimer: "不构成核保、理赔、精算或保险销售建议；正式使用以真实保险合同和保险合规复核为准。",
  },
  {
    id: "IC-03",
    policyName: "高海拔旅行保障示例附加条款",
    insurer: "示例保险公司",
    clauseType: "exclusion",
    clauseTitle: "高海拔活动除外或限额",
    clauseText: "示例条款：超过约定海拔阈值的旅行活动可能触发除外责任或额外承保要求。",
    sourceType: "internal_reference",
    sourceDocument: "内部风险场景参考，待替换为真实附加险条款",
    sourceUrl: null,
    effectiveDate: "2026-06-05",
    policyDocumentName: "待接入高海拔/户外附加险条款 PDF/Word",
    policyDocumentType: "unknown",
    authorizedCaseStatus: "not_applicable",
    claimCaseSource: "internal_reference",
    anonymizationStatus: "not_applicable",
    applicableScenario: "高原、雪山、长距离徒步和氧气支持需求线路。",
    riskTag: "高海拔",
    reviewStatus: "legal_review_required",
    notes: "内部参考风险场景，正式项目需映射真实海拔阈值、附加险和救援条款。",
    dataStatus: "internal_reference",
    replacementPath: "接入高海拔、户外活动、紧急救援附加条款，标注真实海拔阈值、限额和除外情形。",
    complianceReviewStatus: "pending_insurance_compliance",
    legalDisclaimer: "内部参考不代表任何具体保险产品，不构成核保、理赔、精算或保险销售建议。",
  },
  {
    id: "IC-04",
    policyName: "脱敏理赔案例样例",
    insurer: "脱敏案例库",
    clauseType: "claim",
    clauseTitle: "医疗转运延迟导致费用争议",
    clauseText: "脱敏示例：高龄旅客突发不适后，因目的地转运路径不清导致费用归属和责任沟通争议。",
    sourceType: "claim_case",
    sourceDocument: "脱敏理赔案例占位，待接入客户授权或公开案例来源",
    sourceUrl: null,
    effectiveDate: "2026-06-05",
    policyDocumentName: "待关联真实保单文本和授权脱敏理赔案例",
    policyDocumentType: "unknown",
    authorizedCaseStatus: "pending_authorization",
    claimCaseSource: "pending",
    anonymizationStatus: "placeholder",
    applicableScenario: "目的地医疗资源弱、跨境或长距离转运线路。",
    riskTag: "理赔证据",
    reviewStatus: "internal_reviewed",
    notes: "当前为脱敏示例结构，不含真实个人信息。",
    dataStatus: "internal_reference",
    replacementPath: "接入客户授权的脱敏理赔案例或公开裁判/投诉案例，记录脱敏状态、来源和复核结论。",
    complianceReviewStatus: "pending_insurance_compliance",
    legalDisclaimer: "当前不是授权真实理赔案例，不构成理赔判断或保险销售建议。",
  },
  {
    id: "IC-05",
    policyName: "脱敏投诉案例样例",
    insurer: "脱敏案例库",
    clauseType: "complaint",
    clauseTitle: "保障说明与实际风险不匹配",
    clauseText: "脱敏示例：客户认为售前保障说明未覆盖高强度行程和既往症边界，产生投诉争议。",
    sourceType: "complaint_case",
    sourceDocument: "脱敏投诉案例占位，待接入客户授权或公开案例来源",
    sourceUrl: null,
    effectiveDate: "2026-06-05",
    policyDocumentName: "待关联真实保单文本和授权脱敏投诉案例",
    policyDocumentType: "unknown",
    authorizedCaseStatus: "pending_authorization",
    claimCaseSource: "pending",
    anonymizationStatus: "placeholder",
    applicableScenario: "销售说明不充分、保单责任边界未留痕的银发行程。",
    riskTag: "投诉争议",
    reviewStatus: "internal_reviewed",
    notes: "用于展示投诉/争议点映射，正式交付需客户授权案例或公开案例来源。",
    dataStatus: "internal_reference",
    replacementPath: "接入脱敏投诉/争议案例，补充处理结果、争议焦点和合规复核状态。",
    complianceReviewStatus: "pending_insurance_compliance",
    legalDisclaimer: "当前不是授权真实投诉案例，不构成理赔、核保、精算或保险销售建议。",
  },
];

export const insuranceCaseEntries: InsuranceCaseEntry[] = [
  {
    case_id: "CASE-CLAIM-PLACEHOLDER-01",
    case_type: "claim",
    anonymization_status: "placeholder",
    anonymizationStatus: "placeholder",
    authorizedCaseStatus: "pending_authorization",
    claimCaseSource: "pending",
    scenario_summary: "待接入客户授权脱敏理赔样本：高龄旅客医疗转运、既往症或保障额度争议。",
    outcome_summary: "pending，正式交付前不得填入未授权真实结果。",
    key_risk_lesson: "理赔案例需同时映射保单条款、行程风险、证据材料和处理结果。",
    source_status: "pending",
    compliance_review_status: "pending_insurance_compliance",
    complianceReviewStatus: "pending_insurance_compliance",
    data_status: "placeholder",
    dataStatus: "placeholder",
    policyDocumentName: "待接入真实保单文本 PDF/Word",
    policyDocumentType: "unknown",
    legalDisclaimer: "脱敏案例需客户或保险方授权；当前占位不构成理赔、核保、精算或保险销售建议。",
  },
  {
    case_id: "CASE-COMPLAINT-PLACEHOLDER-02",
    case_type: "complaint",
    anonymization_status: "placeholder",
    anonymizationStatus: "placeholder",
    authorizedCaseStatus: "pending_authorization",
    claimCaseSource: "pending",
    scenario_summary: "待接入脱敏投诉样本：售前保障说明、除外责任告知或高强度行程披露争议。",
    outcome_summary: "pending，需客户授权或公开来源后补齐。",
    key_risk_lesson: "投诉案例必须保留来源状态、脱敏状态和保险合规复核结论。",
    source_status: "pending",
    compliance_review_status: "pending_insurance_compliance",
    complianceReviewStatus: "pending_insurance_compliance",
    data_status: "placeholder",
    dataStatus: "placeholder",
    policyDocumentName: "待接入真实保单文本 PDF/Word",
    policyDocumentType: "unknown",
    legalDisclaimer: "脱敏案例需客户或保险方授权；当前占位不构成理赔、核保、精算或保险销售建议。",
  },
];
