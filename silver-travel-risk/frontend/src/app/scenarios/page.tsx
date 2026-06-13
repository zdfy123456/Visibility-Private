import { GrowthCard, GrowthSection, GrowthShell, TrustNotice } from "@/components/growth/GrowthLayer";

const scenarios = [
  ["跨境银发旅游", "语言、医疗体系、保险理赔、签证政策和领事升级路径更复杂。", "应急响应延迟、理赔争议、客户投诉和运营方责任暴露。", "识别目的地医疗可达、跨境保险条款和政策变化信号。", "建议调整行程节奏、补充保障确认和升级责任矩阵。", "跨境银发旅游风险报告"],
  ["高龄团队游", "年龄结构、慢病复杂度和行动能力限制会集中放大。", "跌倒、疲劳、医疗事件和服务体验争议。", "识别年龄暴露、步行负荷、换乘密度和休息窗口。", "建议降低强度、设置现场责任人和不可售片段。", "高龄团队游准入评估报告"],
  ["长途医疗可达性风险", "长途交通和偏远目的地会拉长急救半径。", "延误救治、转运费用争议和家属沟通压力。", "识别医院可达、转诊路径、药品连续性和转运保障。", "建议医疗协作确认、应急阈值和证据留存机制。", "医疗可达性风险复核报告"],
  ["保险保障缺口", "保单条款、既往症披露和免责边界与真实线路风险不匹配。", "拒赔、理赔证据不足和运营方残余责任。", "识别条款触发、免责争议、证据要求和残余责任。", "建议完成保障映射、客户确认和保险方书面回复。", "保险保障缺口分析报告"],
  ["突发事件应急联动", "现场、医疗、保险、家属、政府或领事沟通链条分散。", "响应慢、责任不清、证据缺失和舆情风险。", "识别升级阈值、责任人、响应窗口和证据捕获点。", "建议建立应急梯队、桌面推演和复盘机制。", "应急联动架构报告"],
  ["政策变化与签证风险", "政策、签证、公共卫生或当地监管变化会影响出行可执行性。", "行程取消、变更成本、客户争议和合规压力。", "识别政策引用、地区口径、复核状态和影响范围。", "建议保留来源、年度、属地解释和替代方案。", "政策变化风险复核报告"],
];

export default function ScenariosPage() {
  return (
    <GrowthShell
      title="行业场景"
      subtitle="把银发出行风险放回真实业务场景中理解：跨境、高龄、医疗、保险、应急和政策变化都需要不同识别与交付路径。"
      primaryCta="预约场景演示"
      secondaryCta="获取样例报告"
      secondaryHref="/cases"
    >
      <GrowthSection title="六类高频场景" description="每个场景都连接风险描述、典型后果、平台识别方式、建议动作和可交付报告。">
        <div className="grid gap-4 lg:grid-cols-2">
          {scenarios.map(([title, risk, consequence, detect, advice, report], index) => (
            <GrowthCard
              key={title}
              icon={index === 3 ? "risk" : index === 5 ? "policy" : "scenario"}
              title={title}
              description={risk}
              items={[
                `典型后果：${consequence}`,
                `平台如何识别：${detect}`,
                `平台如何建议：${advice}`,
                `可交付报告：${report}`,
              ]}
              href="/book-demo"
              cta="申请类似场景"
            />
          ))}
        </div>
      </GrowthSection>
      <TrustNotice text="场景内容用于展示风险识别与交付结构，不代表对特定目的地、保险产品或政策状态的实时判断。正式项目需接入客户授权数据与可追溯来源。" />
    </GrowthShell>
  );
}
