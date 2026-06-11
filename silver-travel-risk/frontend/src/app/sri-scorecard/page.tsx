import PrototypeShell from "@/components/prototype/PrototypeShell";
import { DecisionBadge, RiskBadge } from "@/components/prototype/RiskBadge";
import { sriFactors, sriThresholds } from "@/data/silvershield-prototype";

const score = sriFactors.reduce((sum, factor) => sum + factor.score * factor.weight, 0);

export default function SRIScorecardPage() {
  return (
    <PrototypeShell
      eyebrow="SRI Scorecard"
      title="Senior Risk Index commercial scoring model"
      subtitle="Senior Risk Index translates age exposure, chronic disease, mobility, environment, healthcare, transit and insurance vulnerability into an explainable commercial risk posture."
      conclusion="当前 SRI 分数处于 SEVERE 区间，不建议直接自动放行；可在人工复核、行程调整和保险条款确认后进入条件通过流程。"
      rightRail={<DecisionBadge decision="Hold" />}
    >
      <div className="grid gap-5 xl:grid-cols-[420px_minmax(0,1fr)]">
        <section className="rounded-lg border border-[#d6bd7f]/30 bg-[linear-gradient(180deg,rgba(214,189,127,0.13),rgba(11,17,28,0.96))] p-5 shadow-2xl shadow-black/20">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#d6bd7f]">Total Score</p>
          <div className="mt-5 flex items-end gap-3">
            <span className="font-mono text-7xl font-semibold tabular-nums text-white">{score.toFixed(1)}</span>
            <span className="mb-3 text-sm text-slate-400">/ 100</span>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
            <RiskBadge level="SEVERE" />
            <DecisionBadge decision="Hold" />
          </div>
          <div className="mt-5 space-y-4 text-sm leading-7 text-slate-300">
            <Explanation label="Business Meaning" value="当前行程不建议直接自动放行。分数反映医疗、交通、保险和应急证据链仍有明显缺口。" />
            <Explanation label="Recommended Action" value="人工复核 + 调整高风险节点 + 补充保险责任确认 + 医疗响应路径确认。" />
            <Explanation label="Conditional Go Pathway" value="当高权重医疗和保险因子完成整改后，可从 Hold gate 进入条件通过流程。" />
          </div>
        </section>

        <section className="rounded-lg border border-white/10 bg-[#0b111c]/90 p-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#d6bd7f]">Formula</p>
              <h3 className="mt-2 text-xl font-semibold text-white">SRI weighted model</h3>
            </div>
            <code className="rounded border border-white/10 bg-black/30 px-3 py-2 font-mono text-xs text-slate-300">
              SRI = (A x 0.20) + (C x 0.25) + (M x 0.15) + (E x 0.10) + (H x 0.15) + (T x 0.10) + (I x 0.05)
            </code>
          </div>
          <div className="mt-5 overflow-x-auto">
            <table className="min-w-[920px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-y border-white/10 bg-white/[0.04] text-xs uppercase tracking-wide text-slate-400">
                  <th className="px-3 py-3">Code</th>
                  <th className="px-3 py-3">Factor</th>
                  <th className="px-3 py-3">Weight</th>
                  <th className="px-3 py-3">Score</th>
                  <th className="px-3 py-3">Weighted contribution</th>
                  <th className="px-3 py-3">Primary driver</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {sriFactors.map((factor) => (
                  <tr key={factor.code} className="align-top">
                    <td className="px-3 py-4 font-mono text-[#d6bd7f]">{factor.code}</td>
                    <td className="px-3 py-4 font-semibold text-white">{factor.name}</td>
                    <td className="px-3 py-4 font-mono text-slate-300">{Math.round(factor.weight * 100)}%</td>
                    <td className="px-3 py-4 font-mono text-slate-300">{factor.score}</td>
                    <td className="px-3 py-4 font-mono font-semibold text-white">{(factor.score * factor.weight).toFixed(1)}</td>
                    <td className="px-3 py-4 leading-6 text-slate-300">{factor.driver}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <section className="mt-5 rounded-lg border border-white/10 bg-[#0b111c]/90 p-5">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#d6bd7f]">Risk Level Bar</p>
        <div className="mt-5 grid gap-2 lg:grid-cols-5">
          {sriThresholds.map((threshold) => (
            <div key={threshold.range} className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
              <p className="font-mono text-sm font-semibold text-white">{threshold.range}</p>
              <p className="mt-2 text-sm font-semibold text-slate-200">{threshold.label}</p>
              <div className="mt-3">
                <DecisionBadge decision={threshold.decision} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </PrototypeShell>
  );
}

function Explanation({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-t border-white/10 pt-4 first:border-t-0 first:pt-0">
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#d6bd7f]">{label}</p>
      <p className="mt-1 text-slate-200">{value}</p>
    </div>
  );
}
