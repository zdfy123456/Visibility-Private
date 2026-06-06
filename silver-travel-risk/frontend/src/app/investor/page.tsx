import RiskMatrix, { type RiskMatrixItem } from "@/components/RiskMatrix";
import RiskRadar from "@/components/RiskRadar";
import DataStatusBadge from "@/components/common/DataStatusBadge";
import SourceDisclosurePanel from "@/components/common/SourceDisclosurePanel";
import {
  investorKeyAssumptions,
  investorMarketAssumptions,
} from "@/data/investor-market-assumptions";
import { buildSRIProfile } from "@/lib/sri";

const profile = buildSRIProfile({
  riskLevel: "风险可控",
  overallScore: 44,
  dimensionScores: { physical: 47, medical: 39, dignity: 24, liability: 46, experience: 31 },
  totalDays: 4,
  coverageGapCount: 2,
  reportCount: 28,
});

const highlights = [
  { label: "可服务 TAM", value: "2,800亿", helper: "scenario assumption / for discussion only" },
  { label: "目标 SAM", value: "420亿", helper: "internal estimate / for discussion only" },
  { label: "首期 SOM", value: "8.6亿", helper: "downside scenario / for discussion only" },
  { label: "年度留存", value: "92%", helper: "mock assumption / not validated" },
];

const businessModel = [
  { title: "SaaS 订阅", price: "8-36 万/年", body: "机构按账号、线路量和报告模板使用量付费。" },
  { title: "报告与审查", price: "1.5-8 万/批", body: "高风险线路准入、复测和保险审查按项目计费。" },
  { title: "数据基准服务", price: "定制报价", body: "目的地成熟度、机构基线和行业 benchmark 数据包。" },
];

const risks: RiskMatrixItem[] = [
  {
    id: "inv-1",
    title: "高风险线路占比抬升毛利波动",
    category: "经营",
    probability: 66,
    impact: 74,
    residual: 70,
    owner: "经营管理层",
  },
  {
    id: "inv-2",
    title: "保险和赔付留责影响单位经济模型",
    category: "财务",
    probability: 61,
    impact: 78,
    residual: 70,
    owner: "财务与法务",
  },
  {
    id: "inv-3",
    title: "线路标准化不足限制规模复制",
    category: "增长",
    probability: 58,
    impact: 72,
    residual: 65,
    owner: "产品负责人",
  },
  {
    id: "inv-4",
    title: "监管披露要求提高运营成本",
    category: "合规",
    probability: 52,
    impact: 69,
    residual: 61,
    owner: "合规负责人",
  },
  {
    id: "inv-5",
    title: "体验投诉影响复购和渠道关系",
    category: "品牌",
    probability: 49,
    impact: 66,
    residual: 58,
    owner: "客户体验",
  },
];

const flywheel = [
  "线路导入",
  "规则裁判",
  "报告交付",
  "整改复测",
  "机构基线",
  "模板复用",
];

const useOfFunds = [
  { label: "产品与模型", percent: 38, budget: "760 万", roi: "报告生成效率提升 4 倍" },
  { label: "行业数据", percent: 22, budget: "440 万", roi: "覆盖 6 国基准和 120+ 目的地" },
  { label: "销售与交付", percent: 26, budget: "520 万", roi: "建立 30 家机构试点管道" },
  { label: "合规与安全", percent: 14, budget: "280 万", roi: "完成审计、加密和 artifact 留痕" },
];

const milestones = [
  { period: "0-12 个月", title: "产品商业化", body: "上线企业模板、PPTX/PDF artifact 和机构风险基线。" },
  { period: "12-24 个月", title: "行业规模化", body: "覆盖重点旅行社、银发平台和保险合作试点。" },
  { period: "24-36 个月", title: "数据网络效应", body: "形成跨市场 benchmark、目的地分级和行业风控标准。" },
];

