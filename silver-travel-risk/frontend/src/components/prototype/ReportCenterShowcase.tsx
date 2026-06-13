import Link from "next/link";
import { Download, FileText, Languages } from "lucide-react";
import PrototypeShell from "@/components/prototype/PrototypeShell";
import { DecisionBadge, RiskBadge } from "@/components/prototype/RiskBadge";
import { reportSections } from "@/data/silvershield-prototype";

const findings = [
  "SRI™ 分数提示当前线路存在严重残余风险，主要由慢病复杂度、医疗可达和保险保障缺口驱动。",
  "风险热力图显示重大暴露集中在高影响医疗事件和保险拒赔场景，需要管理层证据复核。",
  "基准对标支持按目的地成熟度设置准入闸门，不能把所有市场视为同等银发友好线路。",
  "应急联动架构必须在销售放行前完成确认，因为责任人、保险联络和证据留存会直接影响决策可信度。",
];

const roadmap = [
  { phase: "第 1 周", output: "证据接入与 SRI™ 评分卡", owner: "交付负责人" },
  { phase: "第 2 周", output: "风险热力、保险映射与基准复核", owner: "风险与保险负责人" },
  { phase: "第 3 周", output: "治理路线图与应急桌面推演", owner: "运营与医疗负责人" },
  { phase: "第 4 周", output: "管理层报告、决策备忘录与整改复测", owner: "管理层风险委员会" },
];

const exportOptions = [
  { title: "中文报告", body: "适用于客户交付、政府沟通和内部复核。" },
  { title: "英文报告", body: "适用于跨境合作、外方保险或国际伙伴沟通。" },
  { title: "中英双语报告", body: "适用于需要双语审批链和联合评审的项目。" },
];

export default function ReportCenterShowcase() {
  return (
    <PrototypeShell
      eyebrow="报告中心"
      title="咨询式风险报告与交付中心"
      subtitle="统一管理管理摘要、关键发现、SRI™ 评分卡、风险热力图、基准对标、保险协同、治理路线图、应急联动和风险声明。"
      conclusion="报告建议在保险免责、医疗可达和应急响应控制完成证据闭环后，再将线路推进为条件通过。"
      rightRail={<DecisionBadge decision="Conditional Go" />}
    >
      <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
        <article className="rounded border border-white/10 bg-[#0b111c] p-5">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#d6bd7f]">报告预览</p>
          <h3 className="mt-3 text-3xl font-semibold text-white">银发护航管理层风险报告</h3>
          <p className="mt-4 max-w-5xl text-sm leading-7 text-slate-300">
            本报告把线路视为机构级银发出行风险决策，整合 SRI™、风险热力、基准对标、保险协同和应急联动，适用于客户、政府、保险和管理层沟通。
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <RiskBadge level="SEVERE" />
            <DecisionBadge decision="Conditional Go" />
          </div>
        </article>
        <aside className="rounded border border-white/10 bg-white/[0.04] p-5">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#d6bd7f]">风险声明</p>
          <p className="mt-3 text-sm leading-7 text-slate-300">
            当前内容为演示与内部参考，不构成法律意见、医疗建议、保险核保/理赔/精算意见、政府监管判断或投资建议。
          </p>
        </aside>
      </section>

      <section className="mt-5 grid gap-3 xl:grid-cols-[420px_minmax(0,1fr)]">
        <div className="rounded border border-white/10 bg-[#0b111c] p-5">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#d6bd7f]">报告目录</p>
          <div className="mt-4 grid gap-2">
            {reportSections.map((section, index) => (
              <div key={section} className="flex items-center justify-between rounded border border-white/10 bg-white/[0.04] px-3 py-2">
                <span className="text-sm text-slate-200">{section}</span>
                <span className="font-mono text-xs text-slate-500">{String(index + 1).padStart(2, "0")}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded border border-white/10 bg-[#0b111c] p-5">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#d6bd7f]">关键发现</p>
          <div className="mt-4 grid gap-3">
            {findings.map((finding, index) => (
              <article key={finding} className="rounded border border-white/10 bg-white/[0.04] p-4">
                <p className="text-[11px] font-semibold text-[#d6bd7f]">发现 {index + 1}</p>
                <p className="mt-2 text-sm leading-6 text-slate-300">{finding}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-5 rounded border border-white/10 bg-[#0b111c] p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#d6bd7f]">导出流程</p>
            <h3 className="mt-2 text-xl font-semibold text-white">报告导出语言</h3>
          </div>
          <Link
            href="/export-center"
            className="inline-flex min-h-9 items-center gap-2 rounded border border-[#d6bd7f]/40 bg-[#d6bd7f]/10 px-3 py-2 text-sm font-semibold text-[#f4dfad] transition hover:bg-[#d6bd7f]/16 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            进入导出中心
          </Link>
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          {exportOptions.map((option) => (
            <article key={option.title} className="rounded border border-white/10 bg-white/[0.04] p-4">
              <Languages className="h-5 w-5 text-[#d6bd7f]" aria-hidden="true" />
              <h4 className="mt-3 text-base font-semibold text-white">{option.title}</h4>
              <p className="mt-2 text-sm leading-6 text-slate-300">{option.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-5 rounded border border-white/10 bg-[#0b111c] p-5">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#d6bd7f]">交付路线图</p>
        <div className="mt-5 grid gap-3 xl:grid-cols-4">
          {roadmap.map((item) => (
            <article key={item.phase} className="rounded border border-white/10 bg-white/[0.04] p-4">
              <FileText className="h-5 w-5 text-[#d6bd7f]" aria-hidden="true" />
              <p className="mt-3 font-mono text-xs text-[#d6bd7f]">{item.phase}</p>
              <h3 className="mt-3 text-base font-semibold text-white">{item.output}</h3>
              <p className="mt-3 text-sm text-slate-400">责任人：{item.owner}</p>
            </article>
          ))}
        </div>
      </section>
    </PrototypeShell>
  );
}
