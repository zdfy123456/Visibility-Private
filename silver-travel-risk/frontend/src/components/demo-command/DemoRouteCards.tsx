import type { DemoLanguage, DemoRoute } from "@/lib/demo-command/demoCommandTypes";
import { demoLayerLabels } from "@/lib/demo-command/demoRoutes";
import { DemoRouteCard } from "./DemoRouteCard";

type DemoRouteCardsProps = {
  routes: DemoRoute[];
  language: DemoLanguage;
};

const layerOrder: DemoRoute["layer"][] = [
  "core-product",
  "client-closing",
  "ai-authority",
  "export-layer",
];

export function DemoRouteCards({ routes, language }: DemoRouteCardsProps) {
  return (
    <section
      data-testid="demo-route-cards"
      className="rounded-xl border border-white/10 bg-slate-950/35 p-6 shadow-2xl shadow-black/20 lg:p-8"
    >
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-200/80">
          03 / Route Launcher
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">
          {language === "cn" ? "页面启动卡片" : "Demo Route Cards"}
        </h2>
        <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-300">
          {language === "cn"
            ? "每张卡片对应一个可启动的客户演示资产，明确适合展示对象、演示目标、风险状态和 Launch 入口。"
            : "Each route card is a launchable client-demo asset with audience, demo objective, risk posture, and launch path clearly separated."}
        </p>
      </div>

      <div className="grid gap-8">
        {layerOrder.map((layer) => {
          const layerRoutes = routes.filter((route) => route.layer === layer);

          return (
            <div key={layer}>
              <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.24em] text-[#d6bd7f]">
                {demoLayerLabels[layer][language]}
              </h3>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {layerRoutes.map((route) => (
                  <DemoRouteCard key={route.id} route={route} language={language} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
