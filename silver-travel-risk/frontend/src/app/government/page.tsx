import BenchmarkTable from "@/components/BenchmarkTable";
import ComplianceStatusBadge from "@/components/common/ComplianceStatusBadge";
import DataStatusBadge from "@/components/common/DataStatusBadge";
import SourceDisclosurePanel from "@/components/common/SourceDisclosurePanel";
import JourneyLifecycleMap from "@/components/JourneyLifecycleMap";
import RiskHeatmap from "@/components/RiskHeatmap";
import { governmentPolicies, policyReviewLabels } from "@/data/government-policies";
import type { PolicyReviewStatus } from "@/data/government-policies";
import type { ComplianceStatus } from "@/lib/data-status";
import { buildBenchmarking } from "@/lib/benchmark";
import { buildSRIProfile } from "@/lib/sri";

const profile = buildSRIProfile({
  riskLevel: "风险可控",
  overallScore: 53,
  dimensionScores: { physical: 55, medical: 49, dignity: 41, liability: 57, experience: 33 },
  totalDays: 5,
  coverageGapCount: 3,
});

const policyMetrics = [
  { label: "纳入监管线路", value: "128", helper: "首批适老旅游产品池" },
  { label: "高风险整改率", value: "76%", helper: "整改闭环与复测通过" },
  { label: "应急披露完整度", value: "82%", helper: "医疗、保险、转运证据" },
  { label: "试点周期", value: "180天", helper: "三阶段监管沙盒" },
];

const policyBackground = [
  {
    title: "国内治理要求",
    body: "围绕老年友好型出行、旅游安全生产、消费者权益保护和突发事件响应，形成线路准入、过程监测、责任留痕和复盘整改四类监管抓手。",
  },
  {
    title: "国际参照框架",
    body: "参考日本、新加坡等成熟市场的医疗可达性、无障碍通行、保险成熟度和目的地应急响应指标，建立可比较的目的地成熟度基线。",
  },
  {
    title: "本地试点边界",
    body: "首期以银发跟团、跨省休闲线和高强度观光线为对象，先做风险分层和信息披露，再逐步接入行业信用和保险协同。",
  },
];

const policyReferences = [
  {
    id: "PR-01",
    name: "《积极应对人口老龄化国家战略》",
    issuer: "中国 / 国家战略",
    scope: "老年服务体系、风险保障和适老公共服务",
    relation: "要求完善老年服务供给、风险保障机制和跨部门协同治理。",
    impact: "评估模型纳入出行风险识别、分级管理、服务适配和整改闭环。",
    action: "建立银发线路准入清单、P0 风险预警和监管抽样复测机制。",
  },
  {
    id: "PR-02",
    name: "《健康中国行动》",
    issuer: "中国 / 公共健康政策",
    scope: "老年健康管理、慢病管理和公共健康服务",
    relation: "强调老年健康维护、慢病风险管理和健康服务可及性。",
    impact: "模型应纳入慢病、行动能力、旅途医疗可及性和应急响应指标。",
    action: "统一健康披露口径，要求高风险线路完成医疗可达性证据归档。",
  },
  {
    id: "PR-03",
    name: "Japan Long-Term Care Insurance System",
    issuer: "日本 / 养老护理制度",
    scope: "长期护理、失能风险分层和连续照护服务",
    relation: "提供老龄社会护理等级、失能风险和服务连续性参考。",
    impact: "目的地成熟度应关注护理支持、行动能力适配和照护中断风险。",
    action: "在 benchmark 中设置护理连续性、无障碍通行和医疗衔接指标。",
  },
  {
    id: "PR-04",
    name: "Singapore Action Plan for Successful Ageing",
    issuer: "新加坡 / 跨部门行动计划",
    scope: "active ageing、社区支持和跨部门协作",
    relation: "强调政府、社区、医疗和商业机构共同支持积极老龄化。",
    impact: "监管框架可映射政府、保险、旅行社、医疗救援和数据治理责任。",
    action: "建立部门责任矩阵，明确售前披露、行中响应和复盘留痕节点。",
  },
  {
    id: "PR-05",
    name: "Travel Insurance / Medical Evacuation Policy Practice",
    issuer: "国际通用 / 保险与救援实践",
    scope: "医疗转运、紧急救援、免责条款和既往症风险",
    relation: "涉及高额医疗转运、跨境救援、除外责任和理赔证据链。",
    impact: "保险模块覆盖承保缺口、免责风险、既往症和跨境医疗转运能力。",
    action: "要求高龄、高海拔、偏远目的地线路强制核验保单责任和转运额度。",
  },
];

