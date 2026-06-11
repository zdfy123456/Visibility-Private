import type { CopyMode, WhitepaperDataCard, WhitepaperSection } from "@/lib/client-closing/types";
import MockBadge from "./MockBadge";
import { LocalizedTextBlock } from "./LocalizedText";

interface WhitepaperPreviewPanelProps {
  sections: WhitepaperSection[];
  dataCards: WhitepaperDataCard[];
  mode: CopyMode;
}

export default function WhitepaperPreviewPanel({ sections, dataCards, mode }: WhitepaperPreviewPanelProps) {
  return (
    <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
      <article className="border border-[#d8c59b] bg-[#fffdf8] p-6 shadow-[0_22px_65px_rgba(44,34,18,0.1)]">
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-[#d8c59b] pb-5">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#7a5a1f]">Whitepaper Contents</p>
            <h2 className="mt-2 text-3xl font-semibold text-[#07111f]">
              {mode === "en" ? "Preview Table of Contents" : "白皮书目录预览"}
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <MockBadge label={mode === "en" ? "Preview version" : "预览版本"} />
            <MockBadge label={mode === "en" ? "Data placeholders to be validated" : "数据占位，待验证"} />
            <MockBadge label={mode === "en" ? "Not official policy document" : "非官方政策文件"} />
          </div>
        </header>
        <div className="mt-5 grid gap-3">
          {sections.map((section, index) => (
            <div
              key={section.title.en}
              data-testid="whitepaper-section-item"
              className="grid gap-3 border border-[#eadbb8] bg-[#fbf7ee] p-4 md:grid-cols-[52px_minmax(0,1fr)]"
            >
              <span className="font-mono text-sm text-[#7a5a1f]">{String(index + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="text-lg font-semibold text-[#07111f]">
                  <LocalizedTextBlock text={section.title} mode={mode} enClassName="text-slate-500" />
                </h3>
                <p className="mt-2 text-sm leading-7 text-slate-600">
                  <LocalizedTextBlock text={section.summary} mode={mode} enClassName="text-slate-500" />
                </p>
              </div>
            </div>
          ))}
        </div>
      </article>
      <aside className="grid content-start gap-4">
        {dataCards.map((card) => (
          <article key={card.metric.en} data-testid="whitepaper-data-card" className="border border-[#d8c59b] bg-[#fffaf0] p-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7a5a1f]">
              <LocalizedTextBlock text={card.metric} mode={mode} enClassName="text-slate-500" />
            </p>
            <p className="mt-3 text-3xl font-semibold text-[#07111f]">{card.value}</p>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              <LocalizedTextBlock text={card.note} mode={mode} enClassName="text-slate-500" />
            </p>
          </article>
        ))}
        <article data-testid="whitepaper-chart-placeholder" className="border border-dashed border-[#d8c59b] bg-white p-5">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#7a5a1f]">Chart Placeholder</p>
          <div className="mt-4 grid h-40 grid-cols-5 items-end gap-2 border-l border-b border-[#d8c59b] px-3 pb-3">
            {[34, 58, 46, 72, 63].map((height) => (
              <span key={height} className="block bg-[#b9954b]" style={{ height: `${height}%` }} />
            ))}
          </div>
          <p className="mt-3 text-sm text-slate-500">
            {mode === "en" ? "Data placeholders to be validated." : "数据占位，待验证。"}
          </p>
        </article>
      </aside>
    </section>
  );
}
