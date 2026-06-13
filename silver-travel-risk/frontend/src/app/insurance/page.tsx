import InsuranceMatrix from "@/components/prototype/InsuranceMatrix";
import PrototypeShell from "@/components/prototype/PrototypeShell";
import { DecisionBadge } from "@/components/prototype/RiskBadge";
import ComplianceStatusBadge from "@/components/common/ComplianceStatusBadge";
import DataStatusBadge from "@/components/common/DataStatusBadge";
import { insuranceExposures } from "@/data/silvershield-prototype";

export default function InsuranceExposurePage() {
  return (
    <PrototypeShell
      eyebrow="保险协同"
      title="保障匹配、免责争议与运营方残余责任"
      subtitle="面向保险合作方呈现保单匹配、拒赔暴露、免责映射、既往症披露、医疗转运和运营方留责。"
      conclusion="保险保障缺口是当前最敏感的商业风险。免责映射、披露证据和转运确认闭环前，线路应保持暂缓。"
      disclosure={
        <section className="max-w-5xl rounded border border-[#d6bd7f]/25 bg-[#d6bd7f]/10 p-3">
          <div className="flex flex-wrap gap-2">
            <DataStatusBadge status="mock" />
            <DataStatusBadge status="placeholder" />
            <ComplianceStatusBadge status="pending_insurance_compliance" />
            <ComplianceStatusBadge status="not_for_formal_assessment" />
          </div>
          <p className="mt-2 text-xs leading-6 text-slate-300">
            当前保险暴露数值为演示占位内容，仅用于方案沟通；不构成核保、理赔、精算、保险销售建议或有约束力的保障解释。
          </p>
        </section>
      }
      rightRail={<DecisionBadge decision="Hold" />}
    >
      <section className="mb-5 rounded-lg border border-[#d6bd7f]/30 bg-[#d6bd7f]/10 p-5">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#d6bd7f]">保险决策层</p>
        <h3 className="mt-2 text-2xl font-semibold tracking-tight text-white">承保前控制重点</h3>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {["条款触发风险", "免责争议风险", "理赔复杂度"].map((item) => (
            <div key={item} className="rounded border border-white/10 bg-slate-950/35 px-4 py-3 text-sm font-semibold text-slate-100">
              {item}
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm leading-7 text-slate-300">
          表格和卡片用于展示保险客户会关注的风险控制字段：投诉风险、核保建议、证据要求与控制建议。
        </p>
      </section>

      <InsuranceMatrix exposures={insuranceExposures} />

      <section className="mt-5 rounded-lg border border-white/10 bg-[#0b111c]/90 p-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#d6bd7f]">承保视角</p>
            <h3 className="mt-2 text-xl font-semibold text-white">按理赔路径拆解风险暴露</h3>
          </div>
          <p className="max-w-2xl text-sm leading-6 text-slate-400">
            当前数据为演示口径。正式使用需要真实保单条款、授权脱敏理赔案例和保险合规复核。
          </p>
        </div>
        <div className="mt-5 overflow-x-auto">
          <table className="min-w-[1280px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-y border-white/10 bg-white/[0.04] text-xs uppercase tracking-wide text-slate-400">
                <th className="px-3 py-3">风险项</th>
                <th className="px-3 py-3">触发场景</th>
                <th className="px-3 py-3">免责风险</th>
                <th className="px-3 py-3">证据要求</th>
                <th className="px-3 py-3">残余责任</th>
                <th className="px-3 py-3">建议控制</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {insuranceExposures.map((item) => (
                <tr key={item.title} className="align-top">
                  <td className="px-3 py-4 font-semibold text-white">{item.title}</td>
                  <td className="px-3 py-4 leading-6 text-slate-300">{item.claimTrigger}</td>
                  <td className="px-3 py-4 leading-6 text-slate-300">{item.exclusionRisk}</td>
                  <td className="px-3 py-4 leading-6 text-slate-300">{item.evidenceRequired}</td>
                  <td className="px-3 py-4 leading-6 text-slate-300">{item.residualLiability}</td>
                  <td className="px-3 py-4 leading-6 text-slate-300">{item.recommendedControl}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-5 rounded-lg border border-orange-300/25 bg-orange-500/10 p-4">
        <p className="text-sm leading-7 text-orange-50">
          仅用于演示和内部风险判断，不构成保险核保、理赔、法律或监管意见。
        </p>
      </section>
    </PrototypeShell>
  );
}
