import PrototypeBenchmarkTable from "@/components/prototype/BenchmarkTable";
import PrototypeShell from "@/components/prototype/PrototypeShell";
import { benchmarkMarkets } from "@/data/silvershield-prototype";

export default function BenchmarkIntelligencePage() {
  return (
    <PrototypeShell
      eyebrow="Benchmark Intelligence"
      title="Country maturity and destination readiness comparison"
      subtitle="Benchmark Intelligence compares Japan, Singapore, China, Thailand and South Korea across healthcare, senior friendliness, emergency response, accessibility, medical density and policy maturity."
      conclusion="日本与新加坡更适合作为治理参考，中国市场需要结合本地试点进行校准；所有数据仍为 mock / placeholder，需要真实来源、年份、口径和更新频率。"
    >
      <section className="mb-5 rounded-lg border border-[#d6bd7f]/30 bg-[#d6bd7f]/10 p-5">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#d6bd7f]">Benchmark Insight</p>
        <h3 className="mt-2 text-2xl font-semibold tracking-tight text-white">基准洞察</h3>
        <p className="mt-3 max-w-5xl text-sm leading-7 text-slate-300">
          日本与新加坡更适合作为治理参考，中国市场需要结合本地试点进行校准。趋势图和宽表仅作为辅助证据，不替代真实年度指标库。
        </p>
      </section>

      <PrototypeBenchmarkTable markets={benchmarkMarkets} />

      <section className="mt-5 grid gap-3 xl:grid-cols-5">
        {benchmarkMarkets.map((market) => (
          <article key={market.market} className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#d6bd7f]">{market.market}</p>
            <p className="mt-3 text-sm leading-6 text-slate-300">{market.managementInterpretation}</p>
            <div className="mt-4 flex h-16 items-end gap-1">
              {market.trend.map((value, index) => (
                <span
                  key={`${market.market}-trend-${index}`}
                  className="flex-1 rounded-t bg-[#d6bd7f]"
                  style={{ height: `${Math.max(20, value * 0.62)}px`, opacity: 0.42 + index * 0.11 }}
                />
              ))}
            </div>
            <div className="mt-2 flex justify-between font-mono text-[10px] text-slate-500">
              <span>2021</span>
              <span>2025</span>
            </div>
          </article>
        ))}
      </section>

      <section className="mt-5 rounded-lg border border-orange-300/25 bg-orange-500/10 p-4">
        <p className="text-sm leading-7 text-orange-50">
          当前 Benchmark 数据为 mock / placeholder，仅用于演示和内部风险判断。正式使用前必须补充来源、年份、统计口径、区域粒度和更新频率。
        </p>
      </section>
    </PrototypeShell>
  );
}
