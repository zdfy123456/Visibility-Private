import {
  ContactHint,
  DemoRequestForm,
  GrowthCard,
  GrowthSection,
  GrowthShell,
} from "@/components/growth/GrowthLayer";

export default function BookDemoPage() {
  return (
    <GrowthShell
      title="预约银发护航产品演示"
      subtitle="告诉我们你的组织类型、关注场景和预计沟通时间，我们会用静态表单演示完整预约流程；当前不连接真实客户关系管理系统或邮件系统。"
      primaryCta="提交预约"
      secondaryCta="查看解决方案"
      secondaryHref="/solutions"
    >
      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <DemoRequestForm />
        <div className="space-y-4">
          <GrowthSection title="演示会包含什么">
            <div className="grid gap-3">
              <GrowthCard icon="scenario" title="场景确认" description="确认企业试点、保险合作、政府项目、投资沟通或其他合作方向。" />
              <GrowthCard icon="report" title="样例报告" description="展示报告中心、风险热力、保险协同和治理监管页面如何支撑成交沟通。" />
              <GrowthCard icon="delivery" title="交付路径" description="说明如何进入核心层完成上传、评估、复核、报告导出和交付留痕。" />
            </div>
          </GrowthSection>
          <ContactHint />
        </div>
      </div>
    </GrowthShell>
  );
}
