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
      className="grid min-h-full gap-4 rounded-lg border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.055),rgba(15,23,42,0.36))] p-5 shadow-xl shadow-black/15"
    >
      <div>
        {card.badge ? (
          <p className="mb-3 inline-flex rounded border border-[#d6bd7f]/35 bg-[#d6bd7f]/10 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#f8e8bd]">
            <LocalizedTextBlock text={card.badge} mode={mode} />
          </p>
        ) : null}
        <h3 className="text-xl font-semibold text-white">
          <LocalizedTextBlock text={card.title} mode={mode} enClassName="text-slate-500" />
        </h3>
        <p className="mt-3 text-sm leading-7 text-slate-300">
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
