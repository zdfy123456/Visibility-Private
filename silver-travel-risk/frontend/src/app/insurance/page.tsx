import ExecutiveSummary from "@/components/ExecutiveSummary";
import InsuranceExposureMatrix from "@/components/InsuranceExposureMatrix";
import RiskMatrix, { type RiskMatrixItem } from "@/components/RiskMatrix";
import { buildInsuranceLiability } from "@/lib/insurance";
import { buildSRIProfile } from "@/lib/sri";

const profile = buildSRIProfile({
  riskLevel: "高风险",
  overallScore: 71,
  dimensionScores: { physical: 64, medical: 76, dignity: 28, liability: 74, experience: 39 },
  totalDays: 6,
  coverageGapCount: 5,
});

const liability = buildInsuranceLiability({
  riskLevel: profile.risk_level,
  dimensionScores: { physical: 64, medical: 76, dignity: 28, liability: 74, experience: 39 },
  healthTags: ["chronic-condition"],
  maxAltitude: 3200,
  nearestHospitalKm: 24,
  insuranceIncluded: false,
});

const risks: RiskMatrixItem[] = [
  {
    id: "ins-1",
    title: "既往症披露与承保责任不匹配",
    category: "医疗",
    probability: 82,
    impact: 88,
    residual: 85,
    owner: "保险合规",
  },
  {
    id: "ins-2",
    title: "高海拔免责条款触发概率高",
    category: "责任",
    probability: 78,
    impact: 86,
    residual: 82,
    owner: "产品风控",
  },
  {
    id: "ins-3",
    title: "紧急转运费用责任边界不清",
    category: "责任",
    probability: 72,
    impact: 84,
    residual: 78,
    owner: "运营中台",
  },
  {
    id: "ins-4",
    title: "基础旅游险无法覆盖真实暴露",
    category: "保险",
    probability: 69,
    impact: 79,
    residual: 74,
    owner: "采购与法务",
  },
  {
    id: "ins-5",
    title: "团员健康信息证据链不完整",
    category: "医疗",
    probability: 63,
    impact: 76,
    residual: 70,
    owner: "客服中台",
  },
];

export default function InsuranceDashboardPage() {
  return (
    <div className="space-y-5">
      <ExecutiveSummary
        profile={profile}
        title="保险责任暴露看板"
        description="将保险免责、承保缺口和运营留责合并到同一张风险视图。"
        topRisks={risks.map((item) => item.title)}
      />
      <RiskMatrix items={risks} />
      <InsuranceExposureMatrix liability={liability} />
    </div>
  );
}
