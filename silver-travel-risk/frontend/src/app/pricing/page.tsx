import {
  GrowthSection,
  GrowthShell,
  PricingTierCard,
  TrustNotice,
} from "@/components/growth/GrowthLayer";

const tiers = [
  {
    name: "小型试点包",
    price: "¥98,000",
    fit: "适合小型试点、单一客户演示、初步风险评估",
    deliverables: ["基础风险评估模型", "样例报告", "1 套演示看板", "1 次汇报支持"],
    boundaries: ["不包含深度定制", "不包含真实政策库建设", "不包含保险产品设计"],
  },
  {
    name: "企业试点包",
    price: "¥280,000",
    fit: "适合企业客户试点、保险合作验证、政府项目初期试点",
    deliverables: [
      "定制化风险评分模型",
      "客户数据接入",
      "风险热力图",
      "Benchmark 对标",
      "保险缺口分析",
      "管理层报告",
      "项目复盘材料",
    ],
    boundaries: ["需客户确认数据授权", "需约定脱敏与复核责任", "不默认包含完整私有化部署"],
    highlighted: true,
  },
  {
    name: "平台共建包",
    price: "¥680,000+",
    fit: "适合政府试点、大型企业集团、保险机构联合产品、长期数据治理项目",
    deliverables: [
      "完整平台部署",
      "多角色工作台",
      "政策与保险规则库",
      "多期 Benchmark",
      "高级报告系统",
      "咨询式交付",
      "培训与复盘机制",
    ],
    boundaries: ["价格依赖数据源、部署环境和合规范围", "不替代监管、医疗、保险或法律最终判断", "生产安全策略需单独验收"],
  },
];

export default function PricingPage() {
  return (
    <GrowthShell
      title="报价与合作"
      subtitle="银发护航按试点深度、数据接入、复核责任和部署范围提供三档合作路径，帮助客户从样例验证走向真实交付。"
      primaryCta="预约报价沟通"
      secondaryCta="获取样例交付清单"
      secondaryHref="/book-demo"
    >
      <GrowthSection title="三档报价" description="报价不是低价账号订阅，而是围绕风险评估、咨询交付、数据接入和报告产出的项目型合作。">
        <div className="grid gap-5 xl:grid-cols-3">
          {tiers.map((tier) => (
            <PricingTierCard key={tier.price} {...tier} />
          ))}
        </div>
      </GrowthSection>

      <GrowthSection title="合作路径" description="从传播层获客到展示层演示，再进入核心层交付，报价沟通会明确数据、复核和交付边界。">
        <div className="grid gap-3 md:grid-cols-4">
          {["需求确认", "样例演示", "试点评估", "复盘扩展"].map((item, index) => (
            <div key={item} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="font-mono text-xs text-blue-700">0{index + 1}</p>
              <h2 className="mt-2 text-lg font-semibold text-slate-950">{item}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {index === 0
                  ? "明确客户类型、场景、数据状态和复核责任。"
                  : index === 1
                    ? "使用展示层看板和样例报告完成方案沟通。"
                    : index === 2
                      ? "在核心层完成上传、评估、复核和报告导出。"
                      : "沉淀复盘材料，评估是否进入长期合作。"}
              </p>
            </div>
          ))}
        </div>
      </GrowthSection>

      <TrustNotice text="报价页仅说明合作档位和交付边界，实际合同金额、数据范围、合规责任和服务周期需在商务沟通中确认。当前不连接真实支付、客户关系管理系统或合同系统。" />
    </GrowthShell>
  );
}
