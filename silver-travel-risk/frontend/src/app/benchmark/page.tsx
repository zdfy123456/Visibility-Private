import BenchmarkTable from "@/components/BenchmarkTable";
import ExecutiveSummary from "@/components/ExecutiveSummary";
import RiskRadar from "@/components/RiskRadar";
import { buildBenchmarking } from "@/lib/benchmark";
import { buildSRIProfile } from "@/lib/sri";

const profile = buildSRIProfile({
  riskLevel: "风险可控",
  overallScore: 48,
  dimensionScores: { physical: 46, medical: 44, dignity: 22, liability: 52, experience: 37 },
  totalDays: 4,
  segment: "outbound",
  coverageGapCount: 2,
});

const benchmarking = buildBenchmarking({ sortBy: "average_readiness" });

export default function BenchmarkDashboardPage() {
  return (
    <div className="space-y-5">
      <ExecutiveSummary
        profile={profile}
        title="国家成熟度对标看板"
        description="对比目的地医疗、应急、适老基础设施和保险成熟度，服务线路上架决策。"
        topRisks={[
          "目的地医疗可达性低于成熟市场",
          "跨境保险理赔证据链不足",
          "转场无障碍能力存在区域差异",
          "应急响应成熟度影响承运责任",
          "适老服务标准未完全本地化",
        ]}
      />
      <div className="grid gap-5 xl:grid-cols-[0.8fr_1.2fr]">
        <RiskRadar profile={profile} />
        <BenchmarkTable benchmarking={benchmarking} />
      </div>
    </div>
  );
}
