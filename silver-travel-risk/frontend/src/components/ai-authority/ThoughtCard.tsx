import type { AuthorityLang, ThoughtItem } from "./authorityData";
import { getText } from "./authorityData";
import MaturityBadge from "./MaturityBadge";
import MockBadge from "./MockBadge";

interface ThoughtCardProps {
  item: ThoughtItem;
  lang: AuthorityLang;
}

export default function ThoughtCard({ item, lang }: ThoughtCardProps) {
  return (
    <article data-testid="thought-card" className="rounded-lg border border-[#d6bd7f]/25 bg-[#101720]/90 p-5 shadow-xl shadow-black/15">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <MaturityBadge maturity={item.maturity} />
        <MockBadge lang={lang} label={lang === "en" ? "Maturity Placeholder" : "成熟度占位"} />
      </div>
      <p className="mt-4 font-mono text-xs uppercase tracking-[0.18em] text-[#d6bd7f]">{item.category}</p>
      <h3 className="mt-2 text-xl font-semibold text-white">{item.title.en}</h3>
      <p className="mt-1 text-base font-semibold text-[#f8e8bd]">{item.title.zh}</p>
      <p className="mt-4 text-sm leading-7 text-slate-300">{getText(item.thesis, lang)}</p>
      <dl className="mt-5 grid gap-3 text-sm leading-6">
        <Field label={lang === "en" ? "Clients" : "可用于哪些客户"} value={getText(item.clients, lang)} />
        <Field label={lang === "en" ? "Generated Assets" : "可生成什么内容"} value={getText(item.outputs, lang)} />
      </dl>
      <div className="mt-4 flex flex-wrap gap-2">
        {item.authorityTags.map((tag) => (
          <span key={tag} data-testid="thought-authority-tag" className="rounded border border-white/10 bg-white/[0.04] px-2 py-1 text-xs text-slate-300">
            {tag}
          </span>
        ))}
      </div>
    </article>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-[0.14em] text-slate-500">{label}</dt>
      <dd className="mt-1 text-slate-300">{value}</dd>
    </div>
  );
}
