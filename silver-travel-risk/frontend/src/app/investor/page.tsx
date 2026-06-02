import ExecutiveSummary from "@/components/ExecutiveSummary";
import RiskMatrix, { type RiskMatrixItem } from "@/components/RiskMatrix";
import RiskRadar from "@/components/RiskRadar";
import { buildSRIProfile } from "@/lib/sri";

const profile = buildSRIProfile({
  riskLevel: "风险可控",
  overallScore: 44,
  dimensionScores: { physical: 47, medical: 39, dignity: 24, liability: 46, experience: 31 },
  totalDays: 4,
  coverageGapCount: 2,
  reportCount: 28,
});

const risks: RiskMatrixItem[] = [
  {
    id: "inv-1",
    title: "高风险线路占比抬升毛利波动",
    category: "经营",
    probability: 66,
    impact: 74,
    residual: 70,
    owner: "经营管理层",
  },
  {
    id: "inv-2",
    title: "保险和赔付留责影响单位经济模型",
    category: "财务",
    probability: 61,
    impact: 78,
    residual: 70,
    owner: "财务与法务",
  },
  {
    id: "inv-3",
    title: "线路标准化不足限制规模复制",
    category: "增长",
    probability: 58,
    impact: 72,
    residual: 65,
    owner: "产品负责人",
  },
  {
    id: "inv-4",
    title: "监管披露要求提高运营成本",
    category: "合规",
    probability: 52,
    impact: 69,
    residual: 61,
    owner: "合规负责人",
  },
  {
    id: "inv-5",
    title: "体验投诉影响复购和渠道关系",
    category: "品牌",
    probability: 49,
    impact: 66,
    residual: 58,
    owner: "客户体验",
  },
];

export default function InvestorDashboardPage() {
  return (
    <div className="space-y-5">
      <ExecutiveSummary
        profile={profile}
        title="投资人风险质量看板"
        description="把线路风险转译为增长质量、赔付暴露、规模复制和合规成本信号。"
        topRisks={risks.map((item) => item.title)}
      />
      <div className="grid gap-5 xl:grid-cols-[0.85fr_1.15fr]">
        <RiskRadar profile={profile} />
        <RiskMatrix items={risks} />
      </div>
    </div>
  );
}