const regulatoryActors = [
  { name: "政府监管", focus: "准入口径、抽样复测、行业信用" },
  { name: "保险承保", focus: "责任边界、免责条款、转运额度" },
  { name: "旅行社执行", focus: "健康披露、线路整改、证据归档" },
  { name: "医疗救援", focus: "目的地医疗、转运链路、应急响应" },
  { name: "数据治理", focus: "指标口径、隐私保护、审计留痕" },
];

const governanceLayers = [
  { tier: "监管牵头", owner: "文旅主管部门", responsibility: "指标口径、试点规则、跨部门协调" },
  { tier: "行业执行", owner: "旅行社 / 平台", responsibility: "线路准入、健康披露、证据归档" },
  { tier: "专业协同", owner: "医疗 / 保险 / 应急服务商", responsibility: "承保边界、转运路径、应急响应" },
  { tier: "公众反馈", owner: "游客与家属", responsibility: "投诉线索、体验反馈、复测确认" },
];

const methodology = [
  "数据来源：行程文本、服务商披露、目的地医疗/交通/保险成熟度和历史整改记录。",
  "统计方法：规则引擎评分为主，SRI 分层、按日热力图和跨市场 benchmark 为辅助解释。",
  "监管口径：以线路准入、售前披露、行中响应、理赔留痕和复盘整改五个阶段归档。",
];

const recommendations = [
  { priority: "P0", title: "高风险线路准入前置", owner: "文旅主管部门", due: "30 天" },
  { priority: "P1", title: "医疗与保险披露模板统一", owner: "旅行社协会", due: "60 天" },
  { priority: "P1", title: "目的地成熟度分级公示", owner: "试点城市", due: "90 天" },
  { priority: "P2", title: "复测结果纳入行业信用", owner: "监管与平台", due: "180 天" },
];

const pilotRoadmap = [
  { phase: "阶段一", title: "监管口径固化", window: "0-60 天", result: "完成指标、模板和试点线路池" },
  { phase: "阶段二", title: "行业试运行", window: "61-120 天", result: "完成准入审核、整改闭环和抽样复测" },
  { phase: "阶段三", title: "区域推广", window: "121-180 天", result: "形成白皮书、基准库和年度监管建议" },
];

