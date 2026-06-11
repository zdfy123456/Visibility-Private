import Link from "next/link";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { getText, type ClosingCTAItem, type CopyMode } from "@/lib/client-closing/types";

interface ClosingCTAProps {
  item: ClosingCTAItem;
  mode: CopyMode;
}

const toneClasses = {
  primary: "border-[#d6bd7f] bg-[#d6bd7f] text-[#07111f] hover:bg-[#e4ca8b]",
  secondary: "border-white/15 bg-white/[0.06] text-slate-100 hover:border-[#d6bd7f]/45 hover:text-white",
  ghost: "border-white/10 bg-slate-950/40 text-slate-300 hover:border-[#d6bd7f]/35 hover:text-white",
};

export default function ClosingCTA({ item, mode }: ClosingCTAProps) {
  const label = getText(item.label, mode);
  const tone = item.tone ?? "ghost";
  const className = `inline-flex min-h-11 items-center justify-center gap-2 rounded border px-4 py-2 text-sm font-semibold transition active:translate-y-px ${toneClasses[tone]}`;
  const testIdProps = item.testId ? { "data-testid": item.testId } : {};

  if (item.disabled || !item.href) {
    return (
      <button
        type="button"
        disabled
        {...testIdProps}
        className="inline-flex min-h-11 cursor-not-allowed items-center justify-center gap-2 rounded border border-slate-200 bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-400"
      >
        <LockKeyhole className="h-4 w-4" aria-hidden="true" />
        <span>{label}</span>
        {item.comingSoon ? <span className="font-mono text-[10px] uppercase tracking-[0.16em]">Coming Soon</span> : null}
      </button>
    );
  }

  return (
    <Link href={item.href} {...testIdProps} className={className}>
      <span>{label}</span>
      <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </Link>
  );
}
