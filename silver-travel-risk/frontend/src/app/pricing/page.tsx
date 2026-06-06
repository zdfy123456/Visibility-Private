import DataStatusBadge from "@/components/common/DataStatusBadge";
import ComplianceStatusBadge from "@/components/common/ComplianceStatusBadge";
import SourceDisclosurePanel from "@/components/common/SourceDisclosurePanel";
import { pilotTripSamples } from "@/data/pilot-trip-samples";

const tiers = [
  {
    name: "标准评估报告包",
    price: "¥98,000",
    fit: "单次客户演示、单一行程风险评估、售前试点",
    dataStatus: "internal_reference" as const,
    deliverables: [
      "1 份银发旅行风险评估报告",
      "SRI™ 风险评分与模型解释",
      "目的地 Benchmark 摘要",
      "政策风险摘要",
      "保险缺口提示",
      "1 次线上解读会",
    ],
    boundaries: [
      "不包含私有化部署",
      "不包含真实保险条款库接入",
      "不包含正式法务复核",
      "不构成保险、法律、医疗建议",
    ],
    acceptance: ["报告可导出", "风险评分可解释", "数据状态明确标注"],
  },
  {
    name: "试点咨询与数据接入包",
    price: "¥280,000",
    fit: "企业试点、旅行社/保险/康养机构方案共创",
    dataStatus: "client_provided" as const,
    deliverables: [
      "3-5 个真实或脱敏行程评估",
      "定制化风险报告模板",
      "Benchmark 数据来源表",
      "政府政策复核表",
      "保险条款映射样例",
      "1 次业务工作坊",
      "1 次试点评审会",
    ],
    boundaries: [
      "可接入客户提供的数据",
      "不默认包含完整私有化部署",
      "法务复核需单独约定",
      "客户数据需确认授权、脱敏和使用边界",
    ],
    acceptance: ["完成约定样本评估", "数据来源表可追溯", "输出试点总结报告"],
  },
  {
    name: "私有化部署与年度服务包",
    price: "¥680,000+",
    fit: "大型企业、政府合作、保险/康养集团",
    dataStatus: "legal_review_required" as const,
    deliverables: [
      "私有化部署",
      "权限审计与 artifact 留痕",
      "SLA 与年度数据更新服务",
      "定制模型校准",
      "真实数据源接入",
      "合规复核流程",
      "管理层月度/季度报告",
    ],
    boundaries: [
      "实际价格依赖数据源、部署环境、合规范围和服务周期",
      "不承诺替代监管、核保、医疗或法律判断",
      "真实政策、保险和客户数据接入需独立验收",
      "生产安全策略由客户运行环境共同确认",
    ],
    acceptance: [
      "系统部署完成",
      "数据链路验收",
      "权限与日志可审计",
      "交付 SLA 文档",
      "完成客户验收报告",
    ],
  },
];

