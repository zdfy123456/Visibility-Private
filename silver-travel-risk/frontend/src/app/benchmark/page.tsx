import BenchmarkTable from "@/components/BenchmarkTable";
import DataStatusBadge from "@/components/common/DataStatusBadge";
import SourceDisclosurePanel from "@/components/common/SourceDisclosurePanel";
import RiskRadar from "@/components/RiskRadar";
import benchmarkHistory from "@/data/benchmark-history.json";
import { benchmarkSourceMetrics } from "@/data/benchmark-sources";
import { buildBenchmarking } from "@/lib/benchmark";
import { buildSRIProfile } from "@/lib/sri";

type BenchmarkHistoryMetric =
  | "seniorTravelReadiness"
  | "insuranceCoverageAdequacy"
  | "medicalEvacuationReadiness"
  | "regulatoryClarity"
  | "crossBorderCareAccessibility"
  | "silverTourismMarketMaturity";

interface BenchmarkHistoryYear {
  year: number;
  seniorTravelReadiness: number;
  insuranceCoverageAdequacy: number;
  medicalEvacuationReadiness: number;
  regulatoryClarity: number;
  crossBorderCareAccessibility: number;
  silverTourismMarketMaturity: number;
}

interface BenchmarkHistoryMarket {
  market: string;
  trendInsight: string;
  years: BenchmarkHistoryYear[];
}

const profile = buildSRIProfile({
  riskLevel: "风险可控",
  overallScore: 48,
  dimensionScores: { physical: 46, medical: 44, dignity: 22, liability: 52, experience: 37 },
  totalDays: 4,
  segment: "outbound",
  coverageGapCount: 2,
});

const benchmarking = buildBenchmarking({ sortBy: "average_readiness" });

const marketInsights = [
  {
    country: "中国",
    score: 6.9,
    trend: [6.1, 6.3, 6.5, 6.7, 6.9],
    policy: "银发旅游需求恢复快，但目的地适老服务和保险披露仍需标准化。",
  },
  {
    country: "日本",
    score: 8.5,
    trend: [8.1, 8.2, 8.3, 8.4, 8.5],
    policy: "高龄服务、医疗可达和城市无障碍成熟，适合作为服务标准上限参照。",
  },
  {
    country: "新加坡",
    score: 8.7,
    trend: [8.2, 8.3, 8.5, 8.6, 8.7],
    policy: "城市型目的地应急响应和保险成熟度领先，适合短途高客单线路。",
  },
  {
    country: "韩国",
    score: 7.8,
    trend: [7.2, 7.4, 7.5, 7.7, 7.8],
    policy: "城市康养和医疗资源强，但跨语种应急和团体运营仍需本地化模板。",
  },
  {
    country: "泰国",
    score: 6.5,
    trend: [5.9, 6.0, 6.2, 6.4, 6.5],
    policy: "休闲目的地成熟，但医疗转运、天气和保险除外责任应单独审查。",
  },
  {
    country: "马来西亚",
    score: 6.6,
    trend: [6.0, 6.1, 6.3, 6.5, 6.6],
    policy: "成本友好，城市与海岛线路风险差异较大，适合按区域分层准入。",
  },
];

const dimensions = [
  { label: "医疗可达", value: 8.1, note: "三级医院/急救响应/跨境就医" },
  { label: "通行适老", value: 7.6, note: "转场距离/无障碍/体力负荷" },
  { label: "应急成熟", value: 7.8, note: "预案、语言、转运链路" },
  { label: "保险成熟", value: 7.4, note: "承保范围、免责、理赔证据" },
];

const historyMarkets = benchmarkHistory as BenchmarkHistoryMarket[];

const historyMetrics: Array<{ key: BenchmarkHistoryMetric; label: string; shortLabel: string }> = [
  { key: "seniorTravelReadiness", label: "Senior Travel Readiness Index", shortLabel: "STRI" },
  { key: "insuranceCoverageAdequacy", label: "Insurance Coverage Adequacy", shortLabel: "Insurance" },
  { key: "medicalEvacuationReadiness", label: "Medical Evacuation Readiness", shortLabel: "Evacuation" },
  { key: "regulatoryClarity", label: "Regulatory Clarity", shortLabel: "Regulatory" },
  { key: "crossBorderCareAccessibility", label: "Cross-border Care Accessibility", shortLabel: "Care" },
  { key: "silverTourismMarketMaturity", label: "Silver Tourism Market Maturity", shortLabel: "Maturity" },
];

