import { Sparkles } from "lucide-react";
import type { AuthorityLang, ContentType } from "./authorityData";
import { getText } from "./authorityData";
import MockBadge from "./MockBadge";

interface ContentTypeCardProps {
  item: ContentType;
  lang: AuthorityLang;
  onGenerate: (message: string) => void;
}

export default function ContentTypeCard({ item, lang, onGenerate }: ContentTypeCardProps) {
  return (
    <article data-testid="content-type-card" className="grid min-h-full gap-4 rounded-lg border border-[#d6bd7f]/25 bg-[#101720]/90 p-5 shadow-xl shadow-black/15">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <MockBadge lang={lang} label={getText(item.status, lang)} />
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">Mock</span>
        </div>
        <h3 className="mt-4 text-xl font-semibold text-white">{getText(item.title, lang)}</h3>
        <dl className="mt-4 grid gap-3 text-sm leading-6">
          <Field label={lang === "en" ? "Audience" : "适用对象"} value={getText(item.audience, lang)} />
          <Field label={lang === "en" ? "Output Goal" : "输出目标"} value={getText(item.goal, lang)} />
          <Field label={lang === "en" ? "Recommended Length" : "推荐长度"} value={getText(item.length, lang)} />
        </dl>
      </div>
      <button
        type="button"
        data-testid="content-generate-button"
        onClick={() => onGenerate(lang === "en" ? `${getText(item.title, lang)} simulated` : `${getText(item.title, lang)} 已模拟生成`)}
        className="inline-flex min-h-10 items-center justify-center gap-2 self-end rounded border border-[#d6bd7f]/40 bg-white/[0.04] px-3 py-2 text-sm font-semibold text-[#f8e8bd] transition hover:bg-[#d6bd7f] hover:text-[#070b12] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f1d99a] active:translate-y-px"
      >
        <Sparkles className="h-4 w-4" aria-hidden="true" />
        Generate
      </button>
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
