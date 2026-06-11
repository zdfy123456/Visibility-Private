import PrototypeShell from "@/components/prototype/PrototypeShell";
import { RiskBadge } from "@/components/prototype/RiskBadge";
import ComplianceStatusBadge from "@/components/common/ComplianceStatusBadge";
import DataStatusBadge from "@/components/common/DataStatusBadge";
import { dimensionRisks } from "@/data/silvershield-prototype";

export default function FiveDimensionDashboardPage() {
  return (
    <PrototypeShell
      eyebrow="Five-Dimension Risk Dashboard"
      title="Risk concentration by governance dimension"
      subtitle="Five-Dimensional Risk Judgement Framework turns medical governance, mobility exposure, transportation complexity, insurance exposure, destination readiness and emergency response into reusable decision controls."
      conclusion="Insurance Exposure and Medical Governance are the dominant residual-risk dimensions; route release should be conditional on closing their control gaps."
      disclosure={
        <section className="max-w-5xl rounded border border-[#d6bd7f]/25 bg-[#d6bd7f]/10 p-3">
          <div className="flex flex-wrap gap-2">
            <DataStatusBadge status="mock" />
            <DataStatusBadge status="internal_reference" />
            <ComplianceStatusBadge status="pending_compliance_review" />
            <ComplianceStatusBadge status="not_for_formal_assessment" />
          </div>
          <p className="mt-2 text-xs leading-6 text-slate-300">
            Dimension scores are illustrative control signals for demo and internal review. They are not a formal route
            approval decision, regulatory judgment, legal opinion, insurance conclusion or customer delivery artifact.
          </p>
        </section>
      }
    >
      <section className="mb-5 rounded-lg border border-white/10 bg-white/[0.04] p-5">
        <div className="grid gap-4 lg:grid-cols-[300px_1fr_1fr]">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#d6bd7f]">Methodology</p>
            <h3 className="mt-2 text-2xl font-semibold tracking-tight text-white">可复用的风险判断框架</h3>
          </div>
          <p className="text-sm leading-7 text-slate-300">
            每个维度同时呈现分数、风险等级、商业含义和控制建议，避免把裁判过程简化成单一数字。
          </p>
          <p className="text-sm leading-7 text-slate-300">
            该框架服务于客户试点、人工复核和整改路径设计，不替代规则引擎、医疗判断或保险合规结论。
          </p>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        {dimensionRisks.map((item) => (
          <article key={item.dimension} className="rounded-lg border border-white/10 bg-[#0b111c]/90 p-5 shadow-xl shadow-black/15">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-lg font-semibold text-white">{item.dimension}</h3>
              <RiskBadge level={item.severity} />
            </div>
            <p className="mt-5 font-mono text-5xl font-semibold tabular-nums text-white">{item.score}</p>
            <div className="mt-5 grid gap-4 text-sm leading-6 text-slate-300">
              <Field label="Risk Driver" value={item.driver} />
              <Field label="Business Meaning" value={item.controlGap} />
              <Field label="Recommended Action" value={item.recommendedAction} />
            </div>
          </article>
        ))}
      </section>
    </PrototypeShell>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#d6bd7f]">{label}</p>
      <p className="mt-1 text-slate-300">{value}</p>
    </div>
  );
}
