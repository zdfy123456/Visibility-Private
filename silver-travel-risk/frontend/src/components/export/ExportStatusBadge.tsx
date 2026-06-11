import type { ReactNode } from "react";

type ExportStatusBadgeProps = {
  children: ReactNode;
  tone?: "gold" | "slate" | "blue" | "red";
};

const toneClassName: Record<NonNullable<ExportStatusBadgeProps["tone"]>, string> = {
  gold: "border-[#d6bd7f]/40 bg-[#d6bd7f]/15 text-[#f5df9c]",
  slate: "border-white/10 bg-white/[0.06] text-slate-300",
  blue: "border-cyan-200/20 bg-cyan-200/10 text-cyan-100",
  red: "border-rose-200/25 bg-rose-200/10 text-rose-100",
};

export function ExportStatusBadge({ children, tone = "slate" }: ExportStatusBadgeProps) {
  return (
    <span
      className={[
        "inline-flex min-h-7 items-center rounded-full border px-3 py-1 text-xs font-semibold",
        toneClassName[tone],
      ].join(" ")}
    >
      {children}
    </span>
  );
}
