import { BarChart3, ClipboardCheck, FileText, ShieldCheck } from "lucide-react";
import type { ExportLanguage } from "@/lib/export/exportTypes";
import { ExportLanguageToggle } from "./ExportLanguageToggle";
import { ExportStatusBadge } from "./ExportStatusBadge";

type ExportHeroProps = {
  language: ExportLanguage;
  onLanguageChange: (language: ExportLanguage) => void;
};

export function ExportHero({ language, onLanguageChange }: ExportHeroProps) {
  const content = {
    cn: {
      eyebrow: "Sales Asset Export Center",
      title: "客户专属销售资产生成与导出治理中心",
      subtitle:
        "把 Silver Travel Risk 的演示页、试点材料、白皮书预览和权威传播内容整理成可预览、可复制、可治理的销售资产层。本阶段仅提供 mock export，不生成真实 PDF / PPT。",
      governance: "Mock pipeline / Human review required",
      statOne: "13 类资产",
      statTwo: "0 个真实导出",
      statThree: "客户数据不保存",
      cta: "当前阶段：前端预览与导出占位",
    },
    en: {
      eyebrow: "Sales Asset Export Center",
      title: "Client-Specific Sales Asset Generation and Export Governance",
      subtitle:
        "Organize Silver Travel Risk demo pages, pilot material, whitepaper previews, and authority content into a previewable, copyable, governed sales asset layer. This phase is mock export only, without real PDF / PPT generation.",
      governance: "Mock pipeline / Human review required",
      statOne: "13 asset types",
      statTwo: "0 real exports",
      statThree: "No client data saved",
      cta: "Current phase: frontend preview and export placeholder",
    },
  } as const;

  const c = content[language];

  return (
    <section
      data-testid="export-hero"
      className="relative overflow-hidden rounded-xl border border-white/10 bg-[#08101c] p-6 shadow-2xl shadow-black/30 lg:p-10"
    >
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(214,189,127,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.06)_1px,transparent_1px)] bg-[size:34px_34px]" />
      <div className="pointer-events-none absolute right-0 top-0 h-80 w-1/2 bg-[radial-gradient(circle_at_top_right,rgba(214,189,127,0.22),transparent_46%)]" />

      <div className="relative grid gap-8 xl:grid-cols-[minmax(0,1.25fr)_460px]">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <ExportStatusBadge tone="gold">{c.eyebrow}</ExportStatusBadge>
            <ExportStatusBadge tone="blue">{c.governance}</ExportStatusBadge>
          </div>
          <h1 className="mt-6 max-w-5xl text-4xl font-semibold leading-tight tracking-tight text-white xl:text-5xl 2xl:text-6xl">
            {c.title}
          </h1>
          <p className="mt-5 max-w-4xl text-sm leading-7 text-slate-300 xl:text-base">
            {c.subtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <ExportLanguageToggle language={language} onLanguageChange={onLanguageChange} />
            <div className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-slate-300">
              {c.cta}
            </div>
          </div>
        </div>

        <div
          data-testid="export-dossier-panel"
          className="rounded-xl border border-[#d6bd7f]/25 bg-[linear-gradient(145deg,#fbf6eb,#efe4d2)] p-5 text-slate-950 shadow-2xl shadow-black/25"
        >
          <div className="flex items-center justify-between border-b border-slate-950/10 pb-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-slate-500">
                Export Dossier
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight">Silver Travel Risk</h2>
            </div>
            <FileText className="h-9 w-9 text-[#9a7a2e]" aria-hidden="true" />
          </div>

          <div className="mt-5 grid gap-3">
            {[
              { icon: ClipboardCheck, label: c.statOne },
              { icon: BarChart3, label: c.statTwo },
              { icon: ShieldCheck, label: c.statThree },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between rounded-lg border border-slate-950/10 bg-white/70 px-4 py-3"
              >
                <span className="text-sm font-semibold">{item.label}</span>
                <item.icon className="h-5 w-5 text-slate-500" aria-hidden="true" />
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-lg border border-slate-950/10 bg-slate-950 px-4 py-4 text-sm leading-6 text-slate-200">
            <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#d6bd7f]">
              Compliance Boundary
            </p>
            {language === "cn"
              ? "所有外发内容仍需人工审核、来源复核和客户专属免责声明。"
              : "All outbound content still requires human review, source validation, and client-specific disclaimers."}
          </div>
        </div>
      </div>
    </section>
  );
}
