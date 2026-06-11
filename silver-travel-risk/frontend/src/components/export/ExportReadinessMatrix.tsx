import { exportReadinessMatrix } from "@/lib/export/exportReadinessMatrix";
import type { ExportLanguage } from "@/lib/export/exportTypes";

type ExportReadinessMatrixProps = {
  language: ExportLanguage;
};

export function ExportReadinessMatrix({ language }: ExportReadinessMatrixProps) {
  const labels = {
    cn: {
      eyebrow: "04 / Export Governance",
      title: "导出准备度矩阵",
      lead: "跟踪各类销售资产和权威传播资产的准备状态，识别哪些是演示占位，哪些需要接入渲染、真实数据或合规复核。",
      asset: "资产",
      source: "来源页面",
      audience: "目标受众",
      format: "格式",
      data: "数据状态",
      compliance: "合规状态",
      export: "导出状态",
      next: "下一步",
    },
    en: {
      eyebrow: "04 / Export Governance",
      title: "Export Readiness Matrix",
      lead: "Track which sales and authority assets are ready, which are mock-only, and which require renderer, data, or compliance upgrades.",
      asset: "Asset",
      source: "Source Page",
      audience: "Audience",
      format: "Format",
      data: "Data Status",
      compliance: "Compliance Status",
      export: "Export Status",
      next: "Next Step",
    },
  } as const;

  const l = labels[language];

  return (
    <div
      data-testid="export-readiness-matrix"
      className="rounded-xl border border-white/10 bg-white/[0.045] p-6 shadow-2xl shadow-black/20 lg:p-8"
    >
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-200/80">
          {l.eyebrow}
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">{l.title}</h2>
        <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-300">{l.lead}</p>
      </div>

      <div className="overflow-hidden rounded-lg border border-white/10 bg-slate-950/20">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1120px] border-collapse text-left">
            <thead className="bg-slate-950/70">
              <tr>
                {[l.asset, l.source, l.audience, l.format, l.data, l.compliance, l.export, l.next].map(
                  (header) => (
                    <th
                      key={header}
                      className="border-b border-white/10 px-4 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400"
                    >
                      {header}
                    </th>
                  )
                )}
              </tr>
            </thead>

            <tbody>
              {exportReadinessMatrix.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-white/5 bg-white/[0.025] last:border-0 hover:bg-white/[0.05]"
                >
                  <td className="px-4 py-4 text-sm font-semibold text-white">
                    {row.asset[language]}
                  </td>
                  <td className="px-4 py-4 text-sm text-amber-100">{row.sourcePage}</td>
                  <td className="px-4 py-4 text-sm text-slate-300">
                    {row.audience[language]}
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-300">{row.format}</td>
                  <td className="px-4 py-4 text-sm text-slate-300">
                    {row.dataStatus[language]}
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-300">
                    {row.complianceStatus[language]}
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-300">
                    {row.exportStatus[language]}
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-300">
                    {row.nextStep[language]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
