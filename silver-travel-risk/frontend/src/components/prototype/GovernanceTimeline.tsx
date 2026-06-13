import type { EmergencyStep } from "@/data/silvershield-prototype";

export default function GovernanceTimeline({ steps }: { steps: EmergencyStep[] }) {
  return (
    <section className="rounded border border-white/10 bg-[#0b111c] p-4">
      <div>
        <p className="text-xs font-semibold tracking-[0.2em] text-[#d6bd7f]">应急联动</p>
        <h3 className="mt-2 text-xl font-semibold text-white">升级阈值与责任矩阵</h3>
      </div>
      <div className="mt-6 grid gap-4">
        {steps.map((step, index) => (
          <article key={step.tier} className="grid gap-4 rounded border border-white/10 bg-white/[0.04] p-4 xl:grid-cols-[180px_1fr_1fr_1fr]">
            <div>
              <p className="text-[11px] font-semibold text-[#d6bd7f]">层级 {index}</p>
              <h4 className="mt-2 text-lg font-semibold text-white">{step.tier}</h4>
              <p className="mt-2 rounded border border-white/10 bg-black/20 px-2 py-1 font-mono text-xs text-slate-300">
                {step.responseWindow}
              </p>
            </div>
            <Field label="响应阈值" value={step.threshold} />
            <div className="grid gap-3">
              <Field label="现场责任人" value={step.fieldOwner} />
              <Field label="医疗协作方" value={step.medicalPartner} />
              <Field label="保险联络" value={step.insuranceContact} />
            </div>
            <div className="grid gap-3">
              <Field label="政府或领事升级" value={step.governmentEscalation} />
              <Field label="证据留存" value={step.evidenceCapture} />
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
      <dd className="mt-1 text-sm leading-6 text-slate-200">{value}</dd>
    </div>
  );
}
