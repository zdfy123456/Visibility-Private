import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { DemoConversionAction, DemoLanguage } from "@/lib/demo-command/demoCommandTypes";

type DemoConversionPanelProps = {
  actions: DemoConversionAction[];
  language: DemoLanguage;
};

export function DemoConversionPanel({ actions, language }: DemoConversionPanelProps) {
  return (
    <section
      data-testid="demo-conversion-panel"
      className="rounded-[32px] border border-[#d6bd7f]/25 bg-[#d6bd7f]/10 p-6 shadow-2xl shadow-black/20 lg:p-8"
    >
      <div className="mb-7">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-200/80">
          05 / Conversion
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">
          {language === "cn" ? "推荐下一步" : "Recommended Commercial Next Step"}
        </h2>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {actions.map((action) => (
          <article
            key={action.id}
            className="flex min-h-[310px] flex-col rounded-[24px] border border-amber-100/15 bg-slate-950/35 p-5"
          >
            <h3 className="text-lg font-semibold text-white">{action.title[language]}</h3>
            <Info label={language === "cn" ? "客户阶段" : "Client stage"} value={action.clientStage[language]} />
            <Info
              label={language === "cn" ? "客户准备" : "Client preparation"}
              value={action.clientPreparation[language]}
            />
            <Info label={language === "cn" ? "我们交付" : "We deliver"} value={action.delivery[language]} />
            <Info label={language === "cn" ? "风险边界" : "Risk boundary"} value={action.riskBoundary[language]} />
            <Link
              href={action.href}
              className="mt-auto inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-[#d6bd7f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 active:translate-y-px"
            >
              Launch
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="mt-4">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-200/80">
        {label}
      </p>
      <p className="mt-1 text-xs leading-5 text-slate-300">{value}</p>
    </div>
  );
}
