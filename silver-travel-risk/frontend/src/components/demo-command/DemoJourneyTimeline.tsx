import type { DemoJourneyStage, DemoLanguage } from "@/lib/demo-command/demoCommandTypes";

type DemoJourneyTimelineProps = {
  stages: DemoJourneyStage[];
  emphasizedStageIds: string[];
  language: DemoLanguage;
};

export function DemoJourneyTimeline({
  stages,
  emphasizedStageIds,
  language,
}: DemoJourneyTimelineProps) {
  return (
    <section
      data-testid="demo-journey-timeline"
      className="rounded-xl border border-white/10 bg-white/[0.045] p-6 shadow-2xl shadow-black/20 lg:p-8"
    >
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-200/80">
          02 / Closing Journey
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">
          {language === "cn" ? "成交演示路径" : "Demo Journey Timeline"}
        </h2>
        <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-300">
          {language === "cn"
            ? "五阶段路径用于把产品证明、内部立项、权威建立和试点成交串成客户决策路线图。"
            : "A five-stage roadmap that turns product proof, internal approval, authority building, and pilot close into one client decision sequence."}
        </p>
      </div>

      <div className="grid gap-4">
        {stages.map((stage) => {
          const emphasized = emphasizedStageIds.includes(stage.id);

          return (
            <article
              key={stage.id}
              data-testid={`journey-stage-${stage.id}`}
              data-emphasized={emphasized ? "true" : "false"}
              className={[
                "grid gap-5 rounded-lg border p-5 lg:grid-cols-[180px_1fr]",
                emphasized
                  ? "border-[#d6bd7f]/35 bg-[#d6bd7f]/10"
                  : "border-white/10 bg-slate-950/35",
              ].join(" ")}
            >
              <div>
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-sm font-bold text-slate-950">
                  {stage.stageNumber}
                </span>
                <p className="mt-4 text-xs font-semibold uppercase tracking-[0.22em] text-amber-200">
                  {stage.recommendedDuration[language]}
                </p>
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="text-xl font-semibold text-white">{stage.title[language]}</h3>
                  {emphasized ? (
                    <span className="rounded-full border border-[#d6bd7f]/35 bg-[#d6bd7f]/15 px-3 py-1 text-xs font-semibold text-amber-100">
                      {language === "cn" ? "当前客户推荐" : "Recommended for current client"}
                    </span>
                  ) : null}
                </div>
                <p className="mt-3 text-sm leading-7 text-slate-300">{stage.objective[language]}</p>
                <div className="mt-5 grid gap-3 lg:grid-cols-2">
                  <Info label={language === "cn" ? "推荐页面" : "Routes"} value={stage.routes.join(" / ")} />
                  <Info
                    label={language === "cn" ? "客户心理变化" : "Mindset shift"}
                    value={stage.clientMindsetShift[language]}
                  />
                  <Info label="CTA" value={stage.primaryCta[language]} />
                  <Info
                    label={language === "cn" ? "风险边界" : "Risk boundary"}
                    value={stage.riskBoundary[language]}
                  />
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-slate-950/35 px-4 py-3">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</p>
      <p className="mt-2 text-sm leading-6 text-slate-300">{value}</p>
    </div>
  );
}
