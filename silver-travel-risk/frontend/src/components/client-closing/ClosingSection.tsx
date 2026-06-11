import type { ClosingSectionContent, CopyMode } from "@/lib/client-closing/types";
import ClosingCard from "./ClosingCard";
import { LocalizedListBlock, LocalizedTextBlock } from "./LocalizedText";

interface ClosingSectionProps {
  section: ClosingSectionContent;
  mode: CopyMode;
  itemTestId?: string;
  cardTestId?: string;
}

export default function ClosingSection({ section, mode, itemTestId, cardTestId }: ClosingSectionProps) {
  return (
    <section className="grid gap-5 border-t border-[#d6bd7f]/25 pt-6">
      <div className="max-w-5xl">
        {section.eyebrow ? (
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#d6bd7f]">
            <LocalizedTextBlock text={section.eyebrow} mode={mode} />
          </p>
        ) : null}
        <h2 className="text-3xl font-semibold text-white">
          <LocalizedTextBlock text={section.title} mode={mode} enClassName="text-slate-500" />
        </h2>
        {section.body ? (
          <p className="mt-3 text-base leading-8 text-slate-300">
            <LocalizedTextBlock text={section.body} mode={mode} enClassName="text-slate-500" />
          </p>
        ) : null}
      </div>
      {section.items ? (
        <LocalizedListBlock
          list={section.items}
          mode={mode}
          className="grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
          itemClassName="rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-semibold text-slate-100"
          itemTestId={itemTestId}
        />
      ) : null}
      {section.cards ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {section.cards.map((card) => (
            <ClosingCard key={card.title.en} card={card} mode={mode} testId={cardTestId} />
          ))}
        </div>
      ) : null}
    </section>
  );
}
