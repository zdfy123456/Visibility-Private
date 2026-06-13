import HeatmapGrid from "@/components/prototype/HeatmapGrid";
import PrototypeShell from "@/components/prototype/PrototypeShell";
import { DecisionBadge, RiskBadge } from "@/components/prototype/RiskBadge";
import { heatmapRisks } from "@/data/silvershield-prototype";

export default function RiskHeatmapPage() {
  return (
    <PrototypeShell
      eyebrow="风险热力图"
      title="银发出行重大风险集中度地图"
      subtitle="以发生概率和影响程度为坐标，将证据、责任人、控制措施和决策状态汇聚到同一张治理热力图。"
      conclusion="重大暴露集中在高影响和极高影响区域：心血管事件、急救可达缺口和保险拒赔应优先进入整改排序。"
      rightRail={<DecisionBadge decision="Hold" />}
    >
      <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
        <div>
          <div className="mb-4 rounded-lg border border-white/10 bg-white/[0.04] p-4">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#d6bd7f]">矩阵方法</p>
            <p className="mt-2 text-sm leading-7 text-slate-300">
              概率 × 影响矩阵用于展示风险事件发生概率与影响程度的组合关系；编号与右侧重点风险清单对应，便于管理层快速追踪证据、责任人与控制措施。
            </p>
          </div>
          <HeatmapGrid risks={heatmapRisks} />
        </div>

        <aside className="rounded-lg border border-white/10 bg-[#0b111c]/90 p-4">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#d6bd7f]">重点风险清单</p>
          <div className="mt-4 grid gap-3">
            {heatmapRisks.slice(0, 6).map((risk, index) => (
              <article key={risk.name} className="rounded border border-white/10 bg-white/[0.04] p-3">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-sm font-semibold text-white">
                    <span className="mr-2 font-mono text-[#d6bd7f]">#{index + 1}</span>
                    {risk.name}
                  </h3>
                  <RiskBadge level={risk.level} />
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-300">{risk.control}</p>
              </article>
            ))}
          </div>
        </aside>
      </section>

      <section className="mt-5 grid gap-3 lg:grid-cols-4">
        {[
          ["证据", "每个重大风险项在报告发布前都必须保留来源证据。"],
          ["责任人", "任何风险项都不应缺少明确的运营或治理责任人。"],
          ["控制措施", "控制措施必须表达为可执行的线路、保险或应急动作。"],
          ["决策状态", "统一使用通过、条件通过、暂缓、不通过作为管理层决策语言。"],
        ].map(([label, body]) => (
          <article key={label} className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#d6bd7f]">{label}</p>
            <p className="mt-2 text-sm leading-6 text-slate-300">{body}</p>
          </article>
        ))}
      </section>

      <section className="mt-5 rounded-lg border border-orange-300/25 bg-orange-500/10 p-4">
        <p className="text-sm leading-7 text-orange-50">
          该热力图仅用于演示和内部风险判断，不构成医疗、保险、监管或法律结论。
        </p>
      </section>
    </PrototypeShell>
  );
}
