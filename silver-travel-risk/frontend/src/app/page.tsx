import Link from "next/link";
import {
  GrowthCard,
  GrowthSection,
  GrowthShell,
  MethodologySection,
  MiniMetric,
  TrustNotice,
} from "@/components/growth/GrowthLayer";
import { Button } from "@/components/ui/button";

const problems = [
  ["高龄出行增长", "银发客群出行需求增长，但风险识别仍依赖经验和人工判断。"],
  ["目的地风险复杂", "跨境、长途、医疗可达、天气与交通条件会叠加放大暴露。"],
  ["保险责任不清", "既往症、免责条款、理赔证据和运营方责任经常没有前置确认。"],
  ["应急响应割裂", "现场、医疗、保险、政府或领事升级之间缺少统一责任链。"],
  ["政策合规压力提升", "银发经济、跨境养老、消费者权益和安全治理要求持续提高。"],
];

const capabilities = [
  ["风险评估", "以规则引擎和五维模型输出可解释风险等级。", "/assess/demo"],
  ["基准对标", "比较目的地医疗、无障碍、应急和政策成熟度。", "/benchmark"],
  ["保险协同", "识别保障缺口、免责争议和运营方残余责任。", "/insurance"],
  ["治理监管", "把政策复核、责任矩阵和试点价值转化为沟通材料。", "/government"],
  ["报告交付", "生成适合客户、政府、保险和管理层沟通的报告中心。", "/report-center"],
];

export default function HomePage() {
  return (
    <GrowthShell
      eyebrow="银发护航 · 银发出行风险智能平台"
      title="银发出行风险，不该只靠经验判断"
      subtitle="银发护航为企业、保险机构和公共部门提供银发出行风险识别、保障缺口分析、政策复核与报告交付能力。"
      primaryCta="预约演示"
      primaryHref="/book-demo"
      secondaryCta="获取样例报告"
      secondaryHref="/report-center"
      visual
    >
      <GrowthSection
        eyebrow="问题定义"
        title="银发出行正在从服务问题变成机构级风险问题"
        description="当高龄客群、跨区域目的地、保险责任和公共治理交织在一起，传统经验判断很难支撑可复核、可交付、可追责的决策。"
      >
        <div className="grid gap-3 md:grid-cols-5">
          {problems.map(([title, body]) => (
            <div key={title} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <h3 className="text-base font-semibold text-slate-950">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
            </div>
          ))}
        </div>
      </GrowthSection>

      <GrowthSection
        eyebrow="产品能力"
        title="从风险识别到报告交付"
        description="传播层帮助客户理解问题，展示层承接成交演示，核心层完成真实上传、评估、复核和导出。"
      >
        <div className="grid gap-4 lg:grid-cols-5">
          {capabilities.map(([title, body, href], index) => (
            <GrowthCard
              key={title}
              icon={index === 1 ? "benchmark" : index === 2 ? "risk" : index === 3 ? "policy" : index === 4 ? "report" : "risk"}
              title={title}
              description={body}
              href={href}
              cta="查看能力"
            />
          ))}
        </div>
      </GrowthSection>

      <GrowthSection eyebrow="三层体系" title="传播、演示、交付三层协同">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ["核心层：真实交付", "面向上传、评估、复核、导出和任务流转的产品工作台。", "/workspace"],
            ["展示层：客户演示", "面向政府、保险、投资人与客户的高端成交展示界面。", "/executive-dashboard"],
            ["传播层：获客转化", "面向外部获客、行业权威塑造和预约转化的官网入口。", "/book-demo"],
          ].map(([title, body, href]) => (
            <GrowthCard key={title} icon="delivery" title={title} description={body} href={href} cta="进入页面" />
          ))}
        </div>
      </GrowthSection>

      <MethodologySection />

      <GrowthSection eyebrow="适用对象" title="为多类机构输出不同叙事">
        <div className="grid gap-3 md:grid-cols-5">
          {[
            ["出行服务商", "线路准入、产品复核、客诉与责任风险控制。"],
            ["保险机构", "保障缺口、免责争议、理赔证据和协同流程。"],
            ["政府 / 园区", "试点治理、风险监管、政策复核和公共服务价值。"],
            ["企业客户", "员工、客户或会员银发出行项目的风控和交付。"],
            ["投资机构", "市场空间、标准化能力和商业化路径判断。"],
          ].map(([title, body]) => (
            <MiniMetric key={title} value={title} label={body} />
          ))}
        </div>
      </GrowthSection>

      <TrustNotice />

      <section className="rounded-lg border border-blue-200 bg-blue-50 p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-slate-950">准备把风险问题讲清楚？</h2>
            <p className="mt-2 text-sm leading-7 text-slate-700">
              从首页进入解决方案、行业场景、洞察和案例，再通过预约演示进入展示层与核心层交付。
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild className="bg-blue-700 hover:bg-blue-800">
              <Link href="/book-demo">预约产品演示</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/report-center">获取样例报告</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/solutions">查看解决方案</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/pricing">了解报价合作</Link>
            </Button>
          </div>
        </div>
      </section>
    </GrowthShell>
  );
}
