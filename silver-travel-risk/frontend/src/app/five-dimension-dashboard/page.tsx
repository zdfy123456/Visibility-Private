import PrototypeShell from "@/components/prototype/PrototypeShell";
import { RiskBadge } from "@/components/prototype/RiskBadge";
import ComplianceStatusBadge from "@/components/common/ComplianceStatusBadge";
import DataStatusBadge from "@/components/common/DataStatusBadge";
import { dimensionRisks } from "@/data/silvershield-prototype";

export default function FiveDimensionDashboardPage() {
  return (
    <PrototypeShell
      eyebrow="五维风险模型"
      title="按治理维度呈现风险集中度"
      subtitle="五维风险判断框架将体力、医疗、尊严、责任和体验风险转化为可复用的决策控制语言。"
      conclusion="保险责任与医疗治理是当前最主要的残余风险来源；线路放行应以关闭关键控制缺口为前提。"
      disclosure={
        <section className="max-w-5xl rounded border border-[#d6bd7f]/25 bg-[#d6bd7f]/10 p-3">
          <div className="flex flex-wrap gap-2">
            <DataStatusBadge status="mock" />
            <DataStatusBadge status="internal_reference" />
            <ComplianceStatusBadge status="pending_compliance_review" />
            <ComplianceStatusBadge status="not_for_formal_assessment" />
          </div>
          <p className="mt-2 text-xs leading-6 text-slate-300">
            维度分数仅为演示和内部复核控制信号，不是正式线路审批、监管判断、法律意见、保险结论或客户交付物。
          </p>
        </section>
      }
    >
      <section className="mb-5 rounded-lg border border-white/10 bg-white/[0.04] p-5">
        <div className="grid gap-4 lg:grid-cols-[300px_1fr_1fr]">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#d6bd7f]">方法论</p>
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
              <Field label="风险驱动" value={item.driver} />
              <Field label="业务含义" value={item.controlGap} />
              <Field label="建议动作" value={item.recommendedAction} />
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
      <p className="text-[10px] font-semibold tracking-[0.18em] text-[#d6bd7f]">{label}</p>
      <p className="mt-1 text-slate-300">{value}</p>
    </div>
  );
}