export default function InvestorDashboardPage() {
  return (
    <div className="space-y-6 bg-[#f7f6f1] text-slate-950">
      {/* 封面：融资路演首页，所有数字为静态示意数据，便于截图验收。 */}
      <section className="overflow-hidden rounded-lg border border-slate-200 bg-slate-950 text-white shadow-sm">
        <div className="grid gap-0 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="p-6 sm:p-8">
            <p className="text-xs font-semibold tracking-[0.24em] text-[#d6bd7f]">
              INVESTOR ROADSHOW / SERIES A READINESS
            </p>
            <h1 className="mt-5 max-w-4xl text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
              银发出行风险基础设施
            </h1>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-300">
              把旅行社的线路上架、保险责任、整改复测和管理层报告收敛为一套可复用的
              Enterprise Risk Intelligence 平台。当前市场规模和 ROI 数字为投资沟通假设，
              不构成投资建议或财务承诺。
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <DataStatusBadge status="internal_reference" size="md" />
              <DataStatusBadge status="mock" size="md" />
              <DataStatusBadge status="legal_review_required" size="md" />
            </div>
            <div className="mt-7 grid gap-3 sm:grid-cols-4">
              {highlights.map((item) => (
                <Metric key={item.label} {...item} />
              ))}
            </div>
          </div>
          <aside className="border-t border-white/10 bg-white/[0.04] p-6 sm:p-8 lg:border-l lg:border-t-0">
            <p className="text-xs font-semibold tracking-[0.18em] text-slate-400">INVESTMENT THESIS</p>
            <ol className="mt-5 space-y-4 text-sm leading-6 text-slate-200">
              <li>1. 老龄化和出游恢复带来更高频的线路风险审查需求。</li>
              <li>2. 规则引擎是裁判，LLM 只做结构化和交付增强，天然适合合规客户。</li>
              <li>3. 报告 artifact、机构基线和 benchmark 数据形成续费壁垒。</li>
            </ol>
          </aside>
        </div>
      </section>

      <SourceDisclosurePanel
        title="Investor 数字与融资材料边界"
        body="当前市场规模、收入预测、预算、ROI、增长率、客户数量、转化率和留存率均为沟通假设，不构成融资材料或投资建议。正式融资材料需使用经验证市场数据、财务模型、客户合同证据和法律审阅版本。"
        dataStatuses={["mock", "internal_reference"]}
        complianceStatuses={["pending_legal_review", "not_for_formal_assessment"]}
        items={[
          "不得将当前 TAM/SAM/SOM、年度留存、价格、预算、ROI 或试点管道数字用于正式融资文件。",
          "所有数字仅用于商业演示讨论，不代表财务承诺、估值依据或投资回报承诺。",
          "正式版本需补充可追溯来源、财务模型、尽调底稿和法律审阅记录。",
        ]}
      />

      {/* 市场机会：TAM/SAM/SOM 叙事层。 */}
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-slate-500">MARKET OPPORTUNITY</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">从旅游风控工具到行业数据网络</h2>
          </div>
          <p className="max-w-xl text-sm leading-6 text-slate-600">
            渲染方式：静态商业估算数据；后续可接入真实 CRM、合同和线路使用量。
          </p>
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {["TAM 银发旅游支出", "SAM 机构风控预算", "SOM 首期可获市场"].map((label, index) => (
            <div key={label} className="rounded-md border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-950">{label}</p>
              <div className="mt-5 h-2 rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-slate-950"
                  style={{ width: `${[92, 54, 28][index]}%` }}
                />
              </div>
              <p className="mt-3 font-mono text-2xl font-semibold tabular-nums text-slate-950">
                {["2,800亿", "420亿", "8.6亿"][index]}
              </p>
              <p className="mt-2 text-xs font-medium text-amber-700">
                沟通假设 / for discussion only / not financing material
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-slate-500">
              MARKET ASSUMPTIONS
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">市场数据来源与关键假设</h2>
          </div>
          <p className="max-w-xl text-sm leading-6 text-slate-600">
            每个关键数字都展示来源、假设、计算方式、置信度和数据状态，避免把演示假设误读为已验证财务模型。
          </p>
        </div>
        <div className="mt-5 overflow-x-auto">
          <table className="min-w-[1080px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-y border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="px-3 py-3">指标</th>
                <th className="px-3 py-3">数值</th>
                <th className="px-3 py-3">来源</th>
                <th className="px-3 py-3">年份</th>
                <th className="px-3 py-3">假设</th>
                <th className="px-3 py-3">计算方式</th>
                <th className="px-3 py-3">置信度</th>
                <th className="px-3 py-3">情景</th>
                <th className="px-3 py-3">估算类型</th>
                <th className="px-3 py-3">沟通用途</th>
                <th className="px-3 py-3">假设披露</th>
                <th className="px-3 py-3">融资材料状态</th>
                <th className="px-3 py-3">数据状态</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {investorMarketAssumptions.map((item) => (
                <tr key={item.metric} className="align-top">
                  <td className="px-3 py-3 font-semibold text-slate-950">{item.metric}</td>
                  <td className="px-3 py-3 font-mono font-semibold text-slate-950">{item.value}</td>
                  <td className="px-3 py-3 text-slate-700">{item.sourceName}</td>
                  <td className="px-3 py-3 font-mono text-xs text-slate-600">{item.sourceYear}</td>
                  <td className="px-3 py-3 leading-6 text-slate-600">{item.assumption}</td>
                  <td className="px-3 py-3 leading-6 text-slate-600">{item.calculationMethod}</td>
                  <td className="px-3 py-3 text-slate-700">{item.confidenceLevel}</td>
                  <td className="px-3 py-3 font-mono text-xs text-slate-600">{item.scenario}</td>
                  <td className="px-3 py-3 font-mono text-xs text-slate-600">{item.estimateType}</td>
                  <td className="px-3 py-3 text-amber-700">
                    {item.discussionOnly ? "for discussion only / 不构成投资建议" : "待确认"}
                  </td>
                  <td className="px-3 py-3 leading-6 text-amber-700">{item.assumptionDisclosure}</td>
                  <td className="px-3 py-3 leading-6 text-rose-700">
                    {item.financingMaterialStatus}；{item.investorDisclaimer}
                  </td>
                  <td className="px-3 py-3">
                    <DataStatusBadge status={item.dataStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-2xl font-semibold text-slate-950">关键假设</h2>
        <div className="mt-5 grid gap-3 lg:grid-cols-5">
          {investorKeyAssumptions.map((item, index) => (
            <p key={item} className="rounded-md border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-700">
              <span className="mb-2 block font-mono text-xs font-semibold text-slate-500">A{index + 1}</span>
              {item}
            </p>
          ))}
        </div>
      </section>

      {/* 商业模式：收入模型和盈利逻辑。 */}
      <section className="grid gap-4 lg:grid-cols-3">
        {businessModel.map((item) => (
          <article key={item.title} className="rounded-lg border border-slate-200 bg-white p-5">
            <p className="text-xs font-semibold tracking-[0.16em] text-slate-500">REVENUE MODEL</p>
            <h2 className="mt-3 text-lg font-semibold text-slate-950">{item.title}</h2>
            <p className="mt-2 font-mono text-xl font-semibold text-slate-950">{item.price}</p>
            <p className="mt-1 text-xs font-medium text-amber-700">
              沟通假设 / 非正式报价承诺 / not financing material
            </p>
            <p className="mt-4 text-sm leading-7 text-slate-600">{item.body}</p>
          </article>
        ))}
      </section>

      {/* 风险尽调：复用现有 SRI 雷达和残余风险矩阵。 */}
      <div className="grid gap-5 xl:grid-cols-[0.85fr_1.15fr]">
        <RiskRadar profile={profile} />
        <RiskMatrix items={risks} />
      </div>

      <section className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        {/* 增长飞轮：CSS 环形步骤，不依赖第三方图库。 */}
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="text-2xl font-semibold text-slate-950">增长飞轮</h2>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {flywheel.map((item, index) => (
              <div key={item} className="rounded-md border border-slate-200 bg-slate-50 p-4">
                <p className="font-mono text-xs text-slate-500">0{index + 1}</p>
                <p className="mt-3 text-base font-semibold text-slate-950">{item}</p>
                <p className="mt-2 text-xs leading-5 text-slate-500">
                  形成数据沉淀和模板复用，降低下一条线路交付成本。
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 融资用途：资金分配、预算和 ROI。 */}
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="text-2xl font-semibold text-slate-950">融资用途与 ROI 假设</h2>
          <div className="mt-5 space-y-4">
            {useOfFunds.map((item) => (
              <div key={item.label}>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <p className="font-semibold text-slate-950">{item.label}</p>
                  <p className="font-mono text-slate-600">{item.budget} / {item.percent}%</p>
                </div>
                <div className="mt-2 h-2 rounded-full bg-slate-200">
                  <div className="h-full rounded-full bg-[#c9a85d]" style={{ width: `${item.percent}%` }} />
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-500">{item.roi}</p>
                <p className="mt-1 text-xs font-medium text-amber-700">
                  scenario assumption / internal estimate / for discussion only / not financing material
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 里程碑：未来 12-36 个月关键事件。 */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="text-2xl font-semibold text-slate-950">12-36 个月里程碑</h2>
        <div className="mt-5 grid gap-4 lg:grid-cols-3">
          {milestones.map((item) => (
            <article key={item.period} className="rounded-md border border-slate-200 bg-slate-50 p-4">
              <p className="font-mono text-xs font-semibold text-slate-500">{item.period}</p>
              <h3 className="mt-3 text-base font-semibold text-slate-950">{item.title}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">{item.body}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function Metric({ label, value, helper }: { label: string; value: string; helper: string }) {
  return (
    <div className="rounded-md border border-white/10 bg-white/[0.05] p-4">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-white">{value}</p>
      <p className="mt-1 text-xs leading-5 text-slate-400">{helper}</p>
    </div>
  );
}
