import { CheckCircle2, FileText, Library, Send } from "lucide-react";
import type { AuthorityLang } from "./authorityData";
import MockBadge from "./MockBadge";

interface AuthorityCTAGroupProps {
  lang: AuthorityLang;
  status: string;
  onAction: (message: string) => void;
}

const actions = [
  { id: "brief", icon: FileText, zh: "Generate Authority Brief", en: "Generate Authority Brief" },
  { id: "factory", icon: Send, zh: "Send to Content Factory", en: "Send to Content Factory" },
  { id: "library", icon: Library, zh: "Add to Thought Leadership Library", en: "Add to Thought Leadership Library" },
];

export default function AuthorityCTAGroup({ lang, status, onAction }: AuthorityCTAGroupProps) {
  return (
    <section data-testid="authority-cta-group" className="border-t border-[#d6bd7f]/25 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <MockBadge lang={lang} label="Simulated Action / Mock Only" />
        {status ? (
          <p data-testid="authority-action-status" className="inline-flex items-center gap-2 text-sm font-semibold text-[#f1d99a]">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            {status}
          </p>
        ) : null}
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        {actions.map((action) => (
          <button
            key={action.id}
            type="button"
            data-testid={`authority-action-${action.id}`}
            onClick={() => onAction(lang === "en" ? `${action.en} simulated` : `${action.zh} 已模拟`)}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded border border-[#d6bd7f]/40 bg-[#d6bd7f] px-4 py-2 text-sm font-semibold text-[#070b12] transition hover:bg-[#e4ca8b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f1d99a] active:translate-y-px"
          >
            <action.icon className="h-4 w-4" aria-hidden="true" />
            <span>{lang === "en" ? action.en : action.zh}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
