import type { DemoLanguage, DemoReadinessItem } from "@/lib/demo-command/demoCommandTypes";

type DemoReadinessPanelProps = {
  items: DemoReadinessItem[];
  language: DemoLanguage;
};

const toneClassName: Record<DemoReadinessItem["tone"], string> = {
  ready: "border-emerald-200/20 bg-emerald-200/10 text-emerald-100",
  sealed: "border-[#d6bd7f]/30 bg-[#d6bd7f]/12 text-amber-100",
  "not-connected": "border-slate-200/15 bg-white/[0.04] text-slate-300",
  "not-used": "border-cyan-200/20 bg-cyan-200/10 text-cyan-100",
};

export function DemoReadinessPanel({ items, language }: DemoReadinessPanelProps) {
  return (
    <section
      data-testid="demo-readiness-panel"
      className="rounded-[32px] border border-white/10 bg-white/[0.045] p-6 shadow-2xl shadow-black/20 lg:p-8"
    >
      <div className="mb-7">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-200/80">
          06 / Readiness
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">
          {language === "cn" ? "演示准备状态" : "Demo Readiness Panel"}
        </h2>
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {items.map((item) => (
          <div
            key={item.id}
            className={[
              "rounded-2xl border px-4 py-4",
              toneClassName[item.tone],
            ].join(" ")}
          >
            <p className="text-sm font-semibold">{item.label[language]}</p>
            <p className="mt-2 text-xs leading-5 opacity-85">{item.status[language]}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
