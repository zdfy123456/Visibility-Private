import type { CopyMode, LocalizedText } from "@/lib/client-closing/types";
import { LocalizedTextBlock } from "./LocalizedText";

interface DisclaimerBlockProps {
  disclaimer: LocalizedText;
  mode: CopyMode;
}

export default function DisclaimerBlock({ disclaimer, mode }: DisclaimerBlockProps) {
  return (
    <section
      data-testid="closing-disclaimer"
      className="border-t border-[#d8c59b] bg-[#f8f1df] px-5 py-5 text-sm leading-7 text-slate-700"
    >
      <div className="mx-auto max-w-[1520px]">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7a5a1f]">Disclaimer</p>
        <p className="mt-2 max-w-6xl">
          <LocalizedTextBlock text={disclaimer} mode={mode} enClassName="text-slate-500" />
        </p>
      </div>
    </section>
  );
}
