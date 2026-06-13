"use client";

import { FileDown, Languages } from "lucide-react";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/EmptyState";
import RiskBadge from "@/components/RiskBadge";
import DimensionChart from "@/components/DimensionChart";
import KillRuleAlert from "@/components/KillRuleAlert";
import StackingRiskCard from "@/components/StackingRiskCard";
import DataStatusBadge from "@/components/common/DataStatusBadge";
import { sriModelConfig } from "@/data/sri-model-config";
import { useReport } from "@/hooks/useReport";
import { toast } from "sonner";

interface Props {
  itineraryId: string;
}

export default function ReportView({ itineraryId }: Props) {
  const { report, isLoading, error, refetch, getHtml, getPdf } = useReport(itineraryId);
  const [exporting, setExporting] = useState<"html" | "pdf" | null>(null);

  const triggerDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleExportHtml = async () => {
    setExporting("html");
    try {
      const html = await getHtml();
      if (!html) {
        toast.error("HTML 报告生成失败，请稍后重试");
        return;
      }
      triggerDownload(new Blob([html], { type: "text/html;charset=utf-8" }), `risk-report-${itineraryId}.html`);
      toast.success("HTML 报告已下载");
    } finally {
      setExporting(null);
    }
  };

  const handleExportPdf = async () => {
    setExporting("pdf");
    try {
      const pdf = await getPdf();
      if (!pdf) {
        toast.error("PDF 报告生成失败，请稍后重试");
        return;
      }
      triggerDownload(pdf, `risk-report-${itineraryId}.pdf`);
      toast.success("PDF 报告已下载");
    } finally {
      setExporting(null);
    }
  };

  if (isLoading) return <ReportSkeleton />;
  if (error)
    return (
      <EmptyState
        title="加载报告失败"
        description={error}
        action={{ label: "重试", onClick: refetch }}
      />
    );
  if (!report)
    return (
      <EmptyState
        title="报告不存在"
        description="该行程尚未生成报告或报告已被删除"
        action={{ label: "返回首页", onClick: () => (window.location.href = "/") }}
      />
    );

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <section className="overflow-hidden rounded-[32px] border border-slate-800 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.16),_transparent_30%),linear-gradient(135deg,#020617,#0f172a_55%,#172554)] p-8 text-slate-50 shadow-2xl">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-4">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-sky-300">
                {report.framework_name || "银发出行风险智能评估框架"}
              </p>
              <h1 className="mt-3 max-w-4xl text-3xl font-semibold leading-tight md:text-5xl">
                {report.report_title || "银发护航风险评估报告"}
              </h1>
            </div>
            <div>
              <p className="text-lg font-medium text-slate-100">
                {report.trip_name || "风险评估报告"}
              </p>
              <p className="mt-1 text-sm text-slate-300">
                {report.total_days ? `${report.total_days} 天行程` : "行程天数待确认"}
                {report.generated_at &&
                  ` · 生成于 ${new Date(report.generated_at).toLocaleString("zh-CN")}`}
              </p>
            </div>
            {report.executive_summary && (
              <div className="max-w-3xl space-y-2 rounded-2xl border border-slate-700/80 bg-slate-900/45 p-5">
                <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
                  执行摘要
                </h2>
                <p className="text-xl font-semibold text-white">{report.executive_summary.headline}</p>
                <p className="text-sm leading-6 text-slate-300">
                  {report.executive_summary.board_statement}
                </p>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              <DataStatusBadge status="real_assessment" size="md" />
              <DataStatusBadge status={sriModelConfig.dataStatus} size="md" />
              <DataStatusBadge status="legal_review_required" size="md" />
            </div>
          </div>
            <div className="flex flex-col gap-3 lg:items-end">
            <div className="grid w-full gap-2 sm:grid-cols-3 lg:w-[520px]">
              {["中文报告", "英文报告", "中英双语报告"].map((label) => (
                <div key={label} className="rounded-xl border border-slate-700/80 bg-slate-950/35 p-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                    <Languages className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                    {label}
                  </div>
                  <p className="mt-2 text-[11px] leading-4 text-slate-400">
                    仅影响导出交付物，网页界面保持中文。
                  </p>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <RiskBadge level={report.risk_level} score={report.overall_score} />
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportPdf}
                disabled={exporting !== null}
                className="border-slate-600 bg-slate-950/40 text-slate-100 hover:bg-slate-900"
              >
                <FileDown className="mr-2 h-4 w-4" />
                {exporting === "pdf" ? "生成 PDF..." : "导出 PDF"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportHtml}
                disabled={exporting !== null}
                className="border-slate-600 bg-slate-950/40 text-slate-100 hover:bg-slate-900"
              >
                <FileDown className="mr-2 h-4 w-4" />
                {exporting === "html" ? "生成 HTML..." : "导出 HTML"}
              </Button>
            </div>
            <div className="grid w-full gap-3 sm:grid-cols-3 lg:w-[440px]">
              <MetricCard label="综合风险分" value={`${report.overall_score}/100`} />
              <MetricCard
                label={`SRI™ ${sriModelConfig.modelVersion}`}
                value={report.sri ? `${report.sri.score}` : "暂无"}
                accent="text-sky-300"
              />
              <MetricCard
                label="相对分位"
                value={report.sri ? `${report.sri.percentile}%` : "暂无"}
                accent="text-emerald-300"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-6">
          <Card className="border-slate-200/80">
            <CardHeader>
              <CardTitle className="text-lg">五维风险仪表盘</CardTitle>
            </CardHeader>
            <CardContent>
              <DimensionChart scores={report.dimension_scores} />
            </CardContent>
          </Card>

          {report.risk_heatmap && report.risk_heatmap.length > 0 && (
            <Card className="border-slate-200/80">
              <CardHeader>
                <CardTitle className="text-lg">剩余风险热力表</CardTitle>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-sm">
                  <thead className="text-left text-xs uppercase tracking-[0.18em] text-slate-500">
                    <tr>
                      <th className="pb-3">风险项</th>
                      <th className="pb-3">P</th>
                      <th className="pb-3">I</th>
                      <th className="pb-3">V</th>
                      <th className="pb-3">控制效果</th>
                      <th className="pb-3">剩余风险</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.risk_heatmap.slice(0, 8).map((item) => (
                      <tr key={item.risk_id} className="border-t border-slate-200/70">
                        <td className="py-3 font-medium text-slate-900">{item.risk}</td>
                        <td className="py-3 text-slate-600">{item.probability}</td>
                        <td className="py-3 text-slate-600">{item.impact}</td>
                        <td className="py-3 text-slate-600">{item.velocity}</td>
                        <td className="py-3 text-slate-600">{item.control_effectiveness}</td>
                        <td className="py-3">
                          <span className="rounded-full bg-slate-950 px-3 py-1 text-xs font-semibold text-white">
                            {item.residual_risk}/10
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          )}

          {report.kri_dashboard && report.kri_dashboard.length > 0 && (
            <Card className="border-slate-200/80">
              <CardHeader>
                <CardTitle className="text-lg">关键风险指标监测</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {report.kri_dashboard.map((item) => (
                  <div
                    key={item.name}
                    className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                  >
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{item.name}</p>
                    <p className={`mt-3 text-2xl font-semibold ${statusClass(item.status)}`}>
                      {item.current}
                    </p>
                    <p className="mt-2 text-xs text-slate-500">阈值：{item.threshold}</p>
                    <p className="mt-3 text-sm leading-6 text-slate-600">{item.rationale}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {report.scenario_analysis && report.scenario_analysis.length > 0 && (
            <Card className="border-slate-200/80">
              <CardHeader>
                <CardTitle className="text-lg">情景分析</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 lg:grid-cols-3">
                {report.scenario_analysis.map((item) => (
                  <div key={item.scenario} className="rounded-2xl border border-slate-200 bg-white p-5">
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                      {item.probability}
                    </p>
                    <h3 className="mt-2 text-lg font-semibold text-slate-950">{item.scenario}</h3>
                    <p className="mt-3 text-sm leading-6 text-slate-600">{item.narrative}</p>
                    <p className="mt-4 text-sm font-medium text-slate-900">{item.impact}</p>
                    <p className="mt-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                      剩余风险：{item.residual_risk}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {report.journey_risk_map && report.journey_risk_map.length > 0 && (
            <Card className="border-slate-200/80">
              <CardHeader>
                <CardTitle className="text-lg">行程风险生命周期</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 lg:grid-cols-2">
                {report.journey_risk_map.map((item) => (
                  <div key={item.stage} className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                          {item.stage}
                        </p>
                        <p className="mt-2 text-sm leading-6 text-slate-700">
                          {item.mitigation_strategy}
                        </p>
                      </div>
                      <span className="rounded-full bg-slate-950 px-3 py-1 text-sm font-semibold text-white">
                        {item.risk_score}/10
                      </span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          {report.triggered_kill_rules.length > 0 && (
            <KillRuleAlert rules={report.triggered_kill_rules} />
          )}

          {report.worst_case_warnings && report.worst_case_warnings.length > 0 && (
            <Card className="border-orange-300 bg-orange-50/60">
              <CardHeader>
                <CardTitle className="text-lg text-orange-800">最坏情况预警</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {report.worst_case_warnings.map((w, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm text-orange-700">
                    <span className="font-mono font-bold">{w.day ? `D${w.day}` : "!"}</span>
                    <span>{w.description}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {report.unsellable_segments && report.unsellable_segments.length > 0 && (
            <Card className="border-red-300 bg-red-50/60">
              <CardHeader>
                <CardTitle className="text-lg text-red-800">不可售行程段</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {report.unsellable_segments.map((s, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm text-red-700">
                    <span className="font-mono font-bold">{s.day ? `D${s.day}` : "!"}</span>
                    <div>
                      {s.activity && <span className="font-medium">{s.activity}: </span>}
                      <span>{s.reason}</span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {report.stacking_risks.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-lg font-semibold">风险叠加</h3>
              {report.stacking_risks.map((r, i) => (
                <StackingRiskCard key={i} risk={r} />
              ))}
            </div>
          )}

          {report.strategic_recommendations && report.strategic_recommendations.length > 0 && (
            <Card className="border-slate-200/80">
              <CardHeader>
                <CardTitle className="text-lg">管理层建议行动</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {report.strategic_recommendations.map((item) => (
                  <div key={item.priority} className="rounded-2xl border border-slate-200 bg-white p-4">
                    <div className="flex items-center justify-between gap-4">
                      <span className="rounded-full bg-slate-950 px-3 py-1 text-xs font-semibold text-white">
                        {item.priority}
                      </span>
                      <span className="text-xs uppercase tracking-[0.18em] text-slate-500">
                        {item.owner}
                      </span>
                    </div>
                    <p className="mt-3 text-sm font-medium text-slate-900">{item.action}</p>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{item.rationale}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {report.insurance_liability && (
            <Card className="border-slate-200/80">
              <CardHeader>
                <CardTitle className="text-lg">保险保障缺口与责任暴露</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <DataStatusBadge status="placeholder" />
                  <DataStatusBadge status="internal_reference" />
                  <DataStatusBadge status="legal_review_required" />
                </div>
                <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900">
                  保险模块当前为占位内容/内部参考展示。正式交付前需接入真实保单文本 PDF/Word，
                  脱敏案例需客户或保险方授权，并完成保险合规复核；不构成核保、理赔、精算或保险销售建议。
                </p>
                <p className="text-sm leading-6 text-slate-600">
                  {report.insurance_liability.overview}
                </p>
                {report.insurance_liability.exposures.map((item) => (
                  <div key={item.title} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-center justify-between gap-4">
                      <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                      <span className="text-xs uppercase tracking-[0.18em] text-slate-500">
                        {item.severity}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{item.description}</p>
                    <p className="mt-3 text-xs text-slate-500">
                      核保提示：{item.underwriting_note}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {report.benchmarking && report.benchmarking.markets.length > 0 && (
            <Card className="border-slate-200/80">
              <CardHeader>
                <CardTitle className="text-lg">目的地基准对标（成熟度对标）</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 overflow-x-auto">
                <div className="flex flex-wrap gap-2">
                  <DataStatusBadge status="mock" />
                  <DataStatusBadge status="internal_reference" />
                  <DataStatusBadge status="legal_review_required" />
                </div>
                <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900">
                  基准对标当前为示例数据/内部参考，不是权威年度指标或官方排名。
                  正式交付前需接入可追溯年度指标库，并补齐 sourceName、sourceUrl、sourceYear、
                  metricDefinition、updateFrequency 和 dataStatus。
                </p>
                <p className="text-sm leading-6 text-slate-600">{report.benchmarking.note}</p>
                <table className="w-full min-w-[520px] text-sm">
                  <thead className="text-left text-xs uppercase tracking-[0.18em] text-slate-500">
                    <tr>
                      <th className="pb-3">市场</th>
                      <th className="pb-3">医疗可达性</th>
                      <th className="pb-3">适老出行成熟度</th>
                      <th className="pb-3">应急响应成熟度</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.benchmarking.markets.map((item) => (
                      <tr key={item.market} className="border-t border-slate-200/70">
                        <td className="py-3 font-medium text-slate-900">{item.market}</td>
                        <td className="py-3 text-slate-600">{item.healthcare_accessibility}</td>
                        <td className="py-3 text-slate-600">{item.mobility_readiness}</td>
                        <td className="py-3 text-slate-600">{item.emergency_response_maturity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          )}

          {report.fix_suggestions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">改进建议</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {report.fix_suggestions.map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <span className="font-medium text-primary">{s.target}：</span>
                      <span className="text-muted-foreground">{s.suggestion}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {report.summary_text && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">咨询式结论摘要</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                  {report.summary_text}
                </p>
              </CardContent>
            </Card>
          )}

          <Card className="border-slate-200/80">
            <CardHeader>
              <CardTitle className="text-lg">附录：SRI™ 模型说明与边界</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm leading-7 text-slate-600">
              <div className="flex flex-wrap gap-2">
                <DataStatusBadge status={sriModelConfig.dataStatus} />
                <DataStatusBadge status="legal_review_required" />
              </div>
              <p>
                <span className="font-semibold text-slate-950">{sriModelConfig.modelVersion}</span>
                ：{sriModelConfig.formula}
              </p>
              <div className="grid gap-2">
                {sriModelConfig.thresholds.map((item) => (
                  <div key={item.range} className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2">
                    {item.range}：{item.level}。{item.action}
                  </div>
                ))}
              </div>
              <p className="rounded-md border border-amber-200 bg-amber-50 p-3 text-amber-900">
                {sriModelConfig.disclaimer}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-700/80 bg-slate-950/35 p-4">
      <p className="text-xs uppercase tracking-[0.18em] text-slate-400">{label}</p>
      <p className={`mt-3 text-2xl font-semibold text-white ${accent || ""}`}>{value}</p>
    </div>
  );
}

function statusClass(status: "stable" | "alert" | "breach" | "monitor") {
  if (status === "stable") return "text-emerald-600";
  if (status === "alert") return "text-amber-600";
  if (status === "breach") return "text-rose-600";
  return "text-slate-700";
}

function ReportSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="rounded-[32px] border border-slate-200 bg-white p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-3">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-12 w-[420px]" />
            <Skeleton className="h-4 w-72" />
          </div>
          <Skeleton className="h-24 w-80 rounded-3xl" />
        </div>
      </div>
      <Separator />
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-40" />
        </CardHeader>
        <CardContent className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4">
              <Skeleton className="h-4 w-12" />
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-4 w-8" />
            </div>
          ))}
        </CardContent>
      </Card>
      <Skeleton className="h-28 w-full rounded-3xl" />
      <Skeleton className="h-40 w-full rounded-3xl" />
    </div>
  );
}
