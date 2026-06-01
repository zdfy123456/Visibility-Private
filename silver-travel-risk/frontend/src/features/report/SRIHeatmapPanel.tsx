"use client";

import type { HeatmapBand, SRIProfile } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const bandTone: Record<HeatmapBand, string> = {
  stable: "bg-emerald-50 text-emerald-700",
  guarded: "bg-amber-50 text-amber-700",
  elevated: "bg-orange-100 text-orange-800",
  critical: "bg-red-100 text-red-800",
};

interface Props {
  profile: SRIProfile;
}

export default function SRIHeatmapPanel({ profile }: Props) {
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="SRI 总分"
          value={String(Math.round(profile.score))}
          helper={`${profile.risk_level} · 当前线路`}
        />
        <MetricCard
          label="峰值日期"
          value={profile.portfolio.peak_day}
          helper={`${profile.portfolio.peak_dimension_label} ${profile.portfolio.peak_value} 分`}
        />
        <MetricCard
          label="高风险天数"
          value={String(profile.portfolio.high_risk_day_count)}
          helper="单日峰值 >= 60"
        />
        <MetricCard
          label="保障缺口"
          value={String(profile.portfolio.coverage_gap_count)}
          helper="医疗 / 应急 / 保险 / 服务"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">SRI 风险热力图</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="overflow-x-auto">
            <table className="min-w-full border-separate border-spacing-2">
              <thead>
                <tr>
                  <th className="w-24 text-left text-xs font-medium text-slate-500">日期</th>
                  {profile.heatmap.columns.map((column) => (
                    <th key={column.dimension} className="text-left text-xs font-medium text-slate-500">
                      {column.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {profile.heatmap.rows.map((row) => (
                  <tr key={row.key}>
                    <td className="align-top">
                      <div className="min-w-24 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                        <div className="text-sm font-semibold text-slate-900">{row.label}</div>
                        <div className="mt-1 text-xs leading-5 text-slate-500">{row.title}</div>
                      </div>
                    </td>
                    {row.cells.map((cell) => (
                      <td key={`${row.key}-${cell.dimension}`} className="align-top">
                        <div className={`min-w-28 rounded-lg px-3 py-3 ${bandTone[cell.band]}`}>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium">{cell.label}</span>
                            <span className="text-sm font-semibold tabular-nums">{cell.value}</span>
                          </div>
                          <div className="mt-2 text-[11px] leading-4 opacity-90">
                            {cell.drivers[0] || "延续整体风险画像"}
                          </div>
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid gap-2 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-medium text-slate-900">咨询式结论</p>
              <ul className="mt-2 space-y-2 text-sm leading-6 text-slate-600">
                {profile.narrative.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-sm font-medium text-slate-900">维度优先级</p>
              <div className="mt-3 space-y-2">
                {profile.dimension_rank.slice(0, 5).map((item) => (
                  <div key={item.dimension} className="flex items-center justify-between rounded-md border border-slate-100 px-3 py-2 text-sm">
                    <span className="text-slate-600">{item.label}</span>
                    <span className="font-semibold text-slate-900">{Math.round(item.score)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function MetricCard({ label, value, helper }: { label: string; value: string; helper: string }) {
  return (
    <Card className="rounded-lg border-slate-200 shadow-sm">
      <CardContent className="p-4">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <p className="mt-2 text-2xl font-semibold text-slate-950">{value}</p>
        <p className="mt-1 text-xs text-slate-500">{helper}</p>
      </CardContent>
    </Card>
  );
}
