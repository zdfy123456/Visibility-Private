import type { BenchmarkMarket } from "@/data/silvershield-prototype";

const metricColumns = [
  { key: "healthcareAccessibility", label: "医疗可达性" },
  { key: "seniorFriendliness", label: "银发友好度" },
  { key: "emergencyResponse", label: "紧急响应" },
  { key: "accessibilityMaturity", label: "无障碍成熟度" },
  { key: "medicalDensity", label: "医疗密度" },
  { key: "policyMaturity", label: "政策成熟度" },
] as const;

export default function PrototypeBenchmarkTable({ markets }: { markets: BenchmarkMarket[] }) {
  return (
    <section className="rounded-lg border border-white/10 bg-[#0b111c]/90 p-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#d6bd7f]">Benchmark Intelligence</p>
          <h3 className="mt-2 text-xl font-semibold text-white">Country / destination maturity matrix</h3>
        </div>
        <p className="max-w-2xl text-sm leading-6 text-slate-400">
          Mock benchmark values are scored 0-100. Formal use requires source URL, year, methodology, geography and update frequency.
        </p>
      </div>
      <div className="mt-5 overflow-x-auto">
        <table className="min-w-[1280px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-y border-white/10 bg-white/[0.04] text-xs uppercase tracking-wide text-slate-400">
              <th className="px-3 py-3">Market</th>
              {metricColumns.map((column) => (
                <th key={column.key} className="px-3 py-3">{column.label}</th>
              ))}
              <th className="px-3 py-3">3-5 年趋势</th>
              <th className="px-3 py-3">Management interpretation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {markets.map((market) => (
              <tr key={market.market} className="align-top transition hover:bg-white/[0.035]">
                <td className="px-3 py-4">
                  <span className="block font-semibold text-white">{market.market}</span>
                  <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">
                    Annual indicator
                  </span>
                </td>
                {metricColumns.map((column) => (
                  <td key={column.key} className="px-3 py-4">
                    <Score value={market[column.key]} />
                  </td>
                ))}
                <td className="px-3 py-4">
                  <div className="flex h-12 items-end gap-1">
                    {market.trend.map((value, index) => (
                      <span
                        key={`${market.market}-${index}`}
                        className="w-7 rounded-t bg-[#d6bd7f]"
                        style={{ height: `${Math.max(18, value * 0.5)}px`, opacity: 0.4 + index * 0.12 }}
                        title={`${2021 + index}: ${value}`}
                      />
                    ))}
                  </div>
                  <div className="mt-2 flex gap-3 font-mono text-[10px] text-slate-500">
                    <span>2021</span>
                    <span>2025</span>
                  </div>
                </td>
                <td className="max-w-md px-3 py-4 text-sm leading-6 text-slate-300">{market.managementInterpretation}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Score({ value }: { value: number }) {
  const tone =
    value >= 85
      ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-100"
      : value >= 70
        ? "border-amber-400/30 bg-amber-400/10 text-amber-100"
        : "border-red-400/30 bg-red-500/10 text-red-100";

  return <span className={`inline-flex min-w-12 justify-center rounded border px-2 py-1 font-mono text-xs font-semibold ${tone}`}>{value}</span>;
}
