import type { CopyMode } from "@/lib/client-closing/types";

interface LanguageToggleProps {
  mode: CopyMode;
  onChange: (mode: CopyMode) => void;
}

const options: Array<{ mode: CopyMode; label: string }> = [
  { mode: "zh", label: "中文" },
  { mode: "en", label: "English" },
  { mode: "bilingual", label: "Bilingual" },
];

export default function LanguageToggle({ mode, onChange }: LanguageToggleProps) {
  return (
    <div data-testid="language-toggle" className="inline-flex rounded border border-[#d6bd7f]/40 bg-[#f9f4e8] p-1">
      {options.map((option) => (
        <button
          key={option.mode}
          type="button"
          data-testid={`lang-${option.mode}`}
          onClick={() => onChange(option.mode)}
          className={`min-h-10 rounded px-3 text-xs font-semibold transition active:translate-y-px ${
            mode === option.mode
              ? "bg-[#07111f] text-[#f8edd4] shadow-sm"
              : "text-slate-600 hover:bg-white hover:text-[#07111f]"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
