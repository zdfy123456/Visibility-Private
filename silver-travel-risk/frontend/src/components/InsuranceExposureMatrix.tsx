"use client";

import {
  translateExposureText,
  translateExposureTitle,
  translateSeverity,
} from "@/components/dashboardLabels";
import type { InsuranceLiability } from "@/lib/types";

const severityClass: Record<string, string> = {
  High: "border-red-400/30 bg-red-950/50 text-red-100",
  Medium: "border-[#c9a85d]/35 bg-[#4d3f20]/70 text-amber-50",
  Low: "border-emerald-400/25 bg-emerald-950/40 text-emerald-100",
};

export default function InsuranceExposureMatrix({ liability }: { liability: InsuranceLiability }) {
  const highCount = liability.exposures.filter((item) => item.severity === "High").length;

  return (
    <section className="rounded-lg border border-slate-700 bg-[#0b1422] p-4 text-white shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-[#c9a85d]">保险责任</p>
          <h3 className="mt-2 text-lg font-semibold">保险与责任暴露矩阵</h3>
        </div>
        <p className="max-w-md text-xs leading-5 text-slate-400">
          逐项识别承保缺口、免责风险和旅行社可能保留的运营责任。
        </p>
      </div>
      <div className="mt-4 rounded-md border border-[#c9a85d]/25 bg-[#c9a85d]/10 px-3 py-2">
        <p className="text-xs font-semibold text-[#d6bd7f]">关键洞察</p>
        <p className="mt-1 text-xs leading-5 text-slate-200">
          当前存在 {highCount} 项高等级保险暴露，需先完成条款映射和免责边界确认。
        </p>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-2">
        {liability.exposures.map((exposure) => (
          <article
            key={exposure.title}
            className={`rounded-md border p-4 ${
              severityClass[exposure.severity] ?? severityClass.Medium
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <h4 className="text-sm font-semibold">{translateExposureTitle(exposure.title)}</h4>
              <span className="rounded border border-current/20 px-2 py-0.5 font-mono text-[11px]">
                {translateSeverity(exposure.severity)}
              </span>
            </div>
            <p className="mt-3 text-xs leading-5 opacity-90">
              {translateExposureText(exposure.description)}
            </p>
            <p className="mt-3 border-t border-current/15 pt-3 text-[11px] leading-5 opacity-80">
              {translateExposureText(exposure.underwriting_note)}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
