"use client";

import { FileDown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/EmptyState";
import RiskBadge from "./RiskBadge";
import DimensionChart from "./DimensionChart";
import KillRuleAlert from "./KillRuleAlert";
import StackingRiskCard from "./StackingRiskCard";
import { useReport } from "@/hooks/useReport";
import { toast } from "sonner";

interface Props {
  itineraryId: string;
}

export default function ReportView({ itineraryId }: Props) {
  const { report, isLoading, error, refetch, getHtml } = useReport(itineraryId);

  const handleExportHtml = async () => {
    const html = await getHtml();
    if (!html) return;
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `risk-report-${itineraryId}.html`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("HTML 报告已下载");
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
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold mb-1">{report.trip_name || "风险评估报告"}</h2>
          {report.total_days && (
            <p className="text-sm text-muted-foreground">
              {report.total_days} 天行程
              {report.generated_at &&
                ` · 生成于 ${new Date(report.generated_at).toLocaleString("zh-CN")}`}
            </p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <RiskBadge level={report.risk_level} score={report.overall_score} />
          <Button variant="outline" size="sm" onClick={handleExportHtml}>
            <FileDown className="h-4 w-4 mr-2" />
            导出 HTML
          </Button>
        </div>
      </div>

      <Separator />

      {/* Dimension Scores */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">5 维风险评分</CardTitle>
        </CardHeader>
        <CardContent>
          <DimensionChart scores={report.dimension_scores} />
        </CardContent>
      </Card>

      {/* Kill Rules */}
      {report.triggered_kill_rules.length > 0 && (
        <KillRuleAlert rules={report.triggered_kill_rules} />
      )}

      {/* Worst Case Warnings */}
      {report.worst_case_warnings && report.worst_case_warnings.length > 0 && (
        <Card className="border-orange-300 bg-orange-50/50">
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

      {/* Unsellable Segments */}
      {report.unsellable_segments && report.unsellable_segments.length > 0 && (
        <Card className="border-red-300 bg-red-50/50">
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

      {/* Stacking Risks */}
      {report.stacking_risks.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold">风险叠加</h3>
          {report.stacking_risks.map((r, i) => (
            <StackingRiskCard key={i} risk={r} />
          ))}
        </div>
      )}

      {/* Fix Suggestions */}
      {report.fix_suggestions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">改进建议</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {report.fix_suggestions.map((s, i) => (
                <li key={i} className="text-sm flex items-start gap-2">
                  <span className="font-medium text-primary">{s.target}：</span>
                  <span className="text-muted-foreground">{s.suggestion}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Summary */}
      {report.summary_text && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">分析总结</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">
              {report.summary_text}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function ReportSkeleton() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-48" />
        </div>
        <Skeleton className="h-16 w-72 rounded-full" />
      </div>
      <Separator />
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-32" />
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
      <Skeleton className="h-24 w-full rounded-lg" />
      <Skeleton className="h-32 w-full rounded-lg" />
    </div>
  );
}
