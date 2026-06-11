import type { EmergencyStep } from "@/data/silvershield-prototype";

export default function GovernanceTimeline({ steps }: { steps: EmergencyStep[] }) {
  return (
    <section className="rounded border border-white/10 bg-[#0b111c] p-4">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#d6bd7f]">Emergency Response Architecture</p>
        <h3 className="mt-2 text-xl font-semibold text-white">Escalation ladder and owner matrix</h3>
      </div>
      <div className="mt-6 grid gap-4">
        {steps.map((step, index) => (
          <article key={step.tier} className="grid gap-4 rounded border border-white/10 bg-white/[0.04] p-4 xl:grid-cols-[180px_1fr_1fr_1fr]">
            <div>
              <p className="font-mono text-[11px] text-[#d6bd7f]">TIER {index}</p>
              <h4 className="mt-2 text-lg font-semibold text-white">{step.tier}</h4>
              <p className="mt-2 rounded border border-white/10 bg-black/20 px-2 py-1 font-mono text-xs text-slate-300">
                {step.responseWindow}
              </p>
            </div>
            <Field label="Response Threshold" value={step.threshold} />
            <div className="grid gap-3">
              <Field label="Field Owner" value={step.fieldOwner} />
              <Field label="Medical Partner" value={step.medicalPartner} />
              <Field label="Insurance Contact" value={step.insuranceContact} />
            </div>
            <div className="grid gap-3">
              <Field label="Government / Embassy Escalation" value={step.governmentEscalation} />
              <Field label="Evidence Capture" value={step.evidenceCapture} />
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
      <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#d6bd7f]">{label}</dt>
      <dd className="mt-1 text-sm leading-6 text-slate-200">{value}</dd>
    </div>
  );
}
