import HeatmapGrid from "@/components/prototype/HeatmapGrid";
import PrototypeShell from "@/components/prototype/PrototypeShell";
import { DecisionBadge, RiskBadge } from "@/components/prototype/RiskBadge";
import { heatmapRisks } from "@/data/silvershield-prototype";

export default function RiskHeatmapPage() {
  return (
    <PrototypeShell
      eyebrow="Probability x Impact Risk Heatmap"
      title="Senior mobility risk concentration map"
      subtitle="A governance-oriented heatmap that shows where probability, impact, evidence, owner, control and decision posture converge."
      conclusion="The material exposure cluster sits in HIGH/EXTREME impact cells: cardiac event, emergency accessibility gap and insurance claim rejection should drive remediation sequencing."
      rightRail={<DecisionBadge decision="Hold" />}
    >
      <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
        <div>
          <div className="mb-4 rounded-lg border border-white/10 bg-white/[0.04] p-4">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#d6bd7f]">Risk Matrix Method</p>
            <p className="mt-2 text-sm leading-7 text-slate-300">
              Probability x Impact 矩阵用于展示风险事件发生概率与影响程度的组合关系；编号与右侧 Top Risk Items 对应，便于董事会快速追踪证据、责任人与控制措施。
            </p>
          </div>
          <HeatmapGrid risks={heatmapRisks} />
        </div>

        <aside className="rounded-lg border border-white/10 bg-[#0b111c]/90 p-4">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#d6bd7f]">Top Risk Items</p>
          <div className="mt-4 grid gap-3">
            {heatmapRisks.slice(0, 6).map((risk, index) => (
              <article key={risk.name} className="rounded border border-white/10 bg-white/[0.04] p-3">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-sm font-semibold text-white">
                    <span className="mr-2 font-mono text-[#d6bd7f]">#{index + 1}</span>
                    {risk.name}
                  </h3>
                  <RiskBadge level={risk.level} />
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-300">{risk.control}</p>
              </article>
            ))}
          </div>
        </aside>
      </section>

      <section className="mt-5 grid gap-3 lg:grid-cols-4">
        {[
          ["Evidence", "Every material risk item must retain source evidence before report release."],
          ["Owner", "No risk item should remain without a named operating or governance owner."],
          ["Control", "Controls must be expressed as executable route, insurance or emergency actions."],
          ["Decision", "Go / Conditional Go / Hold / No-Go is the common executive language."],
        ].map(([label, body]) => (
          <article key={label} className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#d6bd7f]">{label}</p>
            <p className="mt-2 text-sm leading-6 text-slate-300">{body}</p>
          </article>
        ))}
      </section>

      <section className="mt-5 rounded-lg border border-orange-300/25 bg-orange-500/10 p-4">
        <p className="text-sm leading-7 text-orange-50">
          该热力图仅用于演示和内部风险判断，不构成医疗、保险、监管或法律结论。
        </p>
      </section>
    </PrototypeShell>
  );
}
