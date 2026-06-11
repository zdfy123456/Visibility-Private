import type { Insight } from "@/data/silvershield-prototype";
import { DecisionBadge } from "./RiskBadge";

export default function InsightPanel({ insights }: { insights: Insight[] }) {
  return (
    <aside className="grid gap-3">
      {insights.map((insight, index) => (
        <article key={insight.title} className="rounded border border-white/10 bg-white/[0.04] p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] text-[#d6bd7f]">INSIGHT {index + 1}</p>
              <h3 className="mt-2 text-base font-semibold text-white">{insight.title}</h3>
            </div>
            <DecisionBadge decision={insight.decision} />
          </div>
          <p className="mt-3 text-sm leading-6 text-slate-300">{insight.body}</p>
          <p className="mt-3 border-t border-white/10 pt-3 font-mono text-[11px] uppercase tracking-[0.16em] text-slate-500">
            Owner: <span className="text-slate-300">{insight.owner}</span>
          </p>
        </article>
      ))}
    </aside>
  );
}
