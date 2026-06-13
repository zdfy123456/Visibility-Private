import { Info } from "lucide-react";
import type { InsuranceExposure } from "@/data/silvershield-prototype";
import { RiskBadge } from "./RiskBadge";

export default function InsuranceMatrix({ exposures }: { exposures: InsuranceExposure[] }) {
  return (
    <section className="rounded-lg border border-white/10 bg-[#0b111c]/90 p-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-[#d6bd7f]">保险协同</p>
          <h3 className="mt-2 text-xl font-semibold text-white">保障缺口与留责矩阵</h3>
        </div>
        <p className="max-w-2xl text-sm leading-6 text-slate-400">
          聚焦保障触发、免责争议、理赔证据和机构残余责任，便于保险合作方快速判断协同重点。
        </p>
      </div>
      <div className="mt-5 grid gap-3 lg:grid-cols-2 xl:grid-cols-3">
        {exposures.map((exposure) => (
          <article
            key={exposure.title}
            tabIndex={0}
            className="group relative min-h-80 rounded-lg border border-white/10 bg-white/[0.04] p-4 transition hover:border-[#d6bd7f]/35 hover:bg-white/[0.07] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 active:translate-y-px"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-base font-semibold text-white">{exposure.title}</h4>
                  <Info className="h-4 w-4 text-[#d6bd7f]" aria-hidden="true" />
                </div>
                <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-white">{exposure.score}</p>
              </div>
              <RiskBadge level={exposure.level} />
            </div>
            <dl className="mt-5 grid gap-3 text-xs leading-5 text-slate-300">
              <Field label="触发场景" value={exposure.claimTrigger} />
              <Field label="免责风险" value={exposure.exclusionRisk} />
              <Field label="证据要求" value={exposure.evidenceRequired} />
            </dl>
            <div className="mt-4 rounded border border-[#d6bd7f]/20 bg-[#d6bd7f]/10 px-3 py-3 text-xs leading-5 text-amber-50">
              <Field label="控制建议" value={exposure.recommendedControl} />
            </div>
            <div className="pointer-events-none absolute left-3 right-3 top-[calc(100%-0.5rem)] z-20 hidden rounded-lg border border-slate-600 bg-[#05070b] p-4 text-xs leading-5 text-slate-200 shadow-2xl shadow-black/40 group-hover:block group-focus:block">
              <Field label="案例说明" value={exposure.example} />
              <div className="mt-3 grid gap-3">
                <Field label="残余责任" value={exposure.residualLiability} />
                <Field label="建议动作" value={exposure.recommendedControl} />
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[10px] font-semibold tracking-[0.18em] text-[#d6bd7f]">{label}</dt>
      <dd className="mt-1 text-slate-200">{value}</dd>
    </div>
  );
}
