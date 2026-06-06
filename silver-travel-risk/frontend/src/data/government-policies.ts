import type { DataStatus } from "@/lib/data-status";

export type PolicyReviewStatus =
  | "unreviewed"
  | "internal_reviewed"
  | "legal_review_required"
  | "legal_reviewed";
export type PolicyComplianceReviewStatus =
  | "pending_compliance_review"
  | "internal_reviewed"
  | "compliance_reviewed";

export interface GovernmentPolicyReference {
  id: string;
  policyTitle: string;
  issuingAuthority: string;
  publishDate: string;
  publicationDate: string;
  effectiveDate: string;
  jurisdiction: string;
  applicableScope: string;
  applicability: string;
  officialSourceUrl: string | null;
  officialSourceStatus: "official_url_available" | "official_url_pending" | "internal_reference_only";
  reviewStatus: PolicyReviewStatus;
  legalReviewStatus: PolicyReviewStatus;
  complianceReviewStatus: PolicyComplianceReviewStatus;
  legalReviewer: string;
  lastReviewedAt: string;
  riskNote: string;
  summary: string;
  internalInterpretation: string;
  impactOnSeniorTravel: string;
  riskLevel: "低" | "中" | "高";
  suggestedAction: string;
  dataStatus: DataStatus;
}

export const policyReviewLabels: Record<PolicyReviewStatus, string> = {
  unreviewed: "未复核",
  internal_reviewed: "内部已读",
  legal_review_required: "待法务复核",
  legal_reviewed: "法务已复核",
};

