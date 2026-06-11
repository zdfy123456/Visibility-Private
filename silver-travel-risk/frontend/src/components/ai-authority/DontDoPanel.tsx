import { ShieldAlert } from "lucide-react";
import type { AuthorityLang, LocalizedText } from "./authorityData";
import { getText } from "./authorityData";
import MockBadge from "./MockBadge";

interface DontDoPanelProps {
  items: LocalizedText[];
  lang: AuthorityLang;
}

export default function DontDoPanel({ items, lang }: DontDoPanelProps) {
  return (
    <section data-testid="dont-do-panel" className="border border-[#d6bd7f]/25 bg-[#101720] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <ShieldAlert className="h-5 w-5 text-[#d6bd7f]" aria-hidden="true" />
          <h3 className="text-2xl font-semibold text-white">{lang === "en" ? "Do Not Do" : "不要做什么"}</h3>
        </div>
        <MockBadge lang={lang} label={lang === "en" ? "Risk Boundary" : "风险边界"} />
      </div>
      <ul className="mt-5 grid gap-3 md:grid-cols-2">
        {items.map((item) => (
          <li key={item.en} className="border-t border-[#d6bd7f]/15 pt-3 text-sm leading-7 text-slate-300">
            {getText(item, lang)}
          </li>
        ))}
      </ul>
    </section>
  );
}
