"use client";

import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";
import type { SRIProfile } from "@/lib/types";

export default function RiskRadar({ profile }: { profile: SRIProfile }) {
  const data = profile.dimension_rank
    .map((item) => ({
      dimension: item.label,
      score: Math.round(item.score),
    }))
    .reverse();
  const leader = profile.dimension_rank[0];

  return (
    <section className="rounded-lg border border-slate-700 bg-[#0b1422] p-4 text-white shadow-sm">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-[#c9a85d]">SRI 雷达</p>
          <h3 className="mt-2 text-lg font-semibold">五维风险轮廓</h3>
        </div>
        <p className="text-xs text-slate-400">分值越高，治理优先级越高</p>
      </div>
      <div className="mt-4 rounded-md border border-[#c9a85d]/25 bg-[#c9a85d]/10 px-3 py-2">
        <p className="text-xs font-semibold text-[#d6bd7f]">关键洞察</p>
        <p className="mt-1 text-xs leading-5 text-slate-200">
          当前最高暴露维度为{leader?.label ?? "风险"}，分值 {Math.round(leader?.score ?? 0)}。
        </p>
      </div>
      <div className="mt-5 h-72">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data}>
            <PolarGrid stroke="#334155" />
            <PolarAngleAxis dataKey="dimension" tick={{ fill: "#cbd5e1", fontSize: 12 }} />
            <PolarRadiusAxis
              angle={90}
              domain={[0, 100]}
              tick={{ fill: "#64748b", fontSize: 11 }}
            />
            <Radar
              dataKey="score"
              fill="#c9a85d"
              fillOpacity={0.25}
              stroke="#d6bd7f"
              strokeWidth={2}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
