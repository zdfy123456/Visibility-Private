"use client";

import { ArrowUpRight, ShieldCheck, TrendingUp } from "lucide-react";
import { translateBaselineLabel } from "@/components/dashboardLabels";
import type { SRIProfile } from "@/lib/types";

interface ExecutiveSummaryProps {
  profile: SRIProfile;
  title?: string;
  description?: string;
  topRisks: string[];
  benchmarkLabel?: string;
}

export default function ExecutiveSummary({
  profile,
  title = "企业风险情报总览",
  description = "面向机构决策层的银发行程风险组合视图。",
  topRisks,
  benchmarkLabel = "跨市场基准",
}: ExecutiveSummaryProps) {
  const score = Math.round(profile.score);
  const delta = profile.baseline_segmentation?.score_delta ?? 0;
  const deltaLabel =
    delta === 0
      ? "与基准持平"
      : delta > 0
        ? `高于基准 ${Math.round(delta)} 分`
        : `低于基准 ${Math.abs(Math.round(delta))} 分`;
  const controlPosture =
    score >= 60 ? "需管理层复核" : score >= 35 ? "可控但需闭环" : "可进入常规审批";

  return (
    <section className="overflow-hidden rounded-lg border border-slate-700 bg-[#07111f] text-white shadow-2xl shadow-slate-950/25">
      <div className="grid gap-0 lg:grid-cols-[minmax(0,1fr)_390px]">
        <div className="min-w-0 border-b border-white/10 p-5 sm:p-7 lg:border-b-0 lg:border-r">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-[#c9a85d]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            管理层风险简报
          </div>
          <div className="mt-5 max-w-3xl">
            <h2 className="text-2xl font-semibold leading-tight text-white sm:text-3xl">{title}</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">{description}</p>
          </div>
          <div className="mt-6 rounded-md border border-[#c9a85d]/25 bg-[#c9a85d]/10 px-4 py-3">
            <p className="text-xs font-semibold text-[#d6bd7f]">关键洞察</p>
            <p className="mt-1 text-sm leading-6 text-slate-100">
              当前 SRI 为 {score}，{deltaLabel}，建议按“{controlPosture}”处理后续上架与复核节奏。
            </p>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <Metric label="SRI 总分" value={String(score)} helper={String(profile.risk_level)} />
            <Metric
              label="峰值暴露"
              value={profile.portfolio.peak_day}
              helper={`${profile.portfolio.peak_dimension_label} ${Math.round(profile.portfolio.peak_value)}`}
            />
            <Metric
              label="基准偏离"
              value={delta > 0 ? `+${Math.round(delta)}` : String(Math.round(delta))}
              helper={translateBaselineLabel(
                profile.baseline_segmentation?.label ?? benchmarkLabel
              )}
            />
          </div>
        </div>

        <aside className="bg-white/[0.03] p-5 sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] text-slate-400">五项优先风险</p>
              <p className="mt-1 text-sm text-slate-300">按残余风险和治理优先级排序</p>
            </div>
            <TrendingUp className="h-5 w-5 text-[#c9a85d]" aria-hidden="true" />
          </div>
          <ol className="mt-5 space-y-2">
            {topRisks.slice(0, 5).map((risk, index) => (
              <li
                key={risk}
                className="flex items-start gap-3 rounded-md border border-white/10 bg-white/[0.04] px-3 py-2.5"
              >
                <span className="mt-0.5 font-mono text-xs text-[#c9a85d]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="text-sm leading-5 text-slate-100">{risk}</span>
              </li>
            ))}
          </ol>
          <div className="mt-5 flex items-center gap-2 text-xs font-medium text-slate-300">
            <ArrowUpRight className="h-4 w-4 text-[#c9a85d]" aria-hidden="true" />
            本视图仅用于看板决策，不生成报告文件或演示稿。
          </div>
        </aside>
      </div>
    </section>
  );
}

function Metric({ label, value, helper }: { label: string; value: string; helper: string }) {
  return (
    <div className="rounded-md border border-white/10 bg-white/[0.04] p-4">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-white">{value}</p>
      <p className="mt-1 text-xs leading-5 text-slate-400">{helper}</p>
    </div>
  );
}