export default function BenchmarkDashboardPage() {
  return (
    <div className="space-y-6 bg-[#f4f6f8] text-slate-950">
      {/* 封面：Benchmark 情报页，所有趋势为示意数据，不依赖后端。 */}
      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="text-xs font-semibold tracking-[0.22em] text-slate-500">
              COUNTRY BENCHMARK INTELLIGENCE
            </p>
            <h1 className="mt-5 max-w-4xl text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-5xl">
              国家成熟度与银发线路上架基准
            </h1>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600">
              对比中国、日本、新加坡、韩国、泰国和马来西亚在医疗、通行、应急和保险维度的成熟度，
              为出境线路上架、保险配置和目的地选择提供演示级量化依据。当前数据为示例数据，
              非权威排名，正式交付前需替换为可追溯年度指标库。
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <DataStatusBadge status="mock" size="md" />
              <DataStatusBadge status="internal_reference" size="md" />
              <DataStatusBadge status="legal_review_required" size="md" />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {dimensions.map((item) => (
              <div key={item.label} className="rounded-md border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-950">{item.label}</p>
                <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-slate-950">
                  {item.value}
                </p>
                <p className="mt-2 text-xs leading-5 text-slate-500">{item.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <SourceDisclosurePanel
        title="数据来源与口径说明"
        body="本页面当前展示 mock/internal reference 指标和静态趋势矩阵，仅用于受控商业演示、试点售前和方案共创。正式交付前需接入可追溯年度指标库，补齐来源名称、URL、年份、指标定义、更新频率和复核记录。"
        dataStatuses={["mock", "internal_reference"]}
        complianceStatuses={["pending_compliance_review", "not_for_formal_assessment"]}
        items={[
          "不得解读为官方排名、主权评级、保险核保结论或政府监管判断。",
          "当前 0-100 分值为演示口径，不是可追溯年度统计结论。",
          "正式年度指标库应保留 sourceName、sourceUrl、sourceYear、metricDefinition、updateFrequency 和 dataStatus。",
        ]}
      />

      <div className="grid gap-5 xl:grid-cols-[0.75fr_1.25fr]">
        {/* 风险轮廓：复用 SRI 雷达，作为目的地选择的线路侧风险输入。 */}
        <RiskRadar profile={profile} />
        {/* 国家比较：复用现有 BenchmarkTable，数据来自 benchmark-markets.json。 */}
        <BenchmarkTable benchmarking={benchmarking} />
      </div>

      {/* 纵向趋势：用静态数组渲染 3-5 年趋势条，便于截图验收。 */}
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-slate-500">LONGITUDINAL VIEW</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">过去 5 年成熟度趋势</h2>
          </div>
          <p className="max-w-xl text-sm leading-6 text-slate-600">
            渲染方式：静态趋势数据；后续可替换为国家/目的地年度指标库。
          </p>
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {marketInsights.map((market) => (
            <article key={market.country} className="rounded-md border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-base font-semibold text-slate-950">{market.country}</h3>
                <span className="font-mono text-sm font-semibold text-slate-700">{market.score}</span>
              </div>
              <div className="mt-4 grid grid-cols-5 items-end gap-2">
                {market.trend.map((value, index) => (
                  <div key={`${market.country}-${index}`} className="space-y-2">
                    <div className="flex h-24 items-end rounded bg-white">
                      <div
                        className="w-full rounded bg-slate-950"
                        style={{ height: `${Math.max(20, value * 10)}%` }}
                      />
                    </div>
                    <p className="text-center font-mono text-[11px] text-slate-500">
                      {2022 + index}
                    </p>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-sm leading-6 text-slate-600">{market.policy}</p>
            </article>
          ))}
        </div>
      </section>

      {/* 多指标历史矩阵：国家 x 年份 x 指标，用 JSON mock data 支撑截图验收。 */}
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-slate-500">
              MULTI-YEAR MARKET BENCHMARK MATRIX
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">3-5 年国家多指标历史矩阵</h2>
          </div>
          <div className="grid gap-2 text-xs text-slate-600 sm:grid-cols-3">
            <span className="rounded border border-emerald-200 bg-emerald-50 px-3 py-2">80+：成熟</span>
            <span className="rounded border border-amber-200 bg-amber-50 px-3 py-2">60-79：发展中</span>
            <span className="rounded border border-red-200 bg-red-50 px-3 py-2">&lt;60：需强化</span>
          </div>
        </div>
        <p className="mt-4 max-w-4xl text-sm leading-6 text-slate-600">
          指标口径说明：所有指标采用 0-100 分 mock data，覆盖 Senior Travel Readiness、Insurance Coverage、
          Medical Evacuation、Regulatory Clarity、Cross-border Care 和 Silver Tourism Maturity 六个维度。
        </p>
        <div className="mt-6 grid gap-5">
          {historyMarkets.map((market) => (
            <article key={market.market} className="rounded-md border border-slate-200 bg-slate-50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold tracking-[0.16em] text-slate-500">MARKET</p>
                  <h3 className="mt-1 text-xl font-semibold text-slate-950">{market.market}</h3>
                </div>
                <p className="max-w-2xl rounded border border-slate-200 bg-white px-3 py-2 text-sm leading-6 text-slate-600">
                  {market.trendInsight}
                </p>
              </div>
              <div className="mt-4 overflow-x-auto">
                <table className="min-w-[980px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-y border-slate-300 bg-white text-slate-600">
                      <th className="w-20 px-3 py-3 font-semibold">Year</th>
                      {historyMetrics.map((metric) => (
                        <th key={metric.key} className="px-3 py-3 font-semibold">
                          <span className="block">{metric.label}</span>
                          <span className="mt-1 block font-mono text-[10px] text-slate-400">{metric.shortLabel}</span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {market.years.map((year) => (
                      <tr key={`${market.market}-${year.year}`}>
                        <td className="px-3 py-3 font-mono font-semibold text-slate-700">{year.year}</td>
                        {historyMetrics.map((metric) => (
                          <td key={metric.key} className="px-3 py-3">
                            <span
                              className={`inline-flex min-w-12 justify-center rounded px-2 py-1 font-mono font-semibold ${scoreClass(
                                year[metric.key]
                              )}`}
                            >
                              {year[metric.key]}
                            </span>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-slate-500">
              DATA SOURCE REGISTER
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">Benchmark 数据来源与状态表</h2>
          </div>
          <p className="max-w-xl text-sm leading-6 text-slate-600">
            每个国家/地区、指标和值均保留来源、年份、口径和数据状态，便于后续替换为真实目的地指标库。
          </p>
        </div>
        <div className="mt-5 overflow-x-auto">
          <table className="min-w-[1180px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-y border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="px-3 py-3">国家/地区</th>
                <th className="px-3 py-3">指标</th>
                <th className="px-3 py-3">数值</th>
                <th className="px-3 py-3">单位</th>
                <th className="px-3 py-3">年份</th>
                <th className="px-3 py-3">来源</th>
                <th className="px-3 py-3">发布日期</th>
                <th className="px-3 py-3">指标定义</th>
                <th className="px-3 py-3">口径</th>
                <th className="px-3 py-3">更新频率</th>
                <th className="px-3 py-3">复核状态</th>
                <th className="px-3 py-3">数据状态</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {benchmarkSourceMetrics.slice(0, 18).map((item) => (
                <tr key={`${item.market}-${item.metric}`} className="align-top">
                  <td className="px-3 py-3 font-semibold text-slate-950">{item.market}</td>
                  <td className="px-3 py-3 text-slate-700">{item.metricLabel}</td>
                  <td className="px-3 py-3 font-mono font-semibold text-slate-950">{item.value}</td>
                  <td className="px-3 py-3 text-slate-600">{item.unit}</td>
                  <td className="px-3 py-3 text-slate-600">{item.sourceYear}</td>
                  <td className="px-3 py-3 leading-6 text-slate-600">
                    <span className="block font-medium text-slate-700">{item.sourceName}</span>
                    <span className="block text-xs text-amber-700">
                      {item.sourceUrl ?? item.pendingSourceUrl}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-slate-600">{item.sourcePublicationDate}</td>
                  <td className="px-3 py-3 text-slate-600">{item.metricDefinition}</td>
                  <td className="px-3 py-3 text-slate-600">{item.methodology}</td>
                  <td className="px-3 py-3 text-slate-600">{item.updateFrequency}</td>
                  <td className="px-3 py-3">
                    <span className="rounded-md border border-amber-200 bg-amber-50 px-2 py-1 text-xs font-medium text-amber-800">
                      {item.verificationStatus === "pending_verification" ? "待复核 / Pending" : item.verificationStatus}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <DataStatusBadge status={item.dataStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs leading-5 text-slate-500">
          表格仅展示部分指标以保证桌面端演示可读；完整配置位于 benchmark-sources 数据结构。
        </p>
      </section>

      {/* 政策/市场洞察：把国家差异转为上架决策提示。 */}
      <section className="rounded-lg border border-slate-200 bg-slate-950 p-5 text-white">
        <h2 className="text-2xl font-semibold">政策与市场洞察</h2>
        <div className="mt-5 grid gap-3 lg:grid-cols-3">
          {[
            "成熟市场适合作为服务标准锚点，不代表所有线路都低风险。",
            "低成熟度市场需要额外配置医疗转运、保险条款和售前健康披露。",
            "国家 benchmark 应与具体线路强度、客群年龄和服务商能力同时使用。",
          ].map((item, index) => (
            <p key={item} className="rounded-md border border-white/10 bg-white/[0.04] p-4 text-sm leading-7 text-slate-300">
              <span className="mr-2 font-mono text-[#d6bd7f]">0{index + 1}</span>
              {item}
            </p>
          ))}
        </div>
      </section>
    </div>
  );
}

function scoreClass(score: number): string {
  if (score >= 80) return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
  if (score >= 60) return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";
  return "bg-red-50 text-red-700 ring-1 ring-red-200";
}
