import { buildBenchmarking } from "@/lib/benchmark";
import DataStatusBadge from "@/components/common/DataStatusBadge";
import SourceDisclosurePanel from "@/components/common/SourceDisclosurePanel";
import { buildInsuranceLiability } from "@/lib/insurance";
import { generatePdfReport } from "@/lib/pdf-generator";
import { generatePptDeck } from "@/lib/ppt-generator";
import { generateReportData, reportTemplate } from "@/lib/report-generator";
import { buildSRIProfile } from "@/lib/sri";
import { sriModelConfig } from "@/data/sri-model-config";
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

const pricingModules = [
  { module: "线路风险深度诊断", effort: "5-7 人日", price: "¥32,000-¥48,000", output: "SRI 评分、按日热力图、Top 风险证据链" },
  { module: "保险与责任暴露审查", effort: "3-5 人日", price: "¥22,000-¥36,000", output: "承保缺口、免责条款、理赔证据清单" },
  { module: "国家 benchmark 与上架建议", effort: "4-6 人日", price: "¥28,000-¥42,000", output: "国家成熟度表、目的地分级、上架门槛" },
  { module: "管理层工作坊与复测", effort: "2 场工作坊", price: "¥36,000-¥68,000", output: "整改路线图、责任分工、复测结论" },
];

const deliveryScope = [
  "30 页 Executive Advisory 报告",
  "PPTX 管理层汇报稿和 artifact 留痕",
  "线路风险工具包：热力图、风险矩阵、整改清单",
  "2 场高管/风控/产品联合工作坊",
  "30 天内一次复测和上架建议更新",
];

const timeline = [
  { phase: "第 1 周", title: "证据采集与口径确认", body: "确认线路、客群、保险和目的地信息边界。" },
  { phase: "第 2 周", title: "风险建模与 benchmark", body: "生成 SRI、保险暴露和国家成熟度对标。" },
  { phase: "第 3 周", title: "管理层报告与工作坊", body: "交付 30 页报告、PPTX 和整改优先级。" },
  { phase: "第 4 周", title: "复测与上架建议", body: "复核整改证据，形成 go / conditional go / hold 结论。" },
];

const roiCards = [
  { label: "审核周期压缩", value: "60%", body: "从多部门线下确认改为标准化证据链。" },
  { label: "高风险误售下降", value: "35%", body: "准入前识别保险和医疗不可控暴露。" },
  { label: "报告复用效率", value: "4x", body: "同类线路复用模板和 benchmark 数据。" },
];

