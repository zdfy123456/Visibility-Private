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
      className="grid gap-6 border-b border-[#d8c59b] pb-8 xl:grid-cols-[minmax(0,1fr)_420px]"
    >
      <div>
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#7a5a1f]">
          <LocalizedTextBlock text={hero.eyebrow} mode={mode} />
        </p>
        <h2 className="mt-5 max-w-5xl text-5xl font-semibold leading-[1.02] text-[#07111f] text-balance xl:text-7xl">
          <LocalizedTextBlock text={hero.title} mode={mode} enClassName="text-slate-500" />
        </h2>
        <p className="mt-5 max-w-4xl text-lg leading-8 text-slate-600">
          <LocalizedTextBlock text={hero.subtitle} mode={mode} enClassName="text-slate-500" />
        </p>
      </div>
      <aside className="self-end border border-[#d8c59b] bg-[#fffaf0] p-5 shadow-[0_18px_55px_rgba(44,34,18,0.08)]">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7a5a1f]">Executive Signal</p>
        {hero.proofPoints ? (
          <LocalizedListBlock
            list={hero.proofPoints}
            mode={mode}
            className="mt-4"
            itemClassName="border-t border-[#eadbb8] pt-3 text-sm font-semibold text-[#07111f]"
          />
        ) : (
          <p className="mt-4 text-sm leading-7 text-slate-600">
            {mode === "en"
              ? "Designed for pilot discussion, internal approval and client-facing executive review."
              : "用于试点讨论、内部立项和客户管理层预览的展示界面。"}
          </p>
        )}
      </aside>
    </section>
  );
}
