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
    <section className="grid gap-5 border-t border-[#d8c59b] pt-6">
      <div className="max-w-5xl">
        {section.eyebrow ? (
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#7a5a1f]">
            <LocalizedTextBlock text={section.eyebrow} mode={mode} />
          </p>
        ) : null}
        <h2 className="text-3xl font-semibold text-[#07111f]">
          <LocalizedTextBlock text={section.title} mode={mode} enClassName="text-slate-500" />
        </h2>
        {section.body ? (
          <p className="mt-3 text-base leading-8 text-slate-600">
            <LocalizedTextBlock text={section.body} mode={mode} enClassName="text-slate-500" />
          </p>
        ) : null}
      </div>
      {section.items ? (
        <LocalizedListBlock
          list={section.items}
          mode={mode}
          className="grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
          itemClassName="border border-[#e1d2ad] bg-white px-4 py-3 text-sm font-semibold text-[#07111f]"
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
