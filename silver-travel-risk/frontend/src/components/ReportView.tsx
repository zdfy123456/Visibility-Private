"use client";

import { useEffect, useState } from "react";
import type { RiskReport } from "@/lib/types";
import { getReport } from "@/lib/api";
import RiskBadge from "./RiskBadge";
import DimensionChart from "./DimensionChart";
import KillRuleAlert from "./KillRuleAlert";
import StackingRiskCard from "./StackingRiskCard";

interface Props {
  itineraryId: string;
}

export default function ReportView({ itineraryId }: Props) {
  const [report, setReport] = useState<RiskReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getReport(itineraryId).then((res) => {
      if (res.success && res.data) {
        setReport(res.data as RiskReport);
      } else {
        setError(res.error || "加载报告失败");
      }
      setLoading(false);
    });
  }, [itineraryId]);

  if (loading) {
    return <p className="py-12 text-center text-gray-500">加载中...</p>;
  }

  if (error || !report) {
    return <p className="py-12 text-center text-red-600">{error || "报告不存在"}</p>;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">风险评估报告</h2>
        <RiskBadge level={report.risk_level} score={report.overall_score} />
      </div>

      <DimensionChart scores={report.dimension_scores} />

      {report.triggered_kill_rules.length > 0 && (
        <KillRuleAlert rules={report.triggered_kill_rules} />
      )}

      {report.stacking_risks.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-yellow-700">风险叠加</h3>
          {report.stacking_risks.map((r, i) => (
            <StackingRiskCard key={i} risk={r} />
          ))}
        </div>
      )}

      {report.fix_suggestions.length > 0 && (
        <div className="space-y-3 rounded-xl border bg-white p-6">
          <h3 className="text-lg font-semibold text-blue-700">改进建议</h3>
          <ul className="list-disc space-y-2 pl-5">
            {report.fix_suggestions.map((s, i) => (
              <li key={i} className="text-gray-700">
                <span className="font-medium">{s.target}：</span>
                {s.suggestion}
              </li>
            ))}
          </ul>
        </div>
      )}

      {report.summary_text && (
        <div className="rounded-xl border bg-white p-6">
          <h3 className="mb-2 text-lg font-semibold">分析总结</h3>
          <p className="leading-relaxed text-gray-700">{report.summary_text}</p>
        </div>
      )}
    </div>
  );
}
