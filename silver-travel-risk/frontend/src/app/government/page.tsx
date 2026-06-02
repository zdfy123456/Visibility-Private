import BenchmarkTable from "@/components/BenchmarkTable";
import ExecutiveSummary from "@/components/ExecutiveSummary";
import JourneyLifecycleMap from "@/components/JourneyLifecycleMap";
import RiskHeatmap from "@/components/RiskHeatmap";
import { buildBenchmarking } from "@/lib/benchmark";
import { buildSRIProfile } from "@/lib/sri";

const profile = buildSRIProfile({
  riskLevel: "风险可控",
  overallScore: 53,
  dimensionScores: { physical: 55, medical: 49, dignity: 41, liability: 57, experience: 33 },
  totalDays: 5,
  coverageGapCount: 3,
});

export default function GovernmentDashboardPage() {
  return (
    <div className="space-y-5">
      <ExecutiveSummary
        profile={profile}
        title="监管治理风险看板"
        description="面向监管和目的地治理的适老旅游风险监测视图，关注可解释评分和责任闭环。"
        topRisks={[
          "高强度行程缺少适老准入说明",
          "医疗和应急资源披露不完整",
          "责任链条在多服务商之间分散",
          "投诉敏感环节缺少前置控制",
          "目的地成熟度和线路强度不匹配",
        ]}
      />
      <RiskHeatmap profile={profile} />
      <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <BenchmarkTable benchmarking={buildBenchmarking({ sortBy: "average_readiness" })} />
        <JourneyLifecycleMap profile={profile} />
      </div>
    </div>
  );
}
