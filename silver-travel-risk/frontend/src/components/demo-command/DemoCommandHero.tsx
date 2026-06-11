import { BriefcaseBusiness, Route, ShieldCheck, Users } from "lucide-react";
import type { DemoLanguage } from "@/lib/demo-command/demoCommandTypes";
import { DemoLanguageToggle } from "./DemoLanguageToggle";

type DemoCommandHeroProps = {
  language: DemoLanguage;
  onLanguageChange: (language: DemoLanguage) => void;
};

const heroContent = {
  cn: {
    eyebrow: "Client Closing Journey Controller",
    title: "客户演示总控台",
    subtitle:
      "把 Silver Travel Risk 的产品能力、客户成交材料、AI 权威传播和销售资产导出，串成一条可演示、可立项、可试点、可成交的客户决策路径。",
    frame: "这不是普通导航页，而是客户成交演示路径控制台。",
    tags: [
      "Product proof",
      "Client closing",
      "Authority building",
      "Export-ready assets",
      "Pilot enablement",
      "Boardroom demo",
    ],
    metrics: [
      { label: "4 Commercial Layers", icon: BriefcaseBusiness },
      { label: "20+ Demo Routes", icon: Route },
      { label: "5 Client Personas", icon: Users },
      { label: "0 Real Client Data Stored", icon: ShieldCheck },
      { label: "Mock / Placeholder Boundary", icon: ShieldCheck },
    ],
  },
  en: {
    eyebrow: "Client Closing Journey Controller",
    title: "Demo Command Center",
    subtitle:
      "Orchestrate product proof, client-facing assets, AI authority content, and export-ready sales materials into one boardroom-ready client decision journey.",
    frame: "This is not a sitemap. It is a client closing journey controller.",
    tags: [
      "Product proof",
      "Client closing",
      "Authority building",
      "Export-ready assets",
      "Pilot enablement",
      "Boardroom demo",
    ],
    metrics: [
      { label: "4 Commercial Layers", icon: BriefcaseBusiness },
      { label: "20+ Demo Routes", icon: Route },
      { label: "5 Client Personas", icon: Users },
      { label: "0 Real Client Data Stored", icon: ShieldCheck },
      { label: "Mock / Placeholder Boundary", icon: ShieldCheck },
    ],
  },
} as const;

export function DemoCommandHero({ language, onLanguageChange }: DemoCommandHeroProps) {
  const content = heroContent[language];

  return (
    <section
      data-testid="demo-command-hero"
      className="relative overflow-hidden rounded-xl border border-white/10 bg-[#08101c] p-6 shadow-2xl shadow-black/30 lg:p-10"
    >
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(214,189,127,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.06)_1px,transparent_1px)] bg-[size:34px_34px]" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-[radial-gradient(circle_at_top_right,rgba(214,189,127,0.22),transparent_46%)]" />

      <div className="relative grid gap-8 xl:grid-cols-[minmax(0,1.2fr)_430px]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#d6bd7f]">
            {content.eyebrow}
          </p>
          <h1 className="mt-5 max-w-5xl text-5xl font-semibold leading-tight tracking-tight text-white xl:text-6xl">
            {content.title}
          </h1>
          <p className="mt-5 max-w-4xl text-sm leading-7 text-slate-300 xl:text-base">
            {content.subtitle}
          </p>
          <div className="mt-6 rounded-2xl border border-[#d6bd7f]/20 bg-[#d6bd7f]/10 px-4 py-3 text-sm font-semibold text-amber-50">
            {content.frame}
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            {content.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-300"
              >
                {tag}
              </span>
            ))}
          </div>
          <div className="mt-8">
            <DemoLanguageToggle language={language} onLanguageChange={onLanguageChange} />
          </div>
        </div>

        <div
          data-testid="demo-command-metrics"
          className="rounded-xl border border-[#d6bd7f]/25 bg-[linear-gradient(145deg,#fbf6eb,#efe4d2)] p-5 text-slate-950 shadow-2xl shadow-black/25"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-slate-500">
            Boardroom Demo Navigator
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">SILVERSHIELD™</h2>
          <div className="mt-5 grid gap-3">
            {content.metrics.map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between rounded-lg border border-slate-950/10 bg-white/70 px-4 py-3"
              >
                <span className="text-sm font-semibold">{item.label}</span>
                <item.icon className="h-5 w-5 text-[#9a7a2e]" aria-hidden="true" />
              </div>
            ))}
          </div>
          <div className="mt-5 rounded-lg bg-slate-950 px-4 py-4 text-sm leading-6 text-slate-200">
            {language === "cn"
              ? "演示路径只使用前端状态和页面跳转，不保存客户敏感信息。"
              : "The demo journey only uses front-end state and route links. No client-sensitive information is stored."}
          </div>
        </div>
      </div>
    </section>
  );
}
