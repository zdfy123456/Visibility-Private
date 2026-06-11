import type { ClosingHeroContent, CopyMode } from "@/lib/client-closing/types";
import { LocalizedListBlock, LocalizedTextBlock } from "./LocalizedText";

interface ClosingHeroProps {
  hero: ClosingHeroContent;
  mode: CopyMode;
}

export default function ClosingHero({ hero, mode }: ClosingHeroProps) {
  return (
    <section
      data-testid="closing-hero"
      className="grid gap-6 border-b border-[#d6bd7f]/25 pb-8 xl:grid-cols-[minmax(0,1fr)_430px]"
    >
      <div>
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#d6bd7f]">
          <LocalizedTextBlock text={hero.eyebrow} mode={mode} />
        </p>
        <h2 className="mt-5 max-w-5xl text-5xl font-semibold leading-tight text-white text-balance xl:text-6xl">
          <LocalizedTextBlock text={hero.title} mode={mode} enClassName="text-slate-500" />
        </h2>
        <p className="mt-5 max-w-4xl text-base leading-8 text-slate-300">
          <LocalizedTextBlock text={hero.subtitle} mode={mode} enClassName="text-slate-500" />
        </p>
      </div>
      <aside className="self-end rounded-lg border border-[#d6bd7f]/30 bg-[linear-gradient(145deg,rgba(214,189,127,0.14),rgba(15,23,42,0.72))] p-5 shadow-2xl shadow-black/20">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#d6bd7f]">Executive Signal</p>
        {hero.proofPoints ? (
          <LocalizedListBlock
            list={hero.proofPoints}
            mode={mode}
            className="mt-4"
            itemClassName="border-t border-[#d6bd7f]/20 pt-3 text-sm font-semibold text-slate-50"
          />
        ) : (
          <p className="mt-4 text-sm leading-7 text-slate-300">
            {mode === "en"
              ? "Designed for pilot discussion, internal approval and client-facing executive review."
              : "用于试点讨论、内部立项和客户管理层预览的展示界面。"}
          </p>
        )}
      </aside>
    </section>
  );
}