export default function GovernmentDashboardPage() {
  return (
    <div className="space-y-6 bg-slate-50 text-slate-950">
      {/* 封面：静态政策白皮书门面，数据为 Phase 5 商业包装示意。 */}
      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="grid gap-0 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="p-6 sm:p-8">
            <p className="text-xs font-semibold tracking-[0.22em] text-slate-500">
              POLICY WHITE PAPER / PILOT VERSION
            </p>
            <h1 className="mt-5 max-w-4xl text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-5xl">
              银发旅游风险治理白皮书
            </h1>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600">
              面向文旅监管、行业协会和目的地治理的适老旅游风险监测框架。页面以规则引擎、
              SRI 风险指数、国家成熟度基准和生命周期治理为核心证据链。当前政策解释用于受控演示，
              不构成法律意见或政府监管判断。
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <DataStatusBadge status="third_party_source" size="md" />
              <DataStatusBadge status="internal_reference" size="md" />
              <DataStatusBadge status="legal_review_required" size="md" />
            </div>
            <div className="mt-7 grid gap-3 sm:grid-cols-4">
              {policyMetrics.map((item) => (
                <Metric key={item.label} {...item} />
              ))}
            </div>
          </div>
          <aside className="border-t border-slate-200 bg-slate-950 p-6 text-white sm:p-8 lg:border-l lg:border-t-0">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#d6bd7f]">
              EXECUTIVE SUMMARY
            </p>
            <ul className="mt-5 space-y-4 text-sm leading-6 text-slate-300">
              <li>政策目标：把银发旅游线路从事后投诉治理转为事前准入和过程监测。</li>
              <li>治理对象：旅行社、目的地服务商、保险和应急协同方。</li>
              <li>关键指标：SRI 总分、按日峰值、保险披露、医疗可达、整改闭环。</li>
            </ul>
          </aside>
        </div>
      </section>

      <SourceDisclosurePanel
        title="法务/合规复核状态"
        body="本模块不构成法律意见、政策解释结论或政府监管判断。政策解释需以主管机关原文、专业法务意见和项目正式复核记录为准；商业演示数据可能包含 internal reference。"
        dataStatuses={["third_party_source", "internal_reference"]}
        complianceStatuses={["pending_legal_review", "pending_compliance_review"]}
        items={[
          "正式交付前需法务/合规复核，不得把内部解读包装成权威政策结论。",
          "官方 URL 仅表示存在来源入口，不表示本页面解释已完成法务或监管确认。",
          "跨境政策参考需补原文、翻译、发布日期、发布机关和引用段落。",
        ]}
      />

      {/* 政策背景：静态法规摘要，用于白皮书正文层。 */}
      <section className="grid gap-4 lg:grid-cols-3">
        {policyBackground.map((item) => (
          <article key={item.title} className="rounded-lg border border-slate-200 bg-white p-5">
            <p className="text-xs font-semibold tracking-[0.16em] text-slate-500">政策背景</p>
            <h2 className="mt-3 text-lg font-semibold text-slate-950">{item.title}</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">{item.body}</p>
          </article>
        ))}
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-slate-500">
              POLICY SOURCE & REVIEW REGISTER
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">政策来源与合规复核状态</h2>
          </div>
          <p className="max-w-2xl text-sm leading-6 text-slate-600">
            将官方来源、内部解读、待法务复核和后续动作拆开呈现，避免把商业包装内容误读为正式法律意见。
          </p>
        </div>
        <div className="mt-5 overflow-x-auto">
          <table className="min-w-[1560px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-y border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="px-3 py-3">政策标题</th>
                <th className="px-3 py-3">发布机关</th>
                <th className="px-3 py-3">发布日期</th>
                <th className="px-3 py-3">生效日期</th>
                <th className="px-3 py-3">适用地区</th>
                <th className="px-3 py-3">适用范围</th>
                <th className="px-3 py-3">适用性说明</th>
                <th className="px-3 py-3">官方来源</th>
                <th className="px-3 py-3">法务复核</th>
                <th className="px-3 py-3">合规复核</th>
                <th className="px-3 py-3">风险说明</th>
                <th className="px-3 py-3">数据状态</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {governmentPolicies.map((policy) => (
                <tr key={policy.id} className="align-top">
                  <td className="px-3 py-3 font-semibold leading-6 text-slate-950">
                    {policy.officialSourceUrl ? (
                      <a className="underline decoration-slate-300 underline-offset-4" href={policy.officialSourceUrl}>
                        {policy.policyTitle}
                      </a>
                    ) : (
                      <span>{policy.policyTitle}</span>
                    )}
                  </td>
                  <td className="px-3 py-3 text-slate-700">{policy.issuingAuthority}</td>
                  <td className="px-3 py-3 font-mono text-xs text-slate-600">{policy.publicationDate}</td>
                  <td className="px-3 py-3 font-mono text-xs text-slate-600">{policy.effectiveDate}</td>
                  <td className="px-3 py-3 text-slate-700">{policy.jurisdiction}</td>
                  <td className="px-3 py-3 leading-6 text-slate-600">{policy.applicableScope}</td>
                  <td className="px-3 py-3 leading-6 text-slate-600">{policy.applicability}</td>
                  <td className="px-3 py-3 leading-6 text-slate-600">
                    {policy.officialSourceUrl ? (
                      <a
                        className="text-emerald-700 underline decoration-emerald-200 underline-offset-4"
                        href={policy.officialSourceUrl}
                      >
                        已补官方来源
                      </a>
                    ) : (
                      <span className="text-amber-700">
                        {policy.officialSourceStatus === "internal_reference_only"
                          ? "内部参考，待接入正式文件"
                          : "待补具体官方文件 URL"}
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-3">
                    <ComplianceStatusBadge status={legalStatusFor(policy.legalReviewStatus)} />
                    <span className="mt-1 block text-xs text-slate-500">
                      {policyReviewLabels[policy.reviewStatus]}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <ComplianceStatusBadge status={policy.complianceReviewStatus} />
                  </td>
                  <td className="px-3 py-3 leading-6 text-slate-600">{policy.riskNote}</td>
                  <td className="px-3 py-3">
                    <DataStatusBadge status={policy.dataStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 政策法规引用表：白皮书依据层，mock data 用于展示政策适配口径。 */}
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-slate-500">
              REGULATORY & POLICY REFERENCE FRAMEWORK
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">政策法规与监管依据</h2>
          </div>
          <p className="max-w-2xl text-sm leading-6 text-slate-600">
            渲染方式：白皮书式引用表；示意数据用于定义评估模型与政策依据的映射关系，
            正式交付前应由法务和监管专家复核来源。
          </p>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="min-w-[1180px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-y border-slate-300 bg-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-600">
                <th className="w-20 px-3 py-3">编号</th>
                <th className="w-56 px-3 py-3">政策/法规名称</th>
                <th className="w-40 px-3 py-3">发布地区/机构</th>
                <th className="w-56 px-3 py-3">适用范围</th>
                <th className="w-64 px-3 py-3">与银发旅行风险评估的关系</th>
                <th className="w-64 px-3 py-3">对本评估模型的影响</th>
                <th className="w-64 px-3 py-3">建议落地动作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {policyReferences.map((item) => (
                <tr key={item.id} className="align-top">
                  <td className="px-3 py-4 font-mono text-xs font-semibold text-slate-500">{item.id}</td>
                  <td className="px-3 py-4 font-semibold leading-6 text-slate-950">{item.name}</td>
                  <td className="px-3 py-4 text-slate-700">{item.issuer}</td>
                  <td className="px-3 py-4 leading-6 text-slate-600">{item.scope}</td>
                  <td className="px-3 py-4 leading-6 text-slate-600">{item.relation}</td>
                  <td className="px-3 py-4 leading-6 text-slate-600">{item.impact}</td>
                  <td className="px-3 py-4 leading-6 text-slate-600">{item.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-5 grid gap-4 xl:grid-cols-[0.85fr_1.15fr]">
          <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold tracking-[0.16em] text-slate-500">政策适配结论</p>
            <p className="mt-3 text-sm leading-7 text-slate-700">
              本评估模型可作为监管沙盒的线路准入和复测工具：以政策要求定义责任边界，以规则引擎输出量化证据，
              以保险和医疗救援模块补足高龄客群的实际保障缺口。
            </p>
            <p className="mt-3 text-xs leading-5 text-slate-500">
              注：以上引用为 Phase 5 商业包装示意口径，不构成法律意见；正式白皮书需补充条文编号、发布日期和主管部门原文链接。
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-5">
            {regulatoryActors.map((actor, index) => (
              <article key={actor.name} className="rounded-md border border-slate-200 bg-white p-4">
                <p className="font-mono text-xs text-slate-500">F{index + 1}</p>
                <h3 className="mt-3 text-sm font-semibold text-slate-950">{actor.name}</h3>
                <p className="mt-2 text-xs leading-5 text-slate-600">{actor.focus}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 监管框架：以层级表表达责任方，便于截图和后续替换真实数据。 */}
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-slate-500">GOVERNANCE MODEL</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">监管框架与责任分层</h2>
          </div>
          <p className="max-w-xl text-sm leading-6 text-slate-600">
            渲染方式：CSS grid 层级图；后续可接入真实部门、机构和服务商主数据。
          </p>
        </div>
        <div className="mt-6 grid gap-3 lg:grid-cols-4">
          {governanceLayers.map((item, index) => (
            <article key={item.tier} className="rounded-md border border-slate-200 bg-slate-50 p-4">
              <div className="font-mono text-xs text-slate-500">L{index + 1}</div>
              <h3 className="mt-3 text-base font-semibold text-slate-950">{item.tier}</h3>
              <p className="mt-1 text-sm text-slate-700">{item.owner}</p>
              <p className="mt-4 min-h-16 text-xs leading-6 text-slate-500">{item.responsibility}</p>
            </article>
          ))}
        </div>
      </section>

      {/* 指标口径：文档式说明，避免把展示分数误认为实时监管结论。 */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="text-2xl font-semibold text-slate-950">指标口径与数据来源</h2>
        <div className="mt-4 grid gap-3 lg:grid-cols-3">
          {methodology.map((item) => (
            <p key={item} className="rounded-md border-l-4 border-slate-900 bg-slate-50 p-4 text-sm leading-7 text-slate-700">
              {item}
            </p>
          ))}
        </div>
      </section>

      {/* 风险热力图：复用现有 SRI 可视化组件。 */}
      <RiskHeatmap profile={profile} />

      <div className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        {/* Benchmark：复用国家成熟度组件，当前使用静态 JSON benchmark 数据。 */}
        <BenchmarkTable benchmarking={buildBenchmarking({ sortBy: "average_readiness" })} />
        {/* 生命周期：复用现有组件展示试点治理闭环。 */}
        <JourneyLifecycleMap profile={profile} />
      </div>

      <section className="grid gap-5 xl:grid-cols-[1fr_1fr]">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="text-2xl font-semibold text-slate-950">治理建议与优先级</h2>
          <div className="mt-5 divide-y divide-slate-200">
            {recommendations.map((item) => (
              <div key={item.title} className="grid gap-3 py-4 sm:grid-cols-[72px_1fr_120px]">
                <span className="font-mono text-sm font-semibold text-slate-950">{item.priority}</span>
                <div>
                  <p className="text-sm font-semibold text-slate-950">{item.title}</p>
                  <p className="mt-1 text-xs text-slate-500">责任方：{item.owner}</p>
                </div>
                <p className="text-xs font-medium text-slate-500">期限：{item.due}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="text-2xl font-semibold text-slate-950">试点路径与里程碑</h2>
          <div className="mt-5 space-y-4">
            {pilotRoadmap.map((item) => (
              <article key={item.phase} className="rounded-md border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-slate-950">{item.phase}：{item.title}</p>
                  <span className="rounded bg-slate-950 px-2 py-1 text-xs font-semibold text-white">
                    {item.window}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-600">{item.result}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function Metric({ label, value, helper }: { label: string; value: string; helper: string }) {
  return (
    <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-950">{value}</p>
      <p className="mt-1 text-xs leading-5 text-slate-500">{helper}</p>
    </div>
  );
}

function legalStatusFor(status: PolicyReviewStatus): ComplianceStatus {
  if (status === "legal_reviewed") return "compliance_reviewed";
  if (status === "internal_reviewed") return "internal_reviewed";
  return "pending_legal_review";
}
