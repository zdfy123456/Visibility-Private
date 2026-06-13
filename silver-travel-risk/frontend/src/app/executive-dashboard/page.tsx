import InsightPanel from "@/components/prototype/InsightPanel";
import KpiCard from "@/components/prototype/KpiCard";
import PrototypeShell from "@/components/prototype/PrototypeShell";
import { DecisionBadge, RiskBadge } from "@/components/prototype/RiskBadge";
import ComplianceStatusBadge from "@/components/common/ComplianceStatusBadge";
import DataStatusBadge from "@/components/common/DataStatusBadge";
import { dimensionRisks, executiveInsights, executiveKpis } from "@/data/silvershield-prototype";

const topRiskDrivers = [
  "医疗可达性与慢病响应证据仍未闭环",
  "多段交通与体力负荷会放大跌倒及疲劳暴露",
  "保险免责与理赔证据链存在中高不确定性",
];

export default function ExecutiveDashboardPage() {
  return (
    <PrototypeShell
      eyebrow="管理层风险总览"
      title="银发护航"
      subtitle="面向政府、保险、康养机构、旅行社和咨询交付团队的银发出行风险智能平台。"
      conclusion="当前 SRI™ 总分 67.4，处于严重风险区间。医疗、保险和应急证据闭环前，应维持条件通过管理。"
      disclosure={
        <section className="max-w-5xl rounded border border-[#d6bd7f]/25 bg-[#d6bd7f]/10 p-3">
          <div className="flex flex-wrap gap-2">
            <DataStatusBadge status="mock" />
            <DataStatusBadge status="internal_reference" />
            <ComplianceStatusBadge status="pending_legal_review" />
            <ComplianceStatusBadge status="not_for_formal_assessment" />
          </div>
          <p className="mt-2 text-xs leading-6 text-slate-300">
            当前页面仅用于演示和客户沟通。指标分数与管理结论均为内部参考，尚未完成法律、监管、保险、精算或投资复核，不构成正式意见。
          </p>
        </section>
      }
      rightRail={
        <div className="grid gap-2 text-xs">
          <div className="flex items-center justify-between gap-3">
            <span className="text-slate-400">风险等级</span>
            <RiskBadge level="SEVERE" />
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-slate-400">决策状态</span>
            <DecisionBadge decision="Conditional Go" />
          </div>
        </div>
      }
    >
      <section className="mb-5 rounded-lg border border-[#d6bd7f]/30 bg-[linear-gradient(135deg,rgba(214,189,127,0.14),rgba(8,13,22,0.94)_52%,rgba(8,145,178,0.12))] p-5 shadow-2xl shadow-black/25 lg:p-6">
        <div className="grid gap-6 xl:grid-cols-[300px_minmax(0,1fr)_360px]">
          <div className="rounded-lg border border-white/10 bg-slate-950/55 p-5">
            <p className="text-[11px] font-semibold tracking-[0.22em] text-slate-500">管理层 SRI™ 分数</p>
            <div className="mt-4 flex items-end gap-3">
              <span className="font-mono text-7xl font-semibold tabular-nums text-white">67.4</span>
              <span className="mb-3 text-sm text-slate-400">/ 100</span>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <RiskBadge level="SEVERE" />
              <DecisionBadge decision="Conditional Go" />
            </div>
          </div>

          <div className="rounded-lg border border-white/10 bg-slate-950/35 p-5">
            <p className="text-[11px] font-semibold tracking-[0.22em] text-[#d6bd7f]">执行决策</p>
            <h3 className="mt-3 text-2xl font-semibold tracking-tight text-white">当前建议：条件通过</h3>
            <p className="mt-3 text-sm leading-7 text-slate-300">
              不建议自动放行。建议进入人工复核，调整高风险行程节点，并补充医疗响应、保险条款和应急升级证据后再进入试点承接。
            </p>
            <div className="mt-5 grid gap-2 md:grid-cols-3">
              {topRiskDrivers.map((driver, index) => (
                <div key={driver} className="rounded border border-white/10 bg-white/[0.04] px-3 py-3">
                  <p className="text-[10px] font-semibold tracking-[0.18em] text-slate-500">驱动因素 {index + 1}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-200">{driver}</p>
                </div>
              ))}
            </div>
          </div>

          <aside className="rounded-lg border border-orange-300/25 bg-orange-500/10 p-5">
            <p className="text-[11px] font-semibold tracking-[0.22em] text-orange-100">风险边界</p>
            <p className="mt-3 text-sm leading-7 text-orange-50">
              当前页面仅用于董事会演示与内部风险判断，不构成医疗、保险、监管、法律或投资结论。
            </p>
          </aside>
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_390px]">
        <section className="grid gap-3 md:grid-cols-2 2xl:grid-cols-5">
          {executiveKpis.map((kpi) => (
            <KpiCard key={kpi.label} kpi={kpi} />
          ))}
        </section>
        <InsightPanel insights={executiveInsights} />
      </div>

      <section className="mt-5 rounded-lg border border-white/10 bg-[#0b111c]/90 p-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#d6bd7f]">组合控制台</p>
            <h3 className="mt-2 text-xl font-semibold text-white">证据、责任人与决策登记表</h3>
          </div>
          <p className="max-w-2xl text-sm leading-6 text-slate-400">
            管理层视图把结论、责任人和控制缺口前置，避免风险被隐藏在图表里。
          </p>
        </div>
        <div className="mt-5 overflow-x-auto">
          <table className="min-w-[1180px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-y border-white/10 bg-white/[0.04] text-xs uppercase tracking-wide text-slate-400">
                <th className="px-3 py-3">维度</th>
                <th className="px-3 py-3">分数</th>
                <th className="px-3 py-3">等级</th>
                <th className="px-3 py-3">驱动因素</th>
                <th className="px-3 py-3">控制缺口</th>
                <th className="px-3 py-3">建议动作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {dimensionRisks.map((item) => (
                <tr key={item.dimension} className="align-top">
                  <td className="px-3 py-4 font-semibold text-white">{item.dimension}</td>
                  <td className="px-3 py-4 font-mono text-2xl font-semibold text-white">{item.score}</td>
                  <td className="px-3 py-4"><RiskBadge level={item.severity} /></td>
                  <td className="px-3 py-4 leading-6 text-slate-300">{item.driver}</td>
                  <td className="px-3 py-4 leading-6 text-slate-300">{item.controlGap}</td>
                  <td className="px-3 py-4 leading-6 text-slate-300">{item.recommendedAction}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </PrototypeShell>
  );
}