export const governmentPolicies: GovernmentPolicyReference[] = [
  {
    id: "PR-01",
    policyTitle: "《积极应对人口老龄化中长期规划》",
    issuingAuthority: "中共中央、国务院",
    publishDate: "2019-11-21",
    publicationDate: "2019-11-21",
    effectiveDate: "2019-11-21",
    jurisdiction: "中国",
    applicableScope: "老龄服务体系、公共服务、银发经济和社会治理。",
    applicability: "可作为银发服务和公共治理背景引用；具体项目申报、监管解释和政策适配需法务/合规复核。",
    officialSourceUrl: "https://www.gov.cn/zhengce/2019-11/21/content_5454347.htm",
    officialSourceStatus: "official_url_available",
    reviewStatus: "legal_review_required",
    legalReviewStatus: "legal_review_required",
    complianceReviewStatus: "pending_compliance_review",
    legalReviewer: "未指定",
    lastReviewedAt: "2026-06-05",
    riskNote: "政策方向可作为试点背景，具体项目申报和合规表述需按主管机关原文复核。",
    summary: "强调积极应对人口老龄化，完善老年服务体系和社会参与机制。",
    internalInterpretation: "银发旅行风险治理可作为老龄友好服务和银发经济的数字化工具。",
    impactOnSeniorTravel: "支持将行程风险评估、服务适配和安全留痕纳入试点项目。",
    riskLevel: "中",
    suggestedAction: "正式材料引用前补充原文段落、页码和法务复核记录。",
    dataStatus: "third_party_source",
  },
  {
    id: "PR-02",
    policyTitle: "《健康中国行动（2019-2030年）》",
    issuingAuthority: "国务院健康中国行动推进委员会",
    publishDate: "2019-07-15",
    publicationDate: "2019-07-15",
    effectiveDate: "2019-07-15",
    jurisdiction: "中国",
    applicableScope: "公共健康、慢病管理、健康促进和老年健康服务。",
    applicability: "可作为健康风险管理背景引用；不得延伸为医疗诊断、治疗建议或监管结论。",
    officialSourceUrl: "https://www.gov.cn/xinwen/2019-07/15/content_5409694.htm",
    officialSourceStatus: "official_url_available",
    reviewStatus: "legal_review_required",
    legalReviewStatus: "legal_review_required",
    complianceReviewStatus: "pending_compliance_review",
    legalReviewer: "未指定",
    lastReviewedAt: "2026-06-05",
    riskNote: "健康政策引用不得延伸为医疗建议，行程适配仍需专业医疗意见。",
    summary: "强调健康促进、慢病防控和老年健康服务。",
    internalInterpretation: "SRI™ 的慢病披露、医疗可达和行程强度指标可映射健康风险管理。",
    impactOnSeniorTravel: "支持在银发行程中加强健康披露、用药连续性和医疗转运预案。",
    riskLevel: "中",
    suggestedAction: "将医疗相关表述限定为风险提示，避免形成诊疗建议。",
    dataStatus: "third_party_source",
  },
  {
    id: "PR-03",
    policyTitle: "Japan Long-Term Care Insurance System",
    issuingAuthority: "日本厚生劳动省及地方实施机构",
    publishDate: "2000-04-01",
    publicationDate: "2000-04-01",
    effectiveDate: "2000-04-01",
    jurisdiction: "日本",
    applicableScope: "长期照护、老年服务、护理资源和地方协同。",
    applicability: "仅作跨境政策研究参考；正式比较需补日文原文、翻译、引用页和法务/合规复核。",
    officialSourceUrl: "https://www.mhlw.go.jp/english/policy/care-welfare/care-welfare-elderly/",
    officialSourceStatus: "official_url_available",
    reviewStatus: "unreviewed",
    legalReviewStatus: "unreviewed",
    complianceReviewStatus: "pending_compliance_review",
    legalReviewer: "未指定",
    lastReviewedAt: "2026-06-05",
    riskNote: "跨境比较仅为政策研究参考，不代表对日本制度完整合规解读。",
    summary: "日本长期护理保险体系为老年照护资源配置提供制度背景。",
    internalInterpretation: "可作为高龄友好目的地服务成熟度的参考变量。",
    impactOnSeniorTravel: "用于解释日本市场在银发服务、护理资源和应急协同上的相对优势。",
    riskLevel: "低",
    suggestedAction: "正式白皮书需补充日文原文、专家翻译和法务复核。",
    dataStatus: "internal_reference",
  },
  {
    id: "PR-04",
    policyTitle: "Singapore Action Plan for Successful Ageing",
    issuingAuthority: "新加坡政府相关跨部门机构",
    publishDate: "2015-08-01",
    publicationDate: "2015-08-01",
    effectiveDate: "2015-08-01",
    jurisdiction: "新加坡",
    applicableScope: "积极老龄化、社区支持、健康、交通和跨部门协同。",
    applicability: "仅作城市型适老服务 benchmark 参考；正式交付前需补官方文件 URL 和复核记录。",
    officialSourceUrl: null,
    officialSourceStatus: "official_url_pending",
    reviewStatus: "unreviewed",
    legalReviewStatus: "unreviewed",
    complianceReviewStatus: "pending_compliance_review",
    legalReviewer: "未指定",
    lastReviewedAt: "2026-06-05",
    riskNote: "正式材料需补充具体文件 URL、发布日期、发布机关页面和引用段落。",
    summary: "强调政府、社区和商业机构共同支持积极老龄化。",
    internalInterpretation: "适合作为城市型目的地适老服务和跨部门治理的 benchmark 参考。",
    impactOnSeniorTravel: "支持将医疗、交通、社区支持和保险协同纳入目的地成熟度评价。",
    riskLevel: "中",
    suggestedAction: "正式交付前补齐具体政策文件和引用段落。",
    dataStatus: "internal_reference",
  },
  {
    id: "PR-05",
    policyTitle: "Travel Insurance / Medical Evacuation Policy Practice",
    issuingAuthority: "保险合同与救援服务实践",
    publishDate: "2026-06-05",
    publicationDate: "2026-06-05",
    effectiveDate: "2026-06-05",
    jurisdiction: "跨市场参考",
    applicableScope: "旅行保险、医疗转运、免责条款和理赔证据。",
    applicability: "内部参考框架，不是法律、监管、保险产品或政府政策权威结论。",
    officialSourceUrl: null,
    officialSourceStatus: "internal_reference_only",
    reviewStatus: "legal_review_required",
    legalReviewStatus: "legal_review_required",
    complianceReviewStatus: "pending_compliance_review",
    legalReviewer: "未指定",
    lastReviewedAt: "2026-06-05",
    riskNote: "当前为内部参考框架，不代表任何具体保险产品条款。",
    summary: "旅行保险与医疗转运条款会影响高龄客群风险责任分配。",
    internalInterpretation: "保险模块应将行程风险映射到保障责任、免责条款和理赔证据。",
    impactOnSeniorTravel: "高海拔、既往症、医疗转运和保单错配是银发行程核心风险。",
    riskLevel: "高",
    suggestedAction: "正式项目必须接入真实保单文本并由保险/法务专家复核。",
    dataStatus: "internal_reference",
  },
];