export default function PricingPage() {
  return (
    <div className="space-y-6 bg-[#f6f4ef] text-slate-950">
      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="grid gap-0 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="p-6 sm:p-8">
            <p className="text-xs font-semibold tracking-[0.24em] text-slate-500">
              COMMERCIAL PACKAGES / PILOT SALES
            </p>
            <h1 className="mt-4 max-w-4xl text-3xl font-semibold leading-tight sm:text-5xl">
              SilverShield™ 商业化报价与交付边界
            </h1>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600">
              当前阶段定位为受控商业演示、试点售前和方案共创。报价按行业风险评估系统、
              咨询交付、数据接入和部署责任定价，不按低价账号订阅解释。
            </p>
          </div>
          <aside className="bg-slate-950 p-6 text-slate-100 sm:p-8">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#d6bd7f]">边界声明</p>
            <p className="mt-4 text-sm leading-7 text-slate-300">
              所有交付均不构成法律意见、保险建议、核保/理赔/精算意见、医疗建议、
              政府监管判断或投资建议。mock/internal reference 数据不得作为正式客户结论。
            </p>
          </aside>
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-3">
        {tiers.map((tier) => (
          <article key={tier.price} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-slate-500">{tier.fit}</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-950">{tier.name}</h2>
                <p className="mt-3 font-mono text-3xl font-semibold text-slate-950">{tier.price}</p>
              </div>
              <DataStatusBadge status={tier.dataStatus} />
            </div>
            <Section title="交付物" items={tier.deliverables} />
            <Section title="边界" items={tier.boundaries} tone="text-rose-700" />
            <Section title="验收标准" items={tier.acceptance} tone="text-emerald-700" />
          </article>
        ))}
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-950">报价使用口径</h2>
        <div className="mt-4 grid gap-3 lg:grid-cols-3">
          {[
            "¥98,000 用于验证单条线路风险评估和报告交付价值。",
            "¥280,000 用于方案共创、样本评估、数据来源表和试点总结。",
            "¥680,000+ 用于私有化、真实数据源、复核流程、SLA 和年度服务。",
          ].map((item) => (
            <p key={item} className="rounded-md border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-700">
              {item}
            </p>
          ))}
        </div>
      </section>

      <SourceDisclosurePanel
        title="¥280,000 试点样本数据状态"
        body="当前试点样本仅保留 placeholder 数据结构，用于说明 3-5 条样本评估的接入方式。正式评估需客户提供 3-5 条真实或脱敏行程，并完成授权、脱敏、来源和复核责任确认。"
        dataStatuses={["placeholder"]}
        complianceStatuses={["pending_compliance_review", "not_for_formal_assessment"]}
        items={[
          "client-provided sample required",
          "placeholder only",
          "not for formal assessment",
          "不得将当前样本包装为真实客户数据或正式评估结论。",
        ]}
      />

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-slate-500">
              ¥280,000 PILOT SAMPLE READINESS
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">试点样本准备结构</h2>
          </div>
          <p className="max-w-2xl text-sm leading-6 text-slate-600">
            当前仅建立 3-5 条真实/脱敏行程样本的数据结构和验收入口；未接入客户授权样本前，
            不得将 placeholder 解释为真实评估结果。
          </p>
        </div>
        <div className="mt-5 overflow-x-auto">
          <table className="min-w-[1440px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-y border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="px-3 py-3">样本 ID</th>
                <th className="px-3 py-3">类型</th>
                <th className="px-3 py-3">来源类型</th>
                <th className="px-3 py-3">来源状态</th>
                <th className="px-3 py-3">目的地</th>
                <th className="px-3 py-3">风险标记</th>
                <th className="px-3 py-3">SRI™ 状态</th>
                <th className="px-3 py-3">建议控制</th>
                <th className="px-3 py-3">评估状态</th>
                <th className="px-3 py-3">合规说明</th>
                <th className="px-3 py-3">数据状态</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pilotTripSamples.map((sample) => (
                <tr key={sample.trip_id} className="align-top">
                  <td className="px-3 py-3 font-mono text-xs font-semibold text-slate-950">{sample.trip_id}</td>
                  <td className="px-3 py-3 text-slate-700">{sample.sample_type}</td>
                  <td className="px-3 py-3 text-amber-700">{sample.sourceType}</td>
                  <td className="px-3 py-3 text-amber-700">
                    {sample.source_status} / {sample.verification_status}
                  </td>
                  <td className="px-3 py-3 text-slate-700">{sample.destination}</td>
                  <td className="px-3 py-3 leading-6 text-slate-600">{sample.risk_flags.join("、")}</td>
                  <td className="px-3 py-3 text-slate-700">{sample.sri_score_or_placeholder}</td>
                  <td className="px-3 py-3 leading-6 text-slate-600">
                    {sample.recommended_controls.slice(0, 2).join("；")}
                  </td>
                  <td className="px-3 py-3">
                    <ComplianceStatusBadge
                      status={
                        sample.reviewStatus === "ready_for_assessment"
                          ? "ready_for_assessment"
                          : "not_for_formal_assessment"
                      }
                    />
                    <span className="mt-1 block font-mono text-xs text-slate-500">
                      {sample.reviewStatus}
                    </span>
                  </td>
                  <td className="px-3 py-3 leading-6 text-rose-700">
                    {sample.complianceNote}
                    <span className="mt-1 block text-amber-700">{sample.formalAssessmentNotice}</span>
                  </td>
                  <td className="px-3 py-3">
                    <DataStatusBadge status={sample.dataStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs leading-5 text-slate-500">
          试点交付边界：包含 3-5 条样本评估、试点评估报告、风险评分说明和改进建议；
          不包含正式法律意见、保险核保/理赔/精算、医疗诊断或监管结论。
        </p>
      </section>
    </div>
  );
}

function Section({ title, items, tone = "text-slate-700" }: { title: string; items: string[]; tone?: string }) {
  return (
    <div className="mt-5">
      <h3 className="text-sm font-semibold text-slate-950">{title}</h3>
      <ul className="mt-3 space-y-2">
        {items.map((item) => (
          <li key={item} className={`rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm leading-6 ${tone}`}>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
