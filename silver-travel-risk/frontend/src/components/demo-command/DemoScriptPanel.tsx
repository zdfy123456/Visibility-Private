"use client";

import { Copy } from "lucide-react";
import type { DemoLanguage, DemoScript } from "@/lib/demo-command/demoCommandTypes";
import { demoScriptLabels } from "@/lib/demo-command/demoScripts";

type DemoScriptPanelProps = {
  script: DemoScript;
  language: DemoLanguage;
  onCopyScript: () => void;
};

export function DemoScriptPanel({ script, language, onCopyScript }: DemoScriptPanelProps) {
  const labels = demoScriptLabels[language];
  const items = [
    { label: labels.openingLine, value: script.openingLine[language] },
    { label: labels.valueFraming, value: script.valueFraming[language] },
    { label: labels.riskBoundary, value: script.riskBoundary[language] },
    { label: labels.pilotClose, value: script.pilotClose[language] },
  ];

  return (
    <section
      data-testid="demo-script-panel"
      className="rounded-xl border border-white/10 bg-white/[0.045] p-6 shadow-2xl shadow-black/20 lg:p-8"
    >
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-200/80">
            04 / Demo Script
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">{labels.title}</h2>
          <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-300">{labels.lead}</p>
          <p className="mt-2 max-w-4xl text-xs leading-6 text-slate-500">
            {language === "cn" ? "销售顾问演示提词器：开场、价值定位、风险边界和试点收口保持同屏可读。" : "Advisor cue card: opening, value framing, risk boundary, and pilot close stay visible in one controlled script."}
          </p>
        </div>
        <button
          type="button"
          data-testid="copy-demo-script"
          onClick={onCopyScript}
          className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-[#d6bd7f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 active:translate-y-px"
        >
          <Copy className="h-4 w-4" aria-hidden="true" />
          {labels.copy}
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((item) => (
          <div
            key={item.label}
            className="rounded-lg border border-white/10 bg-slate-950/35 p-5"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#d6bd7f]">
              {item.label}
            </p>
            <p className="mt-3 text-sm leading-7 text-slate-300">{item.value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
