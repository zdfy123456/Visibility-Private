import type { ClosingCardItem, CopyMode } from "@/lib/client-closing/types";
import ClosingCTA from "./ClosingCTA";
import { LocalizedTextBlock } from "./LocalizedText";

interface ClosingCardProps {
  card: ClosingCardItem;
  mode: CopyMode;
  testId?: string;
}

export default function ClosingCard({ card, mode, testId }: ClosingCardProps) {
  return (
    <article
      data-testid={testId}
      className="grid min-h-full gap-4 border border-[#d8c59b] bg-[#fffaf0] p-5 shadow-[0_14px_38px_rgba(44,34,18,0.06)]"
    >
      <div>
        {card.badge ? (
          <p className="mb-3 inline-flex rounded border border-[#d6bd7f] bg-[#f8efd8] px-2 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#7a5a1f]">
            <LocalizedTextBlock text={card.badge} mode={mode} />
          </p>
        ) : null}
        <h3 className="text-xl font-semibold text-[#07111f]">
          <LocalizedTextBlock text={card.title} mode={mode} enClassName="text-slate-500" />
        </h3>
        <p className="mt-3 text-sm leading-7 text-slate-600">
          <LocalizedTextBlock text={card.body} mode={mode} enClassName="text-slate-500" />
        </p>
      </div>
      {card.cta ? (
        <div className="self-end">
          <ClosingCTA item={card.cta} mode={mode} />
        </div>
      ) : null}
    </article>
  );
}
