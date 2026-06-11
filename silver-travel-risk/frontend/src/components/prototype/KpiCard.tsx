import type { PrototypeKpi } from "@/data/silvershield-prototype";
import { RiskBadge, riskTone } from "./RiskBadge";

export default function KpiCard({ kpi }: { kpi: PrototypeKpi }) {
  return (
    <article
      tabIndex={0}
      className="group relative min-h-56 rounded-lg border border-white/10 bg-[linear-gradient(180deg,rgba(15,23,42,0.92),rgba(8,13,22,0.96))] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] transition hover:border-[#d6bd7f]/30 hover:bg-[#111b2a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="max-w-44 text-sm font-semibold text-slate-200">{kpi.label}</p>
        <RiskBadge level={kpi.level} />
      </div>
      <div className="mt-5 flex items-end gap-2">
        <span className="font-mono text-5xl font-semibold tabular-nums text-white">{kpi.value}</span>
        {kpi.unit ? <span className="mb-2 text-xs text-slate-400">{kpi.unit}</span> : null}
      </div>
      <div className="mt-5 h-1.5 overflow-hidden rounded bg-slate-800">
        <div className={`h-full ${riskTone(kpi.level)}`} style={{ width: `${Math.min(Number(kpi.value) || 68, 100)}%` }} />
      </div>
      <p className="mt-4 text-sm leading-6 text-slate-300">{kpi.implication}</p>

      <div className="pointer-events-none absolute left-3 right-3 top-[calc(100%-0.75rem)] z-20 hidden rounded-lg border border-slate-600 bg-[#05070b] p-4 text-xs leading-5 text-slate-200 shadow-2xl shadow-black/40 group-hover:block group-focus:block group-focus-within:block">
        <dl className="grid gap-3">
          <DisclosureRow label="Metric definition" value={kpi.definition} />
          <DisclosureRow label="Risk meaning" value={kpi.implication} />
          <DisclosureRow label="Evidence required" value={kpi.evidence} />
          <DisclosureRow label="Recommended action" value={kpi.action} />
        </dl>
      </div>
    </article>
  );
}

function DisclosureRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#d6bd7f]">{label}</dt>
      <dd className="mt-1 text-slate-200">{value}</dd>
    </div>
  );
}
