"use client";

import { useState } from "react";
import { FileDown } from "lucide-react";
import type { CopyMode, DeckSlide } from "@/lib/client-closing/types";
import { getText } from "@/lib/client-closing/types";
import MockBadge from "./MockBadge";
import { LocalizedListBlock, LocalizedTextBlock } from "./LocalizedText";

interface ConsultingDeckPreviewProps {
  slides: DeckSlide[];
  mode: CopyMode;
}

export default function ConsultingDeckPreview({ slides, mode }: ConsultingDeckPreviewProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeSlide = slides[activeIndex] ?? slides[0];

  return (
    <section className="grid gap-5 xl:grid-cols-[360px_minmax(0,1fr)]">
      <aside data-testid="deck-slide-list" className="border border-[#d8c59b] bg-[#fffaf0] p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#7a5a1f]">Slide List</p>
          <MockBadge label="Preview" />
        </div>
        <div className="mt-4 grid gap-2">
          {slides.map((slide, index) => (
            <button
              key={slide.pageNumber}
              type="button"
              data-testid="deck-slide-list-item"
              onClick={() => setActiveIndex(index)}
              className={`grid min-h-16 grid-cols-[42px_minmax(0,1fr)] gap-3 border px-3 py-3 text-left transition active:translate-y-px ${
                activeIndex === index
                  ? "border-[#07111f] bg-[#07111f] text-[#fff8e8]"
                  : "border-[#e1d2ad] bg-white text-[#07111f] hover:border-[#b9954b]"
              }`}
            >
              <span className="font-mono text-xs">{String(slide.pageNumber).padStart(2, "0")}</span>
              <span className="text-sm font-semibold leading-5">{getText(slide.title, mode)}</span>
            </button>
          ))}
        </div>
      </aside>

      <div
        data-testid="deck-slide-preview"
        className="border border-[#d8c59b] bg-[#e9dfc8] p-5 shadow-[0_22px_65px_rgba(44,34,18,0.12)]"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled
              data-testid="export-ppt-cta"
              className="inline-flex min-h-10 cursor-not-allowed items-center gap-2 border border-slate-200 bg-slate-100 px-3 text-xs font-semibold text-slate-400"
            >
              <FileDown className="h-4 w-4" aria-hidden="true" />
              Export to PPT <span className="font-mono uppercase tracking-[0.16em]">Coming Soon</span>
            </button>
            <button
              type="button"
              disabled
              data-testid="export-pdf-cta"
              className="inline-flex min-h-10 cursor-not-allowed items-center gap-2 border border-slate-200 bg-slate-100 px-3 text-xs font-semibold text-slate-400"
            >
              <FileDown className="h-4 w-4" aria-hidden="true" />
              Export to PDF <span className="font-mono uppercase tracking-[0.16em]">Coming Soon</span>
            </button>
          </div>
          <MockBadge label="Mock / Preview" />
        </div>

        <article className="aspect-video bg-[#fffdf8] p-8 shadow-[inset_0_0_0_1px_rgba(185,149,75,0.28)]">
          <div className="flex h-full flex-col">
            <header className="flex items-center justify-between border-b border-[#d8c59b] pb-3">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#7a5a1f]">
                Silver Travel Risk Intelligence
              </p>
              <MockBadge label="Preview" />
            </header>
            <div className="grid flex-1 content-center gap-5 py-5">
              <div>
                <p className="text-sm font-semibold text-[#7a5a1f]">
                  <LocalizedTextBlock text={activeSlide.subtitle} mode={mode} enClassName="text-slate-500" />
                </p>
                <h2
                  data-testid="deck-slide-title"
                  className="mt-3 max-w-5xl text-4xl font-semibold leading-tight text-[#07111f]"
                >
                  <LocalizedTextBlock text={activeSlide.title} mode={mode} enClassName="text-slate-500" />
                </h2>
              </div>
              <LocalizedListBlock
                list={activeSlide.bullets}
                mode={mode}
                className="max-w-5xl"
                itemClassName="border-l-2 border-[#b9954b] bg-[#faf3e4] px-4 py-2 text-sm leading-6 text-slate-700"
              />
              <div className="border border-[#d8c59b] bg-[#f8f1df] p-4">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7a5a1f]">Insight</p>
                <p className="mt-2 text-sm leading-6 text-slate-700">
                  <LocalizedTextBlock text={activeSlide.insight} mode={mode} enClassName="text-slate-500" />
                </p>
              </div>
            </div>
            <footer className="flex items-center justify-between border-t border-[#d8c59b] pt-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-slate-500">Internal Reference</span>
              <span className="font-mono text-sm text-[#07111f]">{String(activeSlide.pageNumber).padStart(2, "0")}</span>
            </footer>
          </div>
        </article>
      </div>
    </section>
  );
}
