"use client";

import type { ExportLanguage } from "@/lib/export/exportTypes";

type ExportLanguageToggleProps = {
  language: ExportLanguage;
  onLanguageChange: (language: ExportLanguage) => void;
};

export function ExportLanguageToggle({
  language,
  onLanguageChange,
}: ExportLanguageToggleProps) {
  return (
    <div className="inline-flex rounded-full border border-white/10 bg-white/[0.04] p-1">
      {[
        { value: "cn", label: "中文" },
        { value: "en", label: "English" },
      ].map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onLanguageChange(option.value as ExportLanguage)}
          className={[
            "min-h-9 rounded-full px-4 text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300",
            language === option.value
              ? "bg-[#d6bd7f] text-slate-950 shadow-lg shadow-[#d6bd7f]/20"
              : "text-slate-400 hover:bg-white/[0.07] hover:text-white",
          ].join(" ")}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
