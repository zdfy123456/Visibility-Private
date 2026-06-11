import type { ExportLanguage } from "@/lib/export/exportTypes";

type ExportDisclaimerBandProps = {
  language: ExportLanguage;
};

export function ExportDisclaimerBand({ language }: ExportDisclaimerBandProps) {
  const content = {
    cn: {
      title: "数据与合规边界",
      body: [
        "当前仅为演示 / 占位导出。",
        "仅供内部参考。",
        "不构成法律意见。",
        "不构成保险核保、理赔或精算结论。",
        "不构成投资建议。",
        "不构成正式监管或政府标准。",
        "客户提供数据必须先脱敏。",
        "本页面不会保存客户敏感信息。",
      ],
    },
    en: {
      title: "Data and Compliance Boundary",
      body: [
        "Demo / placeholder export only.",
        "Internal reference only.",
        "Not legal advice.",
        "Not insurance underwriting, claims, or actuarial conclusion.",
        "Not investment advice.",
        "Not an official regulatory or government standard.",
        "Client-provided data must be anonymized before use.",
        "This page does not store sensitive client information.",
      ],
    },
  } as const;

  const c = content[language];

  return (
    <div
      data-testid="export-disclaimer"
      className="rounded-xl border border-amber-200/25 bg-amber-200/10 p-6 shadow-2xl shadow-black/20 lg:p-8"
    >
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-100">
            Compliance
          </p>
          <h2 className="mt-3 text-2xl font-semibold text-white">{c.title}</h2>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {c.body.map((item) => (
            <div
              key={item}
              className="rounded-lg border border-amber-100/15 bg-slate-950/30 px-4 py-3 text-sm leading-6 text-amber-50"
            >
              {item}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
