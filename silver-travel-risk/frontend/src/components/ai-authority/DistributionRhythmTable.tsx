import type { AuthorityLang, RhythmItem } from "./authorityData";
import { getText } from "./authorityData";
import MockBadge from "./MockBadge";

interface DistributionRhythmTableProps {
  items: RhythmItem[];
  lang: AuthorityLang;
}

export default function DistributionRhythmTable({ items, lang }: DistributionRhythmTableProps) {
  return (
    <section data-testid="distribution-rhythm-table" className="border border-[#d6bd7f]/25 bg-[#0d131d] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#d6bd7f]">
            {lang === "en" ? "30-Day Rhythm" : "30 天传播节奏表"}
          </p>
          <h3 className="mt-2 text-2xl font-semibold text-white">
            {lang === "en" ? "Build awareness, standard, proof and pilot demand" : "建立认知、提出标准、展示试点、邀请合作"}
          </h3>
        </div>
        <MockBadge lang={lang} label={lang === "en" ? "Distribution Placeholder" : "传播节奏占位"} />
      </div>
      <div className="mt-5 grid gap-3">
        {items.map((item) => (
          <article
            key={item.id}
            data-testid="rhythm-row"
            className="grid gap-4 border border-[#d6bd7f]/15 bg-white/[0.035] p-4 xl:grid-cols-[280px_minmax(0,1fr)_minmax(0,1fr)_180px]"
          >
            <h4 className="font-semibold text-[#f8e8bd]">{getText(item.week, lang)}</h4>
            <Cell title={lang === "en" ? "Objective" : "目标"}>{getText(item.objective, lang)}</Cell>
            <Cell title={lang === "en" ? "Assets" : "内容资产"}>{getText(item.assets, lang)}</Cell>
            <Cell title="Mock">{getText(item.mockStatus, lang)}</Cell>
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
