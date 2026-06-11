import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { DemoLanguage, DemoRoute } from "@/lib/demo-command/demoCommandTypes";
import { demoLayerLabels } from "@/lib/demo-command/demoRoutes";

type DemoRouteCardProps = {
  route: DemoRoute;
  language: DemoLanguage;
};

export function DemoRouteCard({ route, language }: DemoRouteCardProps) {
  return (
    <article
      data-testid={`demo-route-${route.id}`}
      className="flex min-h-[290px] flex-col rounded-lg border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.055),rgba(15,23,42,0.36))] p-5 shadow-xl shadow-black/15 transition hover:border-[#d6bd7f]/35 hover:bg-white/[0.06]"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#d6bd7f]">
        {demoLayerLabels[route.layer][language]}
      </p>
      <h3 className="mt-3 text-lg font-semibold leading-tight text-white">{route.title[language]}</h3>
      <p className="mt-4 text-sm leading-6 text-slate-300">{route.demoGoal[language]}</p>
      <div className="mt-4 grid gap-2">
        <Info label={language === "cn" ? "适合展示给" : "Audience"} value={route.audience[language]} />
        <Info label={language === "cn" ? "风险状态" : "Risk status"} value={route.riskStatus[language]} />
      </div>
      <Link
        href={route.href}
        data-testid={`launch-${route.id}`}
        className="mt-auto inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-[#d6bd7f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 active:translate-y-px"
      >
        Launch
        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </article>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-slate-950/35 px-3 py-2">
      <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
        {label}
      </span>
      <span className="mt-1 block text-xs leading-5 text-slate-300">{value}</span>
    </div>
  );
}
