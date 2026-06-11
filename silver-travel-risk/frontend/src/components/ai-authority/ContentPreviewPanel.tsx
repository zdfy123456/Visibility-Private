import type { AuthorityLang } from "./authorityData";
import MockBadge from "./MockBadge";

interface ContentPreviewPanelProps {
  lang: AuthorityLang;
  preview: string;
}

export default function ContentPreviewPanel({ lang, preview }: ContentPreviewPanelProps) {
  return (
    <div data-testid="content-preview-panel" className="min-h-[320px] border border-[#d6bd7f]/20 bg-[#0b111a] p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#d6bd7f]">
          {lang === "en" ? "Generated Preview" : "生成结果预览"}
        </p>
        <MockBadge lang={lang} label={lang === "en" ? "Placeholder Output" : "占位内容"} />
      </div>
      <p data-testid="content-preview-text" className="mt-5 whitespace-pre-line text-sm leading-7 text-slate-300">
        {preview}
      </p>
    </div>
  );
}
