"use client";

import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Bot,
  ClipboardCheck,
  FileSearch,
  Gauge,
  MapPin,
  Settings2,
  ShieldAlert,
} from "lucide-react";
import BenchmarkTable from "@/components/BenchmarkTable";
import DataStatusBadge from "@/components/common/DataStatusBadge";
import ExecutiveSummary from "@/components/ExecutiveSummary";
import InsuranceExposureMatrix from "@/components/InsuranceExposureMatrix";
import JourneyLifecycleMap from "@/components/JourneyLifecycleMap";
import RiskHeatmap from "@/components/RiskHeatmap";
import RiskMatrix, { type RiskMatrixItem } from "@/components/RiskMatrix";
import RiskRadar from "@/components/RiskRadar";
import FileUpload from "@/features/assessment/FileUpload";
import { useDashboard } from "@/features/dashboard/useDashboard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { buildBenchmarking } from "@/lib/benchmark";
import { buildInsuranceLiability } from "@/lib/insurance";
import { buildSRIProfile } from "@/lib/sri";
import {
  DIM_LABELS,
  RISK_LEVEL_HEX,
  type DashboardAlertSeverity,
  type DashboardRecentItinerary,
  type DimensionScores,
  type SRIProfile,
} from "@/lib/types";

const workflowSteps = [
  { label: "上传行程", icon: FileSearch },
  { label: "结构化抽取", icon: Activity },
  { label: "规则裁判", icon: Gauge },
  { label: "报告复核", icon: ClipboardCheck },
];

const severityTone: Record<DashboardAlertSeverity, string> = {
  info: "border-cyan-200 bg-cyan-50 text-cyan-800",
  warning: "border-amber-200 bg-amber-50 text-amber-800",
  critical: "border-red-200 bg-red-50 text-red-800",
};

const processingTone: Record<string, string> = {
  uploaded: "bg-slate-100 text-slate-700",
  processing: "bg-cyan-50 text-cyan-700",
  completed: "bg-emerald-50 text-emerald-700",
  failed: "bg-red-50 text-red-700",
};

const enterpriseFallbackScores: DimensionScores = {
  physical: 68,
  medical: 58,
  dignity: 32,
  liability: 64,
  experience: 42,
};

