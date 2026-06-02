"use client";

import { translateMarket } from "@/components/dashboardLabels";
import type { Benchmarking } from "@/lib/types";

export default function BenchmarkTable({ benchmarking }: { benchmarking: Benchmarking }) {
  const topScore = Math.max(...benchmarking.markets.map((market) => market.average_readiness), 1);
  const leader = benchmarking.markets.reduce<(typeof benchmarking.markets)[number] | undefined>(
    (best, market) => (!best || market.average_readiness > best.average_readiness ? market : best),
    undefined
  );

  return (
    <section className="rounded-lg border border-slate-700 bg-[#101820] p-4 text-white shadow-sm">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-[#c9a85d]">国家基准</p>
          <h3 className="mt-2 text-lg font-semibold">目的地成熟度对标</h3>
        </div>
        <p className="max-w-sm text-right text-xs leading-5 text-slate-400">
          对比医疗、通行、应急和保险成熟度，用于判断目的地是否支撑银发线路扩张。
        </p>
      </div>
      <div className="mt-4 rounded-md border border-[#c9a85d]/25 bg-[#c9a85d]/10 px-3 py-2">
        <p className="text-xs font-semibold text-[#d6bd7f]">关键洞察</p>
        <p className="mt-1 text-xs leading-5 text-slate-200">
          当前最高成熟度市场为{translateMarket(leader?.market ?? "")}
          ，可作为医疗和应急配置的对标锚点。
        </p>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="min-w-[760px] w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-700 text-left text-xs uppercase tracking-wide text-slate-400">
              <th className="py-3 pr-4">市场</th>
              <th className="px-3 py-3">医疗</th>
              <th className="px-3 py-3">通行</th>
              <th className="px-3 py-3">应急</th>
              <th className="px-3 py-3">保险</th>
              <th className="py-3 pl-3">成熟度</th>
            </tr>
          </thead>
          <tbody>
            {benchmarking.markets.map((market) => (
              <tr key={market.market} className="border-b border-white/10">
                <td className="py-3 pr-4 font-medium text-white">
                  {translateMarket(market.market)}
                </td>
                <td className="px-3 py-3 font-mono text-slate-300">
                  {market.healthcare_accessibility}
                </td>
                <td className="px-3 py-3 font-mono text-slate-300">{market.mobility_readiness}</td>
                <td className="px-3 py-3 font-mono text-slate-300">
                  {market.emergency_response_maturity}
                </td>
                <td className="px-3 py-3 font-mono text-slate-300">
                  {market.insurance_sophistication}
                </td>
                <td className="py-3 pl-3">
                  <div className="flex items-center gap-3">
                    <div className="h-2 w-28 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-[#c9a85d]"
                        style={{ width: `${(market.average_readiness / topScore) * 100}%` }}
                      />
                    </div>
                    <span className="font-mono text-[#d6bd7f]">{market.average_readiness}</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
