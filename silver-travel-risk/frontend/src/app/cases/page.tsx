import { GrowthCard, GrowthSection, GrowthShell, TrustNotice } from "@/components/growth/GrowthLayer";

const cases = [
  {
    title: "跨境银发团风险评估样例",
    tag: "脱敏样例",
    before: "行程节奏、医疗可达和保险保障缺口未在售前被充分说明。",
    after: "形成风险热力图、保障缺口清单和管理层报告样例。",
    result: ["识别高影响医疗事件", "发现既往症免责争议", "补充应急升级责任"],
  },
  {
    title: "保险合作验证演示案例",
    tag: "演示案例",
    before: "保险方难以快速判断线路风险与保障触发关系。",
    after: "用保障匹配矩阵拆解触发场景、证据要求和残余责任。",
    result: ["输出保障缺口发现", "形成理赔证据清单", "沉淀协同流程"],
  },
  {
    title: "政府试点沟通内部参考",
    tag: "内部参考",
    before: "试点沟通缺少政策复核、治理价值和应急联动表达。",
    after: "用治理监管视图呈现政策引用、责任人和复核状态。",
    result: ["政策复核成果", "试点指标框架", "治理价值叙事"],
  },
];

export default function CasesPage() {
  return (
    <GrowthShell
      title="案例与成果"
      subtitle="当前页面展示脱敏样例、演示案例和内部参考，帮助客户理解交付前后变化；不暗示已有真实客户背书。"
      primaryCta="申请类似方案"
      secondaryCta="查看报价合作"
      secondaryHref="/pricing"
    >
      <GrowthSection title="试点案例与客户场景" description="所有案例均明确标记来源状态，聚焦风险识别、保险缺口、政策复核和样例报告路径。">
        <div className="grid gap-4 lg:grid-cols-3">
          {cases.map((item, index) => (
            <article key={item.title} className="rounded-lg border border-slate-200 bg-slate-50 p-5">
              <span className="rounded-md border border-amber-200 bg-amber-50 px-2 py-1 text-xs font-medium text-amber-800">
                {item.tag}
              </span>
              <h2 className="mt-4 text-xl font-semibold text-slate-950">{item.title}</h2>
              <div className="mt-4 grid gap-3 text-sm leading-6">
                <div className="rounded-md border border-slate-200 bg-white p-3">
                  <p className="font-semibold text-slate-950">交付前</p>
                  <p className="mt-1 text-slate-600">{item.before}</p>
                </div>
                <div className="rounded-md border border-blue-200 bg-blue-50 p-3">
                  <p className="font-semibold text-slate-950">交付后</p>
                  <p className="mt-1 text-slate-700">{item.after}</p>
                </div>
              </div>
              <ul className="mt-4 space-y-2 text-sm leading-6 text-slate-700">
                {item.result.map((result) => (
                  <li key={result}>· {result}</li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-slate-500">样例编号：CASE-0{index + 1}</p>
            </article>
          ))}
        </div>
      </GrowthSection>

      <GrowthSection title="样例报告截图入口" description="正式截图归档由展示层和核心层验收产物承接，传播层只提供跳转入口。">
        <div className="grid gap-4 md:grid-cols-3">
          <GrowthCard icon="report" title="管理层报告样例" description="查看报告目录、关键发现、导出语言和交付路线图。" href="/report-center" cta="查看报告中心" />
          <GrowthCard icon="benchmark" title="风险识别成果" description="进入风险热力图了解重大风险集中度和证据要求。" href="/risk-heatmap" cta="查看风险热力" />
          <GrowthCard icon="risk" title="保险缺口发现" description="查看保障匹配、免责争议和运营方残余责任。" href="/insurance" cta="查看保险协同" />
        </div>
      </GrowthSection>

      <TrustNotice text="案例页不包含真实客户名称、真实客户数据或真实背书。所有案例均为脱敏样例、演示案例或内部参考，正式对外使用前需获得客户授权和合规复核。" />
    </GrowthShell>
  );
}
