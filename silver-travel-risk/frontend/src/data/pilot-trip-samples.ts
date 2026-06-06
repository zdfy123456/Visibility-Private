import type { DataStatus, ReviewStatus, SourceType } from "@/lib/data-status";

export type PilotSampleType = "anonymized" | "real" | "placeholder";
export type PilotVerificationStatus = "pending" | "verified";
export type PilotSourceStatus = "client-provided" | "internal-demo" | "pending";

export interface PilotTripSample {
  trip_id: string;
  sample_type: PilotSampleType;
  verification_status: PilotVerificationStatus;
  source_status: PilotSourceStatus;
  traveler_profile_summary: string;
  destination: string;
  duration_days: number | null;
  mobility_constraints: string;
  medical_or_assistance_needs: string;
  itinerary_complexity: "low" | "medium" | "high" | "pending";
  risk_flags: string[];
  sri_score_or_placeholder: string;
  recommended_controls: string[];
  data_status: DataStatus;
  dataStatus: Extract<DataStatus, "placeholder" | "client_provided" | "anonymized">;
  sourceType: SourceType;
  reviewStatus: ReviewStatus;
  complianceNote: string;
  formalAssessmentNotice: string;
  notes: string;
}

export const pilotTripSamples: PilotTripSample[] = [
  {
    trip_id: "PILOT-PLACEHOLDER-01",
    sample_type: "placeholder",
    verification_status: "pending",
    source_status: "pending",
    traveler_profile_summary: "待客户提供或授权脱敏：70+ 银发团，含慢病/行动能力信息摘要。",
    destination: "待定目的地 A",
    duration_days: null,
    mobility_constraints: "pending，需客户提供行动能力、步行距离、上下车频率等信息。",
    medical_or_assistance_needs: "pending，需确认慢病、用药、陪护、目的地医疗可达性。",
    itinerary_complexity: "pending",
    risk_flags: ["待补行程强度", "待补医疗可达", "待补保险条款"],
    sri_score_or_placeholder: "pending SRI™ assessment",
    recommended_controls: ["获取客户授权样本", "完成脱敏处理", "运行 SRI™ 评估", "人工复核风险结论"],
    data_status: "placeholder",
    dataStatus: "placeholder",
    sourceType: "mock",
    reviewStatus: "pending_client_input",
    complianceNote:
      "client-provided sample required / placeholder only / not for formal assessment；正式评估需客户提供真实或脱敏行程并完成授权确认。",
    formalAssessmentNotice: "正式评估需客户提供 3-5 条真实或脱敏行程。",
    notes: "仅用于展示 ¥280,000 试点样本结构，不代表真实客户数据，不可用于正式评估。",
  },
  {
    trip_id: "PILOT-PLACEHOLDER-02",
    sample_type: "placeholder",
    verification_status: "pending",
    source_status: "pending",
    traveler_profile_summary: "待客户提供或授权脱敏：跨省休闲线银发客群。",
    destination: "待定目的地 B",
    duration_days: null,
    mobility_constraints: "pending，需确认日均步行、景区无障碍和转场距离。",
    medical_or_assistance_needs: "pending，需确认紧急联系人、用药连续性和医疗转运预案。",
    itinerary_complexity: "pending",
    risk_flags: ["待补交通转场", "待补服务商能力", "待补报告交付口径"],
    sri_score_or_placeholder: "pending SRI™ assessment",
    recommended_controls: ["客户确认样本范围", "补齐目的地 Benchmark", "输出试点评估报告"],
    data_status: "placeholder",
    dataStatus: "placeholder",
    sourceType: "mock",
    reviewStatus: "pending_client_input",
    complianceNote:
      "client-provided sample required / placeholder only / not for formal assessment；正式交付前需客户授权样本、脱敏记录和复核责任。",
    formalAssessmentNotice: "正式评估需客户提供 3-5 条真实或脱敏行程。",
    notes: "用于试点售前范围说明，正式交付前需替换为真实或脱敏样本，不代表正式结论。",
  },
  {
    trip_id: "PILOT-PLACEHOLDER-03",
    sample_type: "placeholder",
    verification_status: "pending",
    source_status: "pending",
    traveler_profile_summary: "待客户提供或授权脱敏：出境/跨境银发行程。",
    destination: "待定目的地 C",
    duration_days: null,
    mobility_constraints: "pending，需确认航班、转机、边检和目的地通行条件。",
    medical_or_assistance_needs: "pending，需确认跨境医疗、语言协助和救援服务。",
    itinerary_complexity: "pending",
    risk_flags: ["待补跨境医疗", "待补保险救援", "待补政策合规"],
    sri_score_or_placeholder: "pending SRI™ assessment",
    recommended_controls: ["接入真实保单文本", "政策来源复核", "准备客户评审会材料"],
    data_status: "placeholder",
    dataStatus: "placeholder",
    sourceType: "mock",
    reviewStatus: "pending_client_input",
    complianceNote:
      "client-provided sample required / placeholder only / not for formal assessment；跨境样本需额外确认保险、医疗、政策来源和脱敏授权。",
    formalAssessmentNotice: "正式评估需客户提供 3-5 条真实或脱敏行程。",
    notes: "不构成保险、法律、医疗、核保、理赔或政府监管判断，不可作为正式客户样本。",
  },
  {
    trip_id: "PILOT-PLACEHOLDER-04",
    sample_type: "placeholder",
    verification_status: "pending",
    source_status: "pending",
    traveler_profile_summary: "待客户提供或授权脱敏：康养/疗休养组合行程。",
    destination: "待定目的地 D",
    duration_days: null,
    mobility_constraints: "pending，需确认康养项目强度、场地无障碍和休息安排。",
    medical_or_assistance_needs: "pending，需确认健康服务边界，避免形成医疗诊断或治疗建议。",
    itinerary_complexity: "pending",
    risk_flags: ["待补健康服务边界", "待补投诉争议点", "待补交付验收标准"],
    sri_score_or_placeholder: "pending SRI™ assessment",
    recommended_controls: ["确认客户数据授权", "形成样本评估表", "输出试点总结报告"],
    data_status: "placeholder",
    dataStatus: "placeholder",
    sourceType: "mock",
    reviewStatus: "pending_client_input",
    complianceNote:
      "client-provided sample required / placeholder only / not for formal assessment；康养样本不得延伸为医疗诊断、治疗或保险结论。",
    formalAssessmentNotice: "正式评估需客户提供 3-5 条真实或脱敏行程。",
    notes: "正式使用前需客户确认样本真实性、脱敏状态和复核责任；当前不可用于正式评估。",
  },
];