export default function ReportFrameworkPage() {
  return (
    <div className="space-y-6 bg-[#f6f4ef] text-slate-950">
      {/* 封面：10 万+咨询交付首页，保留现有 reportData 作为真实目录来源。 */}
      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="grid gap-0 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="space-y-6 p-6 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
              SILVERSHIELD EXECUTIVE ADVISORY
            </p>
            <div>
              <h1 className="max-w-5xl text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-5xl">
                10万+ 银发线路风险咨询交付方案
              </h1>
              <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600">
                以 30 页报告、PPTX 汇报稿、风险工具包和管理层工作坊组成完整交付，把 SRI、
                Benchmark、保险保障缺口和整改复测收敛为一套可审计的商业决策材料。
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <DataStatusBadge status="internal_reference" size="md" />
                <DataStatusBadge status="mock" size="md" />
                <DataStatusBadge status="legal_review_required" size="md" />
              </div>
            </div>
            <div className="grid gap-3 text-sm sm:grid-cols-4">
              <Metric label="页数" value={String(reportData.pageCount)} />
              <Metric label="建议报价" value="¥118k+" />
              <Metric label="模型版本" value={sriModelConfig.modelVersion} />
              <Metric label="PDF" value={translateReportValue(pdfMetadata.status)} />
              <Metric label="PPT" value={translateReportValue(pptMetadata.status)} />
            </div>
          </div>
          <aside className="border-t bg-slate-950 p-6 text-slate-100 sm:p-8 lg:border-l lg:border-t-0">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#d6bd7f]">
              DELIVERY PROMISE
            </p>
            <ul className="mt-5 space-y-4 text-sm leading-6 text-slate-300">
              <li>分析：规则引擎、SRI、保险责任和国家 benchmark 联合解释。</li>
              <li>方法：证据链、假设边界、复测口径和人工复核路径。</li>
              <li>结果：管理层可直接决策的上架建议、整改清单和责任分工。</li>
            </ul>
          </aside>
        </div>
      </section>

      <SourceDisclosurePanel
        title="报告页数据与报价边界"
        body="本页用于客户演示咨询交付结构。10万+、模块价格区间、ROI 和样例成果为沟通假设或内部参考，不构成正式报价、融资材料、投资建议、保险建议、法律意见或政府监管判断。"
        dataStatuses={["mock", "internal_reference"]}
        complianceStatuses={["pending_legal_review", "pending_compliance_review"]}
        items={[
          "Benchmark 内容为 mock/internal reference，正式交付前需接入可追溯年度指标库。",
          "Insurance 内容为 placeholder/internal reference，正式交付前需接入真实保单文本和授权脱敏案例。",
          "正式报价和 ROI 需基于客户范围、合同、财务模型和法律审阅版本确认。",
        ]}
      />

      {/* 报价锚点：静态工作量与价格区间，支撑 10 万+咨询价值感。 */}
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-slate-500">PRICING ANCHOR</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">模块工作量与价格区间</h2>
          </div>
          <p className="max-w-xl text-sm leading-6 text-slate-600">
            渲染方式：静态商业报价锚点；实际报价可按线路数量、国家范围和工作坊场次调整。
          </p>
        </div>
        <div className="mt-5 grid gap-3">
          {pricingModules.map((item) => (
            <article
              key={item.module}
              className="grid gap-3 rounded-md border border-slate-200 bg-slate-50 p-4 lg:grid-cols-[1fr_140px_180px_1.2fr]"
            >
              <h3 className="text-sm font-semibold text-slate-950">{item.module}</h3>
              <p className="font-mono text-sm text-slate-600">{item.effort}</p>
              <p className="font-mono text-sm font-semibold text-slate-950">{item.price}</p>
              <p className="text-sm leading-6 text-slate-600">{item.output}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        {/* 交付范围：报告、工具包、工作坊和复测。 */}
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="text-2xl font-semibold text-slate-950">交付范围</h2>
          <ul className="mt-5 space-y-3">
            {deliveryScope.map((item) => (
              <li key={item} className="rounded-md border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* 实施周期：阶段时间表。 */}
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="text-2xl font-semibold text-slate-950">实施周期</h2>
          <div className="mt-5 grid gap-3 lg:grid-cols-4">
            {timeline.map((item) => (
              <article key={item.phase} className="rounded-md border border-slate-200 bg-slate-50 p-4">
                <p className="font-mono text-xs font-semibold text-slate-500">{item.phase}</p>
                <h3 className="mt-3 text-sm font-semibold text-slate-950">{item.title}</h3>
                <p className="mt-3 text-xs leading-6 text-slate-600">{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ROI 与样例成果：用可截图的小图表体现价值。 */}
      <section className="grid gap-5 xl:grid-cols-[0.85fr_1.15fr]">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="text-2xl font-semibold text-slate-950">ROI 说明</h2>
          <div className="mt-5 grid gap-3">
            {roiCards.map((item) => (
              <article key={item.label} className="rounded-md border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-slate-950">{item.label}</p>
                  <p className="font-mono text-2xl font-semibold text-slate-950">{item.value}</p>
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-600">{item.body}</p>
              </article>
            ))}
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-950 p-5 text-white">
          <h2 className="text-2xl font-semibold">样例成果预览</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {["SRI 热力图", "保险暴露矩阵", "国家基准表"].map((item, index) => (
              <div key={item} className="rounded-md border border-white/10 bg-white/[0.04] p-4">
                <p className="font-mono text-xs text-[#d6bd7f]">EXHIBIT {index + 1}</p>
                <h3 className="mt-3 text-base font-semibold">{item}</h3>
                <div className="mt-4 grid grid-cols-4 gap-1">
                  {Array.from({ length: 12 }).map((_, cellIndex) => (
                    <span
                      key={cellIndex}
                      className={`h-8 rounded ${
                        cellIndex % 3 === 0
                          ? "bg-red-500/60"
                          : cellIndex % 2 === 0
                            ? "bg-[#c9a85d]/70"
                            : "bg-emerald-500/50"
                      }`}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <ExportStatus
          title="PDF 生成器"
          metadata={pdfMetadata}
          description="当前返回导出规划元数据；真实 PDF 仍以后端 renderer 为准。"
        />
        <ExportStatus
          title="PPT 生成器"
          metadata={pptMetadata}
          description="当前已具备服务端 PPTX renderer 入口，使用 pptxgenjs 按目录页生成演示稿。"
        />
        <div className="rounded-lg border bg-white p-4 shadow-sm">
          <h2 className="text-base font-semibold text-slate-950">未来接入路径</h2>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-600">
            <li>服务端 PDF renderer：定稿后统一生成 30 页版式。</li>
            <li>Artifact storage：保存导出文件，并返回 URL、storage key 和 checksum。</li>
            <li>客户侧复用：同机构同类型线路可复用模板和 benchmark。</li>
          </ul>
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-slate-500">METHODOLOGY</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">SRI™ 模型说明入口</h2>
          </div>
          <DataStatusBadge status={sriModelConfig.dataStatus} size="md" />
        </div>
        <p className="mt-4 text-sm leading-7 text-slate-600">{sriModelConfig.formula}</p>
        <div className="mt-4 grid gap-3 lg:grid-cols-4">
          {sriModelConfig.thresholds.map((item) => (
            <div key={item.range} className="rounded-md border border-slate-200 bg-slate-50 p-3">
              <p className="font-mono text-sm font-semibold text-slate-950">{item.range}</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">{item.level}</p>
              <p className="mt-2 text-xs leading-5 text-slate-600">{item.action}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-900">
          {sriModelConfig.disclaimer}
        </p>
      </section>

      {/* 交互导出：保留现有客户端组件，不改变路由和 API contract。 */}
      <ReportPptExportButton templateVersion={reportTemplate.version} />

      {/* 30 页目录：数据来自 report-template.json 经 generateReportData 生成。 */}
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
