import type { HeatmapRisk } from "@/data/silvershield-prototype";
import { DecisionBadge, RiskBadge } from "./RiskBadge";

const probabilityAxis = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;
const impactAxis = ["LOW", "MEDIUM", "HIGH", "EXTREME"] as const;

const cellTone: Record<HeatmapRisk["level"], string> = {
  LOW: "border-emerald-500/25 bg-emerald-500/10",
  MODERATE: "border-emerald-400/25 bg-emerald-400/10",
  HIGH: "border-amber-400/35 bg-amber-400/12",
  SEVERE: "border-orange-400/35 bg-orange-500/12",
  CRITICAL: "border-red-300/45 bg-red-600/16",
};

export default function HeatmapGrid({ risks }: { risks: HeatmapRisk[] }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-white/10 bg-[#0b111c]/90 p-4">
      <div className="grid min-w-[980px] grid-cols-[120px_repeat(4,minmax(190px,1fr))] gap-2">
        <div />
        {impactAxis.map((impact) => (
          <div key={impact} className="rounded border border-white/10 bg-white/[0.03] px-3 py-2 text-center font-mono text-xs text-slate-400">
            Impact / {impact}
          </div>
        ))}
        {[...probabilityAxis].reverse().map((probability) => (
          <Row key={probability} probability={probability} risks={risks} />
        ))}
      </div>
    </div>
  );
}

function Row({
  probability,
  risks,
}: {
  probability: HeatmapRisk["probability"];
  risks: HeatmapRisk[];
}) {
  return (
    <>
      <div className="flex items-center rounded border border-white/10 bg-white/[0.03] px-3 py-3 font-mono text-xs text-slate-400">
        Probability / {probability}
      </div>
      {impactAxis.map((impact) => {
        const cellRisks = risks.filter((risk) => risk.probability === probability && risk.impact === impact);
        return (
          <div key={`${probability}-${impact}`} className="min-h-36 rounded border border-white/5 bg-black/20 p-2">
            <div className="grid gap-2">
              {cellRisks.length ? (
                cellRisks.map((risk) => <RiskChip key={risk.name} risk={risk} index={risks.findIndex((item) => item.name === risk.name) + 1} />)
              ) : (
                <span className="rounded border border-white/5 px-2 py-6 text-center text-xs text-slate-600">No material exposure</span>
              )}
            </div>
          </div>
        );
      })}
    </>
  );
}

function RiskChip({ risk, index }: { risk: HeatmapRisk; index: number }) {
  return (
    <article
      tabIndex={0}
      className={`group relative rounded border p-3 text-left transition hover:-translate-y-0.5 hover:border-white/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 active:translate-y-px ${cellTone[risk.level]}`}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-semibold text-white">
          <span className="mr-2 font-mono text-[11px] text-[#d6bd7f]">#{index}</span>
          {risk.name}
        </h3>
        <RiskBadge level={risk.level} />
      </div>
      <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-300">{risk.driver}</p>
      <div className="pointer-events-none absolute left-0 right-0 top-[calc(100%+0.4rem)] z-30 hidden rounded border border-slate-600 bg-[#05070b] p-4 shadow-2xl shadow-black/40 group-hover:block group-focus:block">
        <div className="flex items-start justify-between gap-3">
          <h4 className="text-sm font-semibold text-white">{risk.name}</h4>
          <DecisionBadge decision={risk.decision} />
        </div>
        <dl className="mt-3 grid gap-3 text-xs leading-5 text-slate-200">
          <Field label="Risk Driver" value={risk.driver} />
          <Field label="Evidence" value={risk.evidence} />
          <Field label="Owner" value={risk.owner} />
          <Field label="Control" value={risk.control} />
          <Field label="Decision" value={risk.decision} />
        </dl>
      </div>
    </article>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#d6bd7f]">{label}</dt>
      <dd className="mt-1 text-slate-200">{value}</dd>
    </div>
  );
}
