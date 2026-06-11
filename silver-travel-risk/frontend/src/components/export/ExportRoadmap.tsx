import { exportRoadmapStages } from "@/lib/export/exportRoadmap";
import type { ExportLanguage } from "@/lib/export/exportTypes";

type ExportRoadmapProps = {
  language: ExportLanguage;
};

export function ExportRoadmap({ language }: ExportRoadmapProps) {
  const labels = {
    cn: {
      eyebrow: "05 / Integration Roadmap",
      title: "导出能力接入路线图",
      lead: "从当前 Mock export center 逐步升级到真实 PDF、PPT、AI 生成和客户工作区能力。",
    },
    en: {
      eyebrow: "05 / Integration Roadmap",
      title: "Export Integration Roadmap",
      lead: "A staged path from the current mock export center to real PDF, PPT, AI generation, and client workspace capabilities.",
    },
  } as const;

  const l = labels[language];

  return (
    <div
      data-testid="export-roadmap"
      className="rounded-xl border border-white/10 bg-white/[0.045] p-6 shadow-2xl shadow-black/20 lg:p-8"
    >
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-200/80">
          {l.eyebrow}
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">{l.title}</h2>
        <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-300">{l.lead}</p>
      </div>

      <div className="grid gap-4">
        {exportRoadmapStages.map((stage, index) => (
          <article
            key={stage.id}
            className="grid gap-5 rounded-lg border border-white/10 bg-slate-950/35 p-5 lg:grid-cols-[220px_1fr]"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-200">
                {stage.phase[language]}
              </p>
              <div className="mt-4 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-sm font-bold text-slate-950">
                  {index + 1}
                </span>
                <span className="rounded-full border border-white/10 px-3 py-1 text-xs font-semibold text-slate-400">
                  {stage.status[language]}
                </span>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-semibold text-white">{stage.title[language]}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-300">
                {stage.description[language]}
              </p>

              <div className="mt-5 grid gap-2 md:grid-cols-2">
                {stage.items.map((item) => (
                  <div
                    key={item[language]}
                    className="rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-slate-300"
                  >
                    {item[language]}
                  </div>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
