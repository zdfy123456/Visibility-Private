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
      className="-mx-3 -my-4 min-h-[calc(100dvh-120px)] bg-[#f5efe2] text-[#07111f] sm:-mx-6 sm:-my-8"
    >
      <div className="border-b border-[#d8c59b] bg-[#fbf7ee] px-5 py-4">
        <div className="mx-auto flex max-w-[1520px] flex-wrap items-center justify-between gap-4">
          <div>
            <p
              data-testid="client-closing-module-badge"
              className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7a5a1f]"
            >
              {getText(moduleLabel, mode)}
            </p>
            <h1 data-testid="closing-page-title" className="mt-1 text-xl font-semibold text-[#07111f]">
              {getText(pageTitle, mode)}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <MockBadge />
            <LanguageToggle mode={mode} onChange={onModeChange} />
          </div>
        </div>
      </div>
      <main className="mx-auto grid max-w-[1520px] gap-8 px-5 py-8 sm:py-10">{children}</main>
      <DisclaimerBlock disclaimer={disclaimer} mode={mode} />
    </div>
  );
}
