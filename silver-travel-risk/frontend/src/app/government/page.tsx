import PrototypeShell from "@/components/prototype/PrototypeShell";
import {
  policyPlaceholderDisclaimer,
  policyReferences,
} from "@/data/silvershield-prototype";

const governanceKeywords = [
  "银发经济",
  "医疗韧性",
  "风险治理",
  "跨境养老",
  "健康中国",
  "长寿社会",
  "老龄友好城市",
  "消费者权益保护",
];

export default function GovernmentGovernancePage() {
  return (
    <PrototypeShell
      eyebrow="治理监管"
      title="政策治理与银发出行风险监管视图"
      subtitle="面向政府沟通的展示层页面，服务老龄治理、银发经济试点、医疗韧性、跨境养老和线路级风险治理。"
      conclusion="当前政策引用均为演示占位内容。正式用于公共部门沟通前，必须完成法律复核、来源核验和属地解释。"
    >
      <section className="rounded border border-amber-300/30 bg-amber-300/10 p-4 text-sm leading-6 text-amber-100">
        {policyPlaceholderDisclaimer}
      </section>

      <section className="mt-5 grid gap-3 lg:grid-cols-4">
        {governanceKeywords.map((keyword) => (
          <div key={keyword} className="rounded border border-white/10 bg-white/[0.04] px-4 py-3">
            <p className="font-semibold text-white">{keyword}</p>
          </div>
        ))}
      </section>

      <section className="mt-5 rounded border border-white/10 bg-[#0b111c] p-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#d6bd7f]">政策引用表</p>
            <h3 className="mt-2 text-xl font-semibold text-white">演示治理映射</h3>
          </div>
          <p className="max-w-2xl text-sm leading-6 text-slate-400">
            表格拆分政策主题、引用依据、治理用途、责任人和复核状态，避免把演示材料误用为正式政策解释。
          </p>
        </div>
        <div className="mt-5 overflow-x-auto">
          <table className="min-w-[1180px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-y border-white/10 bg-white/[0.04] text-xs uppercase tracking-wide text-slate-400">
                <th className="px-3 py-3">治理主题</th>
                <th className="px-3 py-3">引用依据</th>
                <th className="px-3 py-3">平台用途</th>
                <th className="px-3 py-3">责任人</th>
                <th className="px-3 py-3">复核状态</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {policyReferences.map((policy) => (
                <tr key={policy.theme} className="align-top">
                  <td className="px-3 py-4 font-semibold text-white">{policy.theme}</td>
                  <td className="px-3 py-4 leading-6 text-slate-300">{policy.reference}</td>
                  <td className="px-3 py-4 leading-6 text-slate-300">{policy.governanceUse}</td>
                  <td className="px-3 py-4 font-mono text-xs text-[#d6bd7f]">{policy.owner}</td>
                  <td className="px-3 py-4">
                    <span className="rounded border border-amber-400/35 bg-amber-400/10 px-2 py-1 text-xs text-amber-100">
                      {policy.reviewStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-5 grid gap-3 xl:grid-cols-4">
        {[
          ["政策依据", "正式交付必须附带来源链接、来源年份、发布主体和经复核的解释口径。"],
          ["治理控制", "线路级审批应连接政策、保险和医疗证据，形成可追溯闸门。"],
          ["公共价值", "平台可支持试点项目、风险分区和年度银发出行治理观察。"],
          ["使用边界", "当前页面不构成法律意见、政府判断或监管申报材料。"],
        ].map(([title, body]) => (
          <article key={title} className="rounded border border-white/10 bg-white/[0.04] p-4">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#d6bd7f]">{title}</p>
            <p className="mt-2 text-sm leading-6 text-slate-300">{body}</p>
          </article>
        ))}
      </section>
    </PrototypeShell>
  );
}
