import type { ReactNode } from "react";
import type { CopyMode, LocalizedText } from "@/lib/client-closing/types";
import { getText } from "@/lib/client-closing/types";
import DisclaimerBlock from "./DisclaimerBlock";
import LanguageToggle from "./LanguageToggle";
import MockBadge from "./MockBadge";

interface ClosingMatrixShellProps {
  moduleLabel: LocalizedText;
  pageTitle: LocalizedText;
  mode: CopyMode;
  onModeChange: (mode: CopyMode) => void;
  disclaimer: LocalizedText;
  children: ReactNode;
}

export default function ClosingMatrixShell({
  moduleLabel,
  pageTitle,
  mode,
  onModeChange,
  disclaimer,
  children,
}: ClosingMatrixShellProps) {
  return (
    <div
      data-testid="client-closing-shell"
      className="relative -mx-3 -my-4 min-h-[calc(100dvh-120px)] overflow-hidden bg-[#070b12] text-slate-100 sm:-mx-6 sm:-my-8"
    >
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.055)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.045)_1px,transparent_1px)] bg-[size:32px_32px]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(circle_at_top_left,rgba(8,145,178,0.14),transparent_34%),radial-gradient(circle_at_top_right,rgba(214,189,127,0.18),transparent_32%)]" />
      <div className="relative border-b border-[#d6bd7f]/25 bg-[#070b12]/90 px-5 py-4 backdrop-blur">
        <div className="mx-auto flex max-w-[1520px] flex-wrap items-center justify-between gap-4">
          <div>
            <p
              data-testid="client-closing-module-badge"
              className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#d6bd7f]"
            >
              {getText(moduleLabel, mode)}
            </p>
            <h1 data-testid="closing-page-title" className="mt-1 text-xl font-semibold text-white">
              {getText(pageTitle, mode)}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <MockBadge />
            <LanguageToggle mode={mode} onChange={onModeChange} />
          </div>
        </div>
      </div>
      <main className="relative mx-auto grid max-w-[1520px] gap-8 px-5 py-8 sm:py-10">{children}</main>
      <div className="relative">
        <DisclaimerBlock disclaimer={disclaimer} mode={mode} />
      </div>
    </div>
  );
}
