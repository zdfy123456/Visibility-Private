import ExecutiveSummary from "@/components/ExecutiveSummary";
import JourneyLifecycleMap from "@/components/JourneyLifecycleMap";
import RiskHeatmap from "@/components/RiskHeatmap";
import RiskRadar from "@/components/RiskRadar";
import { buildSRIProfile } from "@/lib/sri";

const profile = buildSRIProfile({
  riskLevel: "高风险",
  overallScore: 66,
  dimensionScores: { physical: 72, medical: 61, dignity: 34, liability: 58, experience: 43 },
  totalDays: 5,
  dailyTitles: ["产品准入", "高峰转场", "医疗保障", "责任复核", "体验闭环"],
  coverageGapCount: 4,
  reportCount: 12,
});

const topRisks = [
  "高峰日体力负荷超过银发团常规阈值",
  "医疗转运路径和最近医院证据不足",
  "保险条款与高原/慢病暴露存在错配",
  "领队应急责任边界尚未落到岗位",
  "行程节奏影响投诉和复购稳定性",
];

export default function ReportDashboardPage() {
  return (
    <div className="space-y-5">
      <ExecutiveSummary
        profile={profile}
        title="报告前置风险情报看板"
        description="这是报告前置的管理层看板入口，仅用于组合风险研判，不生成文件导出，不替代真实单报告页。"
        topRisks={topRisks}
      />
      <div className="grid gap-5 xl:grid-cols-[0.8fr_1.2fr]">
        <RiskRadar profile={profile} />
        <RiskHeatmap profile={profile} />
      </div>
      <JourneyLifecycleMap profile={profile} />
    </div>
  );
}
