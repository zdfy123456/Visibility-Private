import type { DemoScript } from "./demoCommandTypes";

export const demoScripts: DemoScript[] = [
  {
    personaId: "travel-platform",
    openingLine: {
      cn: "这套系统可以帮助平台在客户出行前识别银发旅行风险，提升服务分层、行程审查、保险合作和客户信任。",
      en: "This system helps travel platforms identify senior travel risks before departure and improve service segmentation, itinerary review, insurance partnership, and customer trust.",
    },
    valueFraming: {
      cn: "我们把风险评分、五维裁判、报告、客户材料和销售资产串成平台可执行的试点路径。",
      en: "We connect scoring, five-dimension judgment, reports, client materials, and sales assets into an executable pilot path for platforms.",
    },
    riskBoundary: {
      cn: "演示数据不等于正式评估，真实行程需要脱敏、规则复核和人工确认。",
      en: "Demo data is not formal assessment. Real itineraries require anonymization, rule review, and human confirmation.",
    },
    pilotClose: {
      cn: "建议从 3-5 条脱敏行程开始，验证行程审查、服务分层和客户沟通价值。",
      en: "Start with 3-5 anonymized itineraries to validate review, service segmentation, and customer communication value.",
    },
  },
  {
    personaId: "insurance-company",
    openingLine: {
      cn: "我们不是直接给出保险核保结论，而是帮助保险公司在银发旅行场景下更早识别风险、理解风险维度、形成试点样本，并把结果转化成内部可讨论的风控材料。",
      en: "We are not producing an underwriting conclusion. We help insurance partners identify senior travel risk earlier, understand risk dimensions, structure a pilot sample, and convert findings into internal risk-control materials.",
    },
    valueFraming: {
      cn: "保险合作的价值在于把行程、客群、医疗、责任和证据链提前可视化。",
      en: "The insurance value is early visibility into itinerary, audience, medical, liability, and evidence-chain risks.",
    },
    riskBoundary: {
      cn: "页面不构成核保、理赔、精算或保险销售建议，正式合作需要保险合规复核。",
      en: "This is not underwriting, claims, actuarial, or insurance sales advice. Formal collaboration requires insurance compliance review.",
    },
    pilotClose: {
      cn: "建议以脱敏行程和历史投诉/理赔字段设计一个小范围风控试点。",
      en: "Design a small risk-control pilot using anonymized itineraries and historical complaint or claims fields.",
    },
  },
  {
    personaId: "government-tourism",
    openingLine: {
      cn: "这不是监管标准，而是一个用于银发文旅风险治理讨论、试点框架设计和行业风险可视化的决策支持系统。",
      en: "This is not a regulatory standard. It is a decision-support system for senior tourism risk governance discussion, pilot framework design, and industry risk visualization.",
    },
    valueFraming: {
      cn: "政府或文旅部门可以用它讨论试点范围、行业指标、风险治理和企业服务质量。",
      en: "Government or tourism authorities can use it to discuss pilot scope, industry indicators, risk governance, and service quality.",
    },
    riskBoundary: {
      cn: "所有政策、政府和监管相关表达都必须经过来源校验和法务/合规复核。",
      en: "All policy, government, and regulatory statements require source validation and legal or compliance review.",
    },
    pilotClose: {
      cn: "建议从行业风险可视化试点开始，而不是直接定义正式标准。",
      en: "Start with an industry risk-visualization pilot instead of defining a formal standard.",
    },
  },
  {
    personaId: "investor",
    openingLine: {
      cn: "这个项目的核心价值不只是一个页面工具，而是围绕银发旅行风险形成产品、数据、客户成交、行业传播和销售资产的商业系统。",
      en: "The core value is not a single page tool, but a commercial system around senior travel risk, spanning product, data, client closing, authority building, and sales assets.",
    },
    valueFraming: {
      cn: "演示重点是商业闭环：产品证明、成交材料、传播权威、导出资产和试点转化。",
      en: "The demo focuses on the commercial loop: product proof, closing assets, authority building, export assets, and pilot conversion.",
    },
    riskBoundary: {
      cn: "投资人页面和数字均为沟通假设，不构成投资建议、融资承诺或估值依据。",
      en: "Investor pages and numbers are discussion assumptions only, not investment advice, fundraising commitment, or valuation basis.",
    },
    pilotClose: {
      cn: "建议用首批客户试点验证付费意愿、交付周期和可复用销售资产。",
      en: "Use early customer pilots to validate willingness to pay, delivery cycle, and reusable sales assets.",
    },
  },
  {
    personaId: "senior-service-group",
    openingLine: {
      cn: "这套系统帮助银发服务集团把服务质量、老人体验、责任边界和行程风险变成可解释、可复盘、可协作的治理材料。",
      en: "This system helps senior service groups turn service quality, senior experience, liability boundaries, and itinerary risk into explainable, reviewable, collaborative governance material.",
    },
    valueFraming: {
      cn: "它不是替代人工服务，而是帮助团队更早看见风险并形成一致的服务判断。",
      en: "It does not replace human service. It helps teams see risks earlier and align service judgment.",
    },
    riskBoundary: {
      cn: "医疗、保险、法律相关结论必须由对应专业人员复核。",
      en: "Medical, insurance, and legal conclusions must be reviewed by the relevant professionals.",
    },
    pilotClose: {
      cn: "建议从一个高频线路或高龄客群服务场景开始试点。",
      en: "Start with one frequent route or older-customer service scenario.",
    },
  },
];

export const demoScriptLabels = {
  cn: {
    title: "推荐演示话术",
    lead: "根据客户类型切换开场、价值框架、风险边界和试点收口话术。",
    openingLine: "Opening line",
    valueFraming: "Value framing",
    riskBoundary: "Risk boundary",
    pilotClose: "Pilot close",
    copy: "复制话术",
    copiedToast: "演示话术已复制。正式对外演示前请根据客户行业和合规边界进行人工复核。",
  },
  en: {
    title: "Recommended Demo Script",
    lead: "Switch the opening, value framing, risk boundary, and pilot close by client persona.",
    openingLine: "Opening line",
    valueFraming: "Value framing",
    riskBoundary: "Risk boundary",
    pilotClose: "Pilot close",
    copy: "Copy Script",
    copiedToast: "Demo script copied. Please review industry fit and compliance boundaries before external use.",
  },
} as const;
