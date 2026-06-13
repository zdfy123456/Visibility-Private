import Link from "next/link";
import {
  GrowthCard,
  GrowthSection,
  GrowthShell,
  TrustNotice,
} from "@/components/growth/GrowthLayer";
import { Button } from "@/components/ui/button";

const solutions = [
  {
    title: "企业出行风险管理",
    pain: "企业客户、会员或员工银发出行项目缺少前置风险准入和交付复核。",
    approach: "建立行程数据上传、风险分级、任务复核和报告交付流程。",
    deliverables: "风险评估报告、管理层摘要、整改清单、复核记录。",
    fit: "企业客户、康养机构、会员服务平台。",
    pilot: "先选 3-5 条行程做脱敏评估，再进入小规模试点。",
  },
  {
    title: "保险协同与保障缺口",
    pain: "既往症、免责条款、理赔证据和运营方残余责任没有提前对齐。",
    approach: "把行程风险映射到保障触发、免责争议、证据留存和协同流程。",
    deliverables: "保障缺口分析、保险协同矩阵、理赔证据清单。",
    fit: "保险机构、经纪渠道、旅行社保险合作团队。",
    pilot: "从样例线路和条款映射开始，逐步接入真实保单文本。",
  },
  {
    title: "政府治理与试点",
    pain: "银发经济、跨境养老和公共出行治理缺少可讲述、可复核的试点工具。",
    approach: "围绕政策复核、风险监管、应急联动和试点价值建立沟通材料。",
    deliverables: "治理监管视图、政策复核表、试点评估报告。",
    fit: "地方政府、园区、文旅部门、康养试点项目。",
    pilot: "选择一个目的地或园区场景，完成试点指标和报告样例。",
  },
  {
    title: "银发旅游运营风控",
    pain: "产品经理和计调往往靠经验判断高龄团队风险，难以形成可复制标准。",
    approach: "把体力、医疗、尊严、责任、体验五维风险转化为线路准入规则。",
    deliverables: "线路风险热力图、不可售片段、改进建议、交付报告。",
    fit: "旅行社、目的地运营商、银发旅游平台。",
    pilot: "从高龄团队游和跨境团两个典型场景开始验证。",
  },
];

export default function SolutionsPage() {
  return (
    <GrowthShell
      title="面向银发出行风险的分层解决方案"
      subtitle="针对企业、保险、政府和旅游运营四类客户，银发护航提供从试点评估到报告交付的可落地方案。"
      primaryCta="预约方案沟通"
      secondaryCta="查看行业场景"
      secondaryHref="/scenarios"
    >
      <GrowthSection title="四类方案" description="每类方案都明确痛点、解决方式、交付物、适用客户和试点路径，避免只停留在概念展示。">
        <div className="grid gap-4 lg:grid-cols-2">
          {solutions.map((item, index) => (
            <GrowthCard
              key={item.title}
              icon={index === 1 ? "risk" : index === 2 ? "policy" : index === 3 ? "scenario" : "delivery"}
              title={item.title}
              description={item.pain}
              items={[
                `解决方式：${item.approach}`,
                `交付物：${item.deliverables}`,
                `适用客户：${item.fit}`,
                `试点路径：${item.pilot}`,
              ]}
              href="/book-demo"
              cta="预约方案沟通"
            />
          ))}
        </div>
      </GrowthSection>
      <section className="rounded-lg border border-blue-200 bg-blue-50 p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-950">继续推进方案沟通</h2>
            <p className="mt-2 text-sm leading-6 text-slate-700">
              从方案页进入行业场景、预约沟通或报价合作，形成完整转化路径。
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild className="bg-blue-700 hover:bg-blue-800">
              <Link href="/book-demo">预约方案沟通</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/scenarios">查看行业场景</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/pricing">查看报价</Link>
            </Button>
          </div>
        </div>
      </section>
      <TrustNotice text="解决方案页面展示的是可执行试点路径和交付边界，不代表已完成真实客户部署。涉及政策、保险、医疗或法律解释的内容，正式交付前必须复核。" />
    </GrowthShell>
  );
}
