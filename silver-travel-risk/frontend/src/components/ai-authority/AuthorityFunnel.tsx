import type { AuthorityLang, FunnelStep } from "./authorityData";
import { getText } from "./authorityData";
import MockBadge from "./MockBadge";

interface AuthorityFunnelProps {
  steps: FunnelStep[];
  lang: AuthorityLang;
}

export default function AuthorityFunnel({ steps, lang }: AuthorityFunnelProps) {
  return (
    <section data-testid="authority-funnel" className="border border-[#d6bd7f]/25 bg-[#0d131d] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#d6bd7f]">
            {lang === "en" ? "Content Production Funnel" : "内容生产漏斗"}
          </p>
          <h3 className="mt-2 text-2xl font-semibold text-white">
            Raw Insight → Industry POV → Client Asset
          </h3>
        </div>
        <MockBadge lang={lang} />
      </div>
      <div className="mt-5 grid gap-3">
        {steps.map((step, index) => (
          <article
            key={step.id}
            data-testid="authority-funnel-step"
            className="grid gap-4 border border-[#d6bd7f]/15 bg-white/[0.035] p-4 xl:grid-cols-[190px_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]"
          >
            <div>
              <p className="font-mono text-xs text-[#d6bd7f]">{String(index + 1).padStart(2, "0")}</p>
              <h4 className="mt-2 font-semibold text-white">{step.stage}</h4>
            </div>
            <Cell title={lang === "en" ? "Goal" : "目标"}>{getText(step.goal, lang)}</Cell>
            <Cell title={lang === "en" ? "Output" : "产出类型"}>{getText(step.outputType, lang)}</Cell>
            <Cell title={lang === "en" ? "Mock Example" : "mock 示例"}>{getText(step.example, lang)}</Cell>
          </article>
        ))}
      </div>
    </section>
  );
}

function Cell({ title, children }: { title: string; children: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-[0.16em] text-slate-500">{title}</p>
      <p className="mt-2 text-sm leading-7 text-slate-300">{children}</p>
    </div>
  );
}
