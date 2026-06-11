import type { AuthorityLang } from "./authorityData";

interface AuthorityLanguageToggleProps {
  lang: AuthorityLang;
  onChange: (lang: AuthorityLang) => void;
}

const options: Array<{ lang: AuthorityLang; label: string }> = [
  { lang: "zh", label: "中文" },
  { lang: "en", label: "English" },
];

export default function AuthorityLanguageToggle({ lang, onChange }: AuthorityLanguageToggleProps) {
  return (
    <div data-testid="authority-language-toggle" className="inline-flex rounded border border-[#d6bd7f]/35 bg-[#111722] p-1">
      {options.map((option) => (
        <button
          key={option.lang}
          type="button"
          data-testid={`authority-lang-${option.lang}`}
          onClick={() => onChange(option.lang)}
          className={`min-h-10 rounded px-3 text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f1d99a] active:translate-y-px ${
            lang === option.lang
              ? "bg-[#d6bd7f] text-[#070b12] shadow-sm"
              : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
