import type { ThoughtMaturity } from "./authorityData";

interface MaturityBadgeProps {
  maturity: ThoughtMaturity;
}

const maturityClass: Record<ThoughtMaturity, string> = {
  Raw: "border-slate-500/40 text-slate-300",
  Drafted: "border-sky-400/40 text-sky-200",
  Validated: "border-emerald-400/40 text-emerald-200",
  "Client-ready": "border-[#d6bd7f]/50 text-[#f8e8bd]",
  Published: "border-white/40 text-white",
};

export default function MaturityBadge({ maturity }: MaturityBadgeProps) {
  return (
    <span
      data-testid="thought-maturity-badge"
      className={`inline-flex rounded border bg-white/[0.035] px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] ${maturityClass[maturity]}`}
    >
      {maturity}
    </span>
  );
}
