"use client";

import { translateHeatmapText } from "@/components/dashboardLabels";
import type { HeatmapBand, SRIProfile } from "@/lib/types";

const bandClass: Record<HeatmapBand, string> = {
  stable: "bg-emerald-950/70 text-emerald-100 ring-emerald-400/20",
  guarded: "bg-[#5c4a24] text-amber-50 ring-[#c9a85d]/30",
  elevated: "bg-orange-950/80 text-orange-100 ring-orange-400/25",
  critical: "bg-red-950/85 text-red-100 ring-red-400/30",
};

export default function RiskHeatmap({ profile }: { profile: SRIProfile }) {
  const peak = profile.portfolio;

  return (
    <section className="rounded-lg border border-slate-700 bg-[#0b1422] p-4 text-white shadow-sm">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-[#c9a85d]">风险热力图</p>
          <h3 className="mt-2 text-lg font-semibold">按天和五维度暴露矩阵</h3>
        </div>
        <p className="max-w-sm text-right text-xs leading-5 text-slate-400">
          将体力、医疗、尊严、责任和体验暴露落到每日行程，便于定位峰值日。
        </p>
      </div>
      <div className="mt-4 rounded-md border border-[#c9a85d]/25 bg-[#c9a85d]/10 px-3 py-2">
        <p className="text-xs font-semibold text-[#d6bd7f]">关键洞察</p>
        <p className="mt-1 text-xs leading-5 text-slate-200">
          峰值暴露出现在 {peak.peak_day}，主导维度为{peak.peak_dimension_label}，
          需要优先关闭该日证据和保障缺口。
        </p>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="min-w-[760px] w-full border-separate border-spacing-1 text-sm">
          <thead>
            <tr className="text-left text-xs text-slate-400">
              <th className="w-28 px-2 py-2 font-medium">行程日</th>
              {profile.heatmap.columns.map((column) => (
                <th key={column.dimension} className="px-2 py-2 font-medium">
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {profile.heatmap.rows.map((row) => (
              <tr key={row.key}>
                <th className="rounded-md bg-slate-950/50 px-2 py-3 text-left align-top">
                  <p className="font-mono text-xs text-[#c9a85d]">{row.label}</p>
                  <p className="mt-1 text-xs font-medium text-slate-200">
                    {translateHeatmapText(row.title)}
                  </p>
                </th>
                {row.cells.map((cell) => (
                  <td
                    key={cell.dimension}
                    className={`rounded-md px-3 py-3 ring-1 ${bandClass[cell.band]}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[11px] opacity-75">{cell.label}</p>
                        <p className="mt-1 font-mono text-xl font-semibold">
                          {Math.round(cell.value)}
                        </p>
                      </div>
                      <p className="max-w-[10rem] text-right text-[11px] leading-4 opacity-85">
                        {cell.drivers.map(translateHeatmapText).join(" / ")}
                      </p>
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
