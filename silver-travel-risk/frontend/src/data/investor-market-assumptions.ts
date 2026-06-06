import type { DataStatus } from "@/lib/data-status";

export interface InvestorMarketAssumption {
  metric: string;
  value: string;
  sourceName: string;
  sourceUrl: string;
  sourceYear: number;
  assumption: string;
  calculationMethod: string;
  confidenceLevel: "低" | "中" | "高";
  scenario: "base_case" | "upside_case" | "downside_case";
  estimateType: "internal_estimate" | "third_party_source" | "scenario_assumption";
  discussionOnly: boolean;
  assumptionDisclosure: string;
  financingMaterialStatus: "not_financing_material" | "legal_review_required";
  investorDisclaimer: string;
  dataStatus: DataStatus;
}

export const investorMarketAssumptions: InvestorMarketAssumption[] = [
  {
    metric: "可服务 TAM",
    value: "2,800亿",
    sourceName: "内部市场规模假设",
    sourceUrl: "docs/investor-data-assumptions.md",
    sourceYear: 2026,
    assumption: "以银发旅游、康养出行和健康服务相关支出作为可服务市场上限。",
    calculationMethod: "银发出行相关支出估算 × 风险治理可服务比例。",
    confidenceLevel: "低",
    scenario: "base_case",
    estimateType: "scenario_assumption",
    discussionOnly: true,
    assumptionDisclosure: "沟通假设 / for discussion only / 未经第三方市场数据验证。",
    financingMaterialStatus: "not_financing_material",
    investorDisclaimer: "不构成融资材料或投资建议；正式融资材料需使用经验证市场数据、财务模型和法律审阅版本。",
    dataStatus: "internal_reference",
  },
  {
    metric: "目标 SAM",
    value: "420亿",
    sourceName: "内部 B2B 预算假设",
    sourceUrl: "docs/investor-data-assumptions.md",
    sourceYear: 2026,
    assumption: "旅行社、平台、保险和康养机构愿意为风险治理、报告和数据服务付费。",
    calculationMethod: "TAM × 机构化服务渗透率 × 年度预算可得性。",
    confidenceLevel: "低",
    scenario: "base_case",
    estimateType: "internal_estimate",
    discussionOnly: true,
    assumptionDisclosure: "沟通假设 / for discussion only / 未经真实客户预算和合同数据验证。",
    financingMaterialStatus: "not_financing_material",
    investorDisclaimer: "不构成融资材料或投资建议；正式融资材料需使用经验证市场数据、财务模型和法律审阅版本。",
    dataStatus: "internal_reference",
  },
  {
    metric: "首期 SOM",
    value: "8.6亿",
    sourceName: "内部试点转化假设",
    sourceUrl: "docs/investor-data-assumptions.md",
    sourceYear: 2026,
    assumption: "先从华东、华南旅行社、保险和康养机构试点切入。",
    calculationMethod: "目标区域机构数 × 试点转化率 × 年度合同额区间。",
    confidenceLevel: "低",
    scenario: "downside_case",
    estimateType: "internal_estimate",
    discussionOnly: true,
    assumptionDisclosure: "沟通假设 / for discussion only / 未经真实销售管道和转化率验证。",
    financingMaterialStatus: "not_financing_material",
    investorDisclaimer: "不构成融资材料或投资建议；正式融资材料需使用经验证市场数据、财务模型和法律审阅版本。",
    dataStatus: "internal_reference",
  },
  {
    metric: "年度留存",
    value: "92%",
    sourceName: "商业模式演示假设",
    sourceUrl: "docs/investor-data-assumptions.md",
    sourceYear: 2026,
    assumption: "报告模板、复测、数据更新和 artifact 留痕形成续费粘性。",
    calculationMethod: "示意留存率，尚未由真实客户队列验证。",
    confidenceLevel: "低",
    scenario: "upside_case",
    estimateType: "scenario_assumption",
    discussionOnly: true,
    assumptionDisclosure: "沟通假设 / for discussion only / 未经真实客户队列和续费数据验证。",
    financingMaterialStatus: "not_financing_material",
    investorDisclaimer: "不构成融资材料或投资建议；正式融资材料需使用经验证市场数据、财务模型和法律审阅版本。",
    dataStatus: "mock",
  },
];

export const investorKeyAssumptions = [
  "银发人群规模持续增长，出行安全和适老服务成为机构客户关注点。",
  "国内和出境旅游恢复带来更高频的售前风险审查需求。",
  "保险附加服务、医疗转运和责任解释有机会成为 B2B 增值服务。",
  "旅行社、保险和康养机构愿意为报告交付、数据接入和私有化部署付费。",
  "试点客户能从单次报告包逐步升级到数据接入和年度服务。",
];
