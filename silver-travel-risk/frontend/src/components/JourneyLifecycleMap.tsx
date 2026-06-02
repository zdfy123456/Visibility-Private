"use client";

import type { SRIProfile } from "@/lib/types";

const phases = [
  { label: "准入", detail: "线路准入与客群适配", weight: 0.82 },
  { label: "售前", detail: "健康披露与保险匹配", weight: 0.74 },
  { label: "行中", detail: "峰值日监测与应急升级", weight: 1 },
  { label: "收尾", detail: "投诉、理赔和证据归档", weight: 0.68 },
  { label: "复盘", detail: "整改复测和模板沉淀", weight: 0.58 },
];

export default function JourneyLifecycleMap({ profile }: { profile: SRIProfile }) {
  const peak = profile.portfolio;

  return (
    <section className="rounded-lg border border-slate-700 bg-[#101820] p-4 text-white shadow-sm">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-[#c9a85d]">旅程生命周期</p>
          <h3 className="mt-2 text-lg font-semibold">从准入到复盘的风险闭环</h3>
        </div>
        <p className="max-w-md text-xs leading-5 text-slate-400">
          把 SRI 峰值风险映射到运营生命周期，明确每个阶段的控制重点。
        </p>
      </div>
      <div className="mt-4 rounded-md border border-[#c9a85d]/25 bg-[#c9a85d]/10 px-3 py-2">
        <p className="text-xs font-semibold text-[#d6bd7f]">关键洞察</p>
        <p className="mt-1 text-xs leading-5 text-slate-200">
          {peak.peak_day} 是行中治理峰值日，建议把{peak.peak_dimension_label}
          控制点前移到售前确认和行中打卡。
        </p>
      </div>

      <div className="mt-6 grid gap-3 md:grid-cols-5">
        {phases.map((phase, index) => {
          const value = Math.round(Math.min(100, profile.score * phase.weight + index * 3));
          return (
            <article
              key={phase.label}
              className="rounded-md border border-white/10 bg-white/[0.035] p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-[#c9a85d]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="font-mono text-sm text-slate-300">{value}</span>
              </div>
              <h4 className="mt-4 text-base font-semibold text-white">{phase.label}</h4>
              <p className="mt-2 min-h-10 text-xs leading-5 text-slate-400">{phase.detail}</p>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-800">
                <div className="h-full rounded-full bg-[#c9a85d]" style={{ width: `${value}%` }} />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