export default function DashboardView() {
  const { summary, isLoading, error } = useDashboard(6);

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  const recentItems = summary?.recent_itineraries ?? [];
  const latestCompleted = recentItems.find((item) => item.risk_level);
  const latestPending = recentItems.find((item) => item.status !== "completed");
  const latestAny = recentItems[0];

  const quickActions = [
    latestPending
      ? {
          label: "继续评估",
          description: latestPending.title,
          href: `/assess/${latestPending.id}`,
          icon: ClipboardCheck,
        }
      : null,
    latestCompleted
      ? {
          label: "查看报告",
          description: latestCompleted.title,
          href: `/report/${latestCompleted.id}`,
          icon: FileSearch,
        }
      : null,
    latestAny
      ? {
          label: "行中打卡",
          description: latestAny.title,
          href: `/live/${latestAny.id}`,
          icon: MapPin,
        }
      : null,
    latestAny
      ? {
          label: "Agent 轨迹",
          description: latestAny.title,
          href: `/agent/${latestAny.id}`,
          icon: Bot,
        }
      : null,
  ].filter(Boolean) as Array<{
    label: string;
    description: string;
    href: string;
    icon: typeof ClipboardCheck;
  }>;
  const enterpriseScores = summary?.dimension_averages ?? enterpriseFallbackScores;
  const enterpriseProfile = buildSRIProfile({
    riskLevel: summary?.metrics.high_risk_count ? "高风险" : "风险可控",
    overallScore: summary?.metrics.average_score ?? 62,
    dimensionScores: enterpriseScores,
    totalDays: 5,
    dailyTitles: ["产品准入", "高峰转场", "医疗保障", "责任复核", "体验闭环"],
    coverageGapCount: summary?.metrics.remediation_total ?? 3,
    agencyAverages: summary?.dimension_averages,
    reportCount: summary?.metrics.completed_count ?? 0,
  });
  const enterpriseTopRisks = buildEnterpriseTopRisks(enterpriseProfile, summary?.priority_actions);
  const enterpriseRiskMatrix = buildEnterpriseRiskMatrix(enterpriseProfile, enterpriseTopRisks);
  const benchmarking = buildBenchmarking({ sortBy: "average_readiness" });
  const insuranceLiability = buildInsuranceLiability({
    riskLevel: enterpriseProfile.risk_level,
    dimensionScores: enterpriseScores,
    healthTags: enterpriseProfile.score >= 60 ? ["chronic-condition"] : [],
    nearestHospitalKm: enterpriseProfile.score >= 60 ? 18 : 8,
    insuranceIncluded: enterpriseProfile.score < 65,
  });
  const highRiskDestinationCount = benchmarking.markets.filter(
    (market) => market.average_readiness < 70
  ).length;
  const insuranceGapCount = insuranceLiability.exposures.filter(
    (item) => item.severity === "High"
  ).length;
  const policyRiskCount = 3;
  const executiveActions = [
    summary?.alerts[0]?.detail || "复核本周高风险线路，确认是否需要暂停上架或调整节奏。",
    insuranceGapCount
      ? `补齐 ${insuranceGapCount} 项保险责任与免责条款证据。`
      : "保持保险责任、医疗转运和客户告知材料可追溯。",
    "确认 Benchmark、政策和保险数据状态标签，避免把示例数据误认为正式结论。",
  ];

  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-lg border border-slate-800 bg-slate-950 text-white shadow-2xl shadow-slate-950/20">
        <div className="grid gap-0 xl:grid-cols-[minmax(0,1.35fr)_380px]">
          <div className="space-y-6 p-5 sm:p-7">
            <div className="flex flex-wrap items-center gap-2">
              <DataStatusBadge status={summary ? "real_assessment" : "internal_reference"} size="md" />
              <DataStatusBadge status="internal_reference" size="md" />
              <DataStatusBadge status="legal_review_required" size="md" />
            </div>
            <div className="max-w-5xl">
              <p className="text-xs font-semibold tracking-[0.24em] text-[#d6bd7f]">
                EXECUTIVE RISK COMMAND CENTER
              </p>
              <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
                银发行程企业风险管理看板
              </h1>
              <p className="mt-4 max-w-4xl text-sm leading-7 text-slate-300">
                面向管理层、政府/企业客户和投资人演示，集中呈现今日需关注、本周风险变化、
                保险缺口、政策复核和报告交付状态。当前阶段定位为受控商业演示和试点售前。
              </p>
              {error ? (
                <p className="mt-3 text-sm text-rose-300">Dashboard 聚合暂时不可用：{error}。</p>
              ) : null}
            </div>
            <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-6">
              <CommandMetric label="总风险指数" value={String(summary?.metrics.average_score ?? 62)} helper="组合平均分" />
              <CommandMetric label="高风险目的地" value={String(highRiskDestinationCount)} helper="内部 benchmark 提醒" />
              <CommandMetric label="待复核行程" value={String(summary?.metrics.pending_count ?? 0)} helper="今日需关注" />
              <CommandMetric label="保险缺口" value={String(insuranceGapCount)} helper="条款/免责待确认" />
              <CommandMetric label="政策风险提醒" value={String(policyRiskCount)} helper="待法务复核" />
              <CommandMetric label="报告交付" value={latestCompleted ? "可查看" : "待生成"} helper="最近评估报告" />
            </div>
          </div>
          <aside className="border-t border-white/10 bg-white/[0.04] p-5 sm:p-7 xl:border-l xl:border-t-0">
            <p className="text-xs font-semibold tracking-[0.2em] text-slate-400">MANAGEMENT ACTIONS</p>
            <div className="mt-5 space-y-3">
              {executiveActions.map((item, index) => (
                <div key={item} className="rounded-md border border-white/10 bg-white/[0.04] p-3">
                  <p className="font-mono text-xs text-[#d6bd7f]">P{index}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-200">{item}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 rounded-md border border-amber-300/30 bg-amber-300/10 p-3 text-xs leading-5 text-amber-100">
              本看板不构成法律意见、医疗建议、保险核保/理赔/精算意见、政府监管判断或投资建议。
            </div>
          </aside>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
        <MetricCard
          label="工作台线路"
          value={String(summary?.metrics.total_itineraries ?? 0)}
          helper="当前视图下全部线路"
        />
        <MetricCard
          label="待处理"
          value={String(summary?.metrics.pending_count ?? 0)}
          helper="上传中 / 评估中 / 待触发"
          tone="text-cyan-700"
        />
        <MetricCard
          label="已完成评估"
          value={String(summary?.metrics.completed_count ?? 0)}
          helper={`完成率 ${summary?.metrics.completion_rate_pct ?? 0}%`}
          tone="text-emerald-700"
        />
        <MetricCard
          label="高风险线路"
          value={String(summary?.metrics.high_risk_count ?? 0)}
          helper={`不可售 ${summary?.metrics.unsellable_count ?? 0} 条`}
          tone="text-red-700"
        />
        <MetricCard
          label="整改闭环率"
          value={`${summary?.metrics.remediation_closure_rate_pct ?? 0}%`}
          helper={`${summary?.metrics.remediation_closed ?? 0}/${summary?.metrics.remediation_total ?? 0} 项来自数据库留痕`}
          tone="text-amber-700"
        />
        <MetricCard
          label="复测通过率"
          value={`${summary?.metrics.retest_pass_rate_pct ?? 0}%`}
          helper={`${summary?.metrics.retest_passed ?? 0}/${summary?.metrics.retest_total ?? 0} 项真实复测`}
          tone="text-indigo-700"
        />
      </section>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)]">
        <div className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">新增评估 / 导入行程</h2>
              <p className="mt-1 text-sm text-slate-600">
                操作入口已降级为执行区。导入行程后生成风险等级、否决规则和整改建议，并进入机构组合视图。
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {workflowSteps.map((step, index) => (
                <div
                  key={step.label}
                  className="flex items-center gap-2 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-600"
                >
                  <step.icon className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                  <span>
                    {index + 1}. {step.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <FileUpload />
        </div>

        <aside className="space-y-4">
          <Card className="rounded-lg border-slate-200 shadow-sm">
            <CardHeader className="border-b border-slate-100 px-4 py-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Gauge className="h-4 w-4 text-slate-600" aria-hidden="true" />
                风险信号雷达
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 p-4">
              {summary ? (
                <>
                  <div className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
                    当前组合平均分{" "}
                    <span className="font-semibold text-slate-950">
                      {summary.metrics.average_score}
                    </span>
                    ， 首要治理维度为{" "}
                    <span className="font-semibold text-slate-950">
                      {summary.portfolio.top_dimension_label}
                    </span>
                    。
                  </div>
                  {Object.entries(summary.dimension_averages).map(([key, value]) => (
                    <div key={key} className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-700">{DIM_LABELS[key] || key}</span>
                        <span className="font-semibold text-slate-950">{Math.round(value)}</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-slate-900 transition-all"
                          style={{ width: `${Math.min(Math.round(value), 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </>
              ) : null}
            </CardContent>
          </Card>

          <Card className="rounded-lg border-slate-200 shadow-sm">
            <CardHeader className="border-b border-slate-100 px-4 py-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldAlert className="h-4 w-4 text-slate-600" aria-hidden="true" />
                快捷入口
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 p-4">
              {quickActions.map((action) => (
                <Link
                  key={action.href}
                  href={action.href}
                  className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-3 transition-colors hover:bg-slate-50"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 bg-slate-50">
                      <action.icon className="h-4 w-4 text-slate-700" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-950">{action.label}</p>
                      <p className="text-xs text-slate-500">{action.description}</p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
                </Link>
              ))}
            </CardContent>
          </Card>

          <Card className="rounded-lg border-slate-200 shadow-sm">
            <CardHeader className="border-b border-slate-100 px-4 py-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Settings2 className="h-4 w-4 text-slate-600" aria-hidden="true" />
                权限与模板
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 p-4">
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-3">
                <p className="text-sm font-semibold text-slate-950">
                  {summary?.view_strategy.title || "受限视图"}
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-600">
                  可见权限：{summary?.view_strategy.permissions.join("、") || "本人线路"}。
                </p>
                {summary?.view_strategy.hidden_sections.length ? (
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    隐藏：{summary.view_strategy.hidden_sections.join("、")}。
                  </p>
                ) : null}
              </div>
              {summary?.template_config_entry.enabled ? (
                <Link
                  href={summary.template_config_entry.href}
                  className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-3 transition-colors hover:bg-slate-50"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-950">
                      {summary.template_config_entry.label}
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      {summary.template_config_entry.description}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
                </Link>
              ) : (
                <div className="rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm text-slate-500">
                  {summary?.template_config_entry.disabled_reason || "当前角色不能配置机构模板。"}
                </div>
              )}
            </CardContent>
          </Card>
        </aside>
      </section>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(300px,0.85fr)]">
        <Card className="rounded-lg border-slate-200 shadow-sm">
          <CardHeader className="border-b border-slate-100 px-4 py-3">
            <CardTitle className="text-base">最近线路</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 p-4">
            {recentItems.length ? (
              recentItems.map((item) => <RecentItineraryRow key={item.id} item={item} />)
            ) : (
              <p className="text-sm text-slate-500">暂无线路数据。</p>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="rounded-lg border-slate-200 shadow-sm">
            <CardHeader className="border-b border-slate-100 px-4 py-3">
              <CardTitle className="text-base">机构预警</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 p-4">
              {summary?.alerts.map((alert) => (
                <div
                  key={alert.title}
                  className={`rounded-lg border px-3 py-3 text-sm ${severityTone[alert.severity]}`}
                >
                  <p className="font-semibold">{alert.title}</p>
                  <p className="mt-1 leading-6">{alert.detail}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="rounded-lg border-slate-200 shadow-sm">
            <CardHeader className="border-b border-slate-100 px-4 py-3">
              <CardTitle className="text-base">组合分布</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 p-4">
              {summary?.risk_distribution.map((item) => (
                <div key={item.risk_level} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-700">{item.risk_level}</span>
                    <span className="font-semibold text-slate-950">
                      {item.count} 条 · {item.ratio_pct}%
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.min(item.ratio_pct, 100)}%`,
                        backgroundColor: RISK_LEVEL_HEX[item.risk_level],
                      }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="rounded-lg border-slate-200 shadow-sm">
            <CardHeader className="border-b border-slate-100 px-4 py-3">
              <CardTitle className="text-base">整改优先级</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 p-4">
              {summary?.priority_actions.map((item) => (
                <div
                  key={item}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm leading-6 text-slate-700"
                >
                  {item}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="space-y-5 rounded-lg border border-slate-800 bg-[#050b14] p-4 shadow-2xl shadow-slate-950/20 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#c9a85d]">企业风险咨询层</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">
              银发行程风险董事会看板
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">
              保留原工作台操作流，在下方追加
              SRI、五项优先风险、热力图、国家基准、保险责任和旅程生命周期视图。
            </p>
          </div>
          <div className="rounded-md border border-[#c9a85d]/30 bg-[#c9a85d]/10 px-3 py-2 text-xs font-medium text-[#d6bd7f]">
            仅看板 · 不生成报告文件
          </div>
        </div>

        <ExecutiveSummary
          profile={enterpriseProfile}
          title="银发行程风险董事会看板"
          description="面向旅行社管理层、风控负责人和合作方的企业级风险咨询 Dashboard。"
          topRisks={enterpriseTopRisks}
        />
        <div className="grid gap-5 xl:grid-cols-[0.75fr_1.25fr]">
          <RiskRadar profile={enterpriseProfile} />
          <RiskMatrix items={enterpriseRiskMatrix} />
        </div>
        <RiskHeatmap profile={enterpriseProfile} />
        <div className="grid gap-5 xl:grid-cols-2">
          <BenchmarkTable benchmarking={benchmarking} />
          <InsuranceExposureMatrix liability={insuranceLiability} />
        </div>
        <JourneyLifecycleMap profile={enterpriseProfile} />
      </section>
    </div>
  );
}

function buildEnterpriseTopRisks(profile: SRIProfile, priorityActions: string[] = []): string[] {
  const rankedDimensions = profile.dimension_rank
    .slice(0, 3)
    .map((item) => `${item.label}暴露 ${Math.round(item.score)} 分`);
  const governanceRisks = [
    `${profile.portfolio.peak_day} 出现峰值暴露，主导维度为${profile.portfolio.peak_dimension_label}`,
    `${profile.portfolio.coverage_gap_count} 个保障缺口需要在上架前闭环`,
  ];
  return [...rankedDimensions, ...governanceRisks, ...priorityActions].slice(0, 5);
}

function buildEnterpriseRiskMatrix(profile: SRIProfile, topRisks: string[]): RiskMatrixItem[] {
  return topRisks.slice(0, 5).map((risk, index) => {
    const dimension = profile.dimension_rank[index % profile.dimension_rank.length];
    const probabilityIndex = Math.min(95, Math.round(dimension.score + 12 - index * 3));
    const impactIndex = Math.min(98, Math.round(profile.score + 10 - index * 2));
    return {
      id: `risk-${index + 1}`,
      title: risk,
      category: dimension.label,
      probability: probabilityIndex,
      impact: impactIndex,
      residual: Math.round((probabilityIndex + impactIndex) / 2),
      owner: ["产品风控", "医疗保障", "保险合规", "运营中台", "客户体验"][index] ?? "风控委员会",
    };
  });
}

function MetricCard({
  label,
  value,
  helper,
  tone = "text-slate-900",
}: {
  label: string;
  value: string;
  helper: string;
  tone?: string;
}) {
  return (
    <Card className="rounded-lg border-slate-200 shadow-sm">
      <CardContent className="p-4">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <p className={`mt-2 text-2xl font-semibold ${tone}`}>{value}</p>
        <p className="mt-1 text-xs text-slate-500">{helper}</p>
      </CardContent>
    </Card>
  );
}

function CommandMetric({
  label,
  value,
  helper,
}: {
  label: string;
  value: string;
  helper: string;
}) {
  return (
    <div className="rounded-md border border-white/10 bg-white/[0.05] p-3">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-white">{value}</p>
      <p className="mt-1 text-xs leading-5 text-slate-400">{helper}</p>
    </div>
  );
}

function RecentItineraryRow({ item }: { item: DashboardRecentItinerary }) {
  const score = item.overall_score == null ? "待评估" : `总分 ${Math.round(item.overall_score)}`;

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-950">{item.title}</p>
          <p className="mt-1 text-xs text-slate-500">{formatCreatedAt(item.created_at)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-md px-2 py-1 text-xs font-medium ${processingTone[item.status] || processingTone.uploaded}`}
          >
            {item.status}
          </span>
          {item.risk_level ? (
            <span
              className="rounded-md px-2 py-1 text-xs font-medium text-white"
              style={{ backgroundColor: RISK_LEVEL_HEX[item.risk_level] }}
            >
              {item.risk_level}
            </span>
          ) : null}
        </div>
      </div>
      <div className="mt-3 grid gap-2 text-xs text-slate-600 sm:grid-cols-3">
        <div className="rounded-md border border-slate-100 bg-slate-50 px-2.5 py-2">{score}</div>
        <div className="rounded-md border border-slate-100 bg-slate-50 px-2.5 py-2">
          {item.top_dimension_label ? `峰值维度 ${item.top_dimension_label}` : "等待真实评分"}
        </div>
        <div className="rounded-md border border-slate-100 bg-slate-50 px-2.5 py-2">
          {item.peak_day && item.peak_value != null
            ? `${item.peak_day} · ${item.peak_value} 分`
            : "等待热力图"}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button asChild size="sm" variant="outline">
          <Link href={`/assess/${item.id}`}>查看评估</Link>
        </Button>
        {item.risk_level ? (
          <Button asChild size="sm" variant="outline">
            <Link href={`/report/${item.id}`}>查看报告</Link>
          </Button>
        ) : null}
      </div>
    </div>
  );
}

function formatCreatedAt(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return new Intl.DateTimeFormat("zh-CN", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function DashboardSkeleton() {
  return (
    <div className="space-y-5">
      <Skeleton className="h-28 w-full rounded-xl" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-28 w-full rounded-xl" />
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <Skeleton className="h-[420px] w-full rounded-xl" />
        <Skeleton className="h-[420px] w-full rounded-xl" />
      </div>
    </div>
  );
}
