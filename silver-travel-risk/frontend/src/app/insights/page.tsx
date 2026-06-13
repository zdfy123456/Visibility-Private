import {
  GrowthCard,
  GrowthSection,
  GrowthShell,
  InsightBadge,
  TrustNotice,
} from "@/components/growth/GrowthLayer";

const insights = [
  ["银发出行风险新范式", "从经验判断转向规则评估、责任链和报告交付。", "行业洞察", "待正式发布"],
  ["银发目的地成熟度专题", "围绕医疗可达、无障碍、应急响应和政策成熟度建立基准对标。", "Benchmark 研究专题", "内部参考"],
  ["保险保障缺口趋势", "既往症披露、免责争议和证据留存正在成为银发出行合作关键议题。", "风险趋势文章", "演示样例"],
  ["政策治理与试点路径", "银发经济、文旅安全和康养试点需要可复核的风险评估工具。", "政策解读文章", "待正式发布"],
];

export default function InsightsPage() {
  return (
    <GrowthShell
      title="洞察与白皮书"
      subtitle="传播层通过洞察、白皮书样例、Benchmark 专题和政策解读建立行业权威，但当前未伪装为真实已发布研究成果。"
      primaryCta="获取完整报告"
      secondaryCta="预约解读会"
      secondaryHref="/book-demo"
    >
      <GrowthSection title="行业洞察列表" description="当前内容为演示样例、内部参考或待正式发布主题，用于说明银发护航的研究方向和交付结构。">
        <div className="grid gap-4 lg:grid-cols-2">
          {insights.map(([title, body, type, status], index) => (
            <article key={title} className="rounded-lg border border-slate-200 bg-slate-50 p-5">
              <div className="flex flex-wrap gap-2">
                <InsightBadge>{type}</InsightBadge>
                <span className="rounded-md border border-amber-200 bg-amber-50 px-2 py-1 text-xs font-medium text-amber-800">
                  {status}
                </span>
              </div>
              <h2 className="mt-4 text-xl font-semibold text-slate-950">{title}</h2>
              <p className="mt-2 text-sm leading-7 text-slate-600">{body}</p>
              <div className="mt-5 rounded-md border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-600">
                可延展为客户解读会、样例报告、专题页或试点研究框架。当前主题编号：0{index + 1}。
              </div>
            </article>
          ))}
        </div>
      </GrowthSection>

      <GrowthSection title="白皮书下载入口" description="当前仅提供白皮书结构样例，不提供真实下载文件。正式发布前需完成来源核验、法务复核和对外发布审批。">
        <div className="grid gap-4 md:grid-cols-3">
          <GrowthCard icon="report" title="白皮书样例" description="银发出行风险识别与报告交付框架。" items={["演示样例", "待正式发布", "不构成行业标准"]} href="/book-demo" cta="获取样例报告" />
          <GrowthCard icon="benchmark" title="Benchmark 专题" description="目的地成熟度与服务能力对标方法。" items={["内部参考", "需补来源年份", "需补指标口径"]} href="/benchmark" cta="查看基准对标" />
          <GrowthCard icon="policy" title="政策解读文章" description="银发经济、文旅安全与试点治理方向。" items={["待正式发布", "需法务复核", "需属地解释"]} href="/government" cta="查看治理监管" />
        </div>
      </GrowthSection>

      <TrustNotice text="洞察与白皮书页面不伪装真实研究成果。所有演示样例、内部参考和待正式发布内容均需在正式对外前补齐来源、年份、作者、复核状态和使用边界。" />
    </GrowthShell>
  );
}
