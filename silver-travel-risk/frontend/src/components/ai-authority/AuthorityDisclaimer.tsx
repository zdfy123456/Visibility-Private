import type { AuthorityLang, LocalizedText } from "./authorityData";
import { getText } from "./authorityData";

interface AuthorityDisclaimerProps {
  disclaimer: LocalizedText;
  lang: AuthorityLang;
}

export default function AuthorityDisclaimer({ disclaimer, lang }: AuthorityDisclaimerProps) {
  return (
    <section
      data-testid="authority-disclaimer"
      className="border-t border-[#d6bd7f]/25 bg-[#090d14] px-5 py-5 text-sm leading-7 text-slate-300"
    >
      <div className="mx-auto max-w-[1520px]">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#d6bd7f]">Disclaimer</p>
        <p className="mt-2 max-w-6xl">{getText(disclaimer, lang)}</p>
      </div>
    </section>
  );
}
