import { buildBenchmarking } from "@/lib/benchmark";
import { buildInsuranceLiability } from "@/lib/insurance";
import { generatePdfReport } from "@/lib/pdf-generator";
import { generatePptDeck } from "@/lib/ppt-generator";
import { generateReportData, reportTemplate } from "@/lib/report-generator";
import { buildSRIProfile } from "@/lib/sri";
import ReportPptExportButton from "./ReportPptExportButton";

const dimensionScores = {
  physical: 72,
  medical: 61,
  dignity: 34,
  liability: 58,
  experience: 43,
};

const sri = buildSRIProfile({
  riskLevel: "高风险",
  overallScore: 66,
  dimensionScores,
  totalDays: 5,
  dailyTitles: ["产品准入", "高峰转场", "医疗保障", "责任复核", "体验闭环"],
  coverageGapCount: 4,
  reportCount: 12,
});

const benchmarking = buildBenchmarking({ sortBy: "average_readiness" });

const insuranceLiability = buildInsuranceLiability({
  riskLevel: sri.risk_level,
  dimensionScores,
  healthTags: ["chronic-condition"],
  maxAltitude: 2600,
  nearestHospitalKm: 18,
  insuranceIncluded: false,
});

const reportData = generateReportData(reportTemplate, {
  sri,
  benchmarking,
  insuranceLiability,
});

const pdfMetadata = generatePdfReport(reportTemplate, reportData);
const pptMetadata = generatePptDeck(reportTemplate, reportData);

export default function ReportFrameworkPage() {
  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="grid gap-0 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="space-y-5 p-5 sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
              Executive Advisory Report Blueprint
            </p>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                SILVERSHIELD 30 页咨询报告目录与导出框架
              </h1>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">
                当前目录用于验证报告系统的信息架构：以 Executive Advisory 为入口，将 SRI
                Intelligence、Risk Governance、Insurance Exposure 和 Benchmark Intelligence
                收敛到同一套 30 页交付蓝图。页面只做结构化预览，不替代后端 PDF 渲染链路。
              </p>
            </div>
            <div className="grid gap-3 text-sm sm:grid-cols-4">
              <Metric label="页数" value={String(reportData.pageCount)} />
              <Metric label="结构" value="30 页目录" />
              <Metric label="PDF" value={translateReportValue(pdfMetadata.status)} />
              <Metric label="PPT" value={translateReportValue(pptMetadata.status)} />
            </div>
          </div>
          <div className="border-t bg-slate-950 p-5 text-slate-100 sm:p-6 lg:border-l lg:border-t-0">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
              Advisory focus
            </p>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-300">
              <li>Executive Advisory：管理层决策、发布门槛和责任接受。</li>
              <li>Risk Governance：风险所有权、证据链和复测审批。</li>
              <li>Insurance Exposure：承保错配、免责条款和留责暴露。</li>
              <li>Benchmark Intelligence：市场成熟度、区域对比和基线偏离。</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <ExportStatus
          title="PDF 生成器"
          metadata={pdfMetadata}
          description="当前返回导出规划元数据，不在本阶段生成真实文件。"
        />
        <ExportStatus
          title="PPT 生成器"
          metadata={pptMetadata}
          description="当前已具备服务端 PPTX renderer 入口，使用 pptxgenjs 按目录页生成演示稿。"
        />
        <div className="rounded-lg border bg-white p-4 shadow-sm">
          <h2 className="text-base font-semibold text-slate-950">未来接入路径</h2>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-600">
            <li>pptxgenjs：将每个报告页映射为一页演示页。</li>
            <li>服务端 PDF renderer：定稿后统一生成 30 页版式。</li>
            <li>Artifact storage：保存导出文件，并返回 URL、storage key 和 checksum。</li>
          </ul>
        </div>
      </section>

      <ReportPptExportButton templateVersion={reportTemplate.version} />

      <section className="space-y-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-950">30 页报告目录</h2>
          <p className="mt-1 text-sm text-slate-600">
            每页 keyMessage 直接来自 report-template.json，作为后续 PDF/PPT 真实导出的 advisory
            主线。
          </p>
        </div>
        <div className="grid gap-3">
          {reportData.pages.map((page) => (
            <article
              key={page.page}
              className="grid gap-3 rounded-lg border bg-white p-4 shadow-sm lg:grid-cols-[5rem_1fr_0.9fr]"
            >
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  页码
                </div>
                <div className="mt-1 text-2xl font-bold text-slate-950">
                  {String(page.page).padStart(2, "0")}
                </div>
                <div className="mt-2 text-xs text-slate-500">{page.section}</div>
              </div>
              <div className="space-y-2">
                <div>
                  <h3 className="text-base font-semibold text-slate-950">{page.title}</h3>
                  <p className="text-sm text-slate-600">{page.subtitle}</p>
                </div>
                <dl className="grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
                  <Field label="页面目标" value={page.objective} />
                  <Field label="关键结论" value={page.keyMessage} />
                </dl>
              </div>
              <div className="grid gap-2 text-sm text-slate-700 sm:grid-cols-2 lg:grid-cols-1">
                <Field label="视觉类型" value={page.visualType} />
                <Field label="建议图表" value={page.suggestedChart} />
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="mt-1 text-sm font-semibold text-slate-950">{value}</div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-1 leading-6">{value}</dd>
    </div>
  );
}

function translateReportValue(value: string): string {
  const dictionary: Record<string, string> = {
    "preview-only": "结构预览",
    "server-renderer-ready": "服务端导出就绪",
    pdf: "PDF",
    pptx: "PPTX",
    "ts-structure-preview": "前端结构预览",
    "pptxgenjs-server-route": "pptxgenjs 服务端渲染",
    "No PDF bytes are generated on the TypeScript side in Phase 4.":
      "Phase 4 TS 侧不生成 PDF 字节。",
    "No PPTX bytes are generated in Phase 4.": "Phase 4 不生成 PPTX 字节。",
    "POST the template and generated report data to /api/report/pptx to receive a PPTX file.":
      "POST 模板和报告数据到 /api/report/pptx，可获得 PPTX 文件。",
    "POST the template and generated report data to /api/report/pptx to receive a PPTX file and persisted artifact metadata.":
      "POST 模板和报告数据到 /api/report/pptx，可获得 PPTX 文件和 artifact metadata。",
  };

  return dictionary[value] ?? value;
}

function ExportStatus({
  title,
  description,
  metadata,
}: {
  title: string;
  description: string;
  metadata: typeof pdfMetadata;
}) {
  return (
    <div className="rounded-lg border bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-950">{title}</h2>
          <p className="mt-1 text-sm leading-6 text-slate-600">{description}</p>
        </div>
        <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">
          {translateReportValue(metadata.format)}
        </span>
      </div>
      <dl className="mt-4 grid gap-2 text-sm text-slate-700">
        <Field label="渲染方式" value={translateReportValue(metadata.renderer)} />
        <Field label="产物策略" value={translateReportValue(metadata.artifactStrategy)} />
        {metadata.endpoint && <Field label="服务端入口" value={metadata.endpoint} />}
      </dl>
    </div>
  );
}
