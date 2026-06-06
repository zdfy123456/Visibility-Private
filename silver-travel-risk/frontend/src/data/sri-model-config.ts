import type { DataStatus } from "@/lib/data-status";

export const sriModelConfig = {
  modelName: "SRI™ 银发旅行风险指数",
  modelVersion: "SRI™ v0.3-demo",
  dataStatus: "internal_reference" as DataStatus,
  lastReviewedAt: "2026-06-05",
  reviewer: "SilverShield 产品与风控组",
  formula:
    "SRI = 年龄负荷×16% + 慢病披露负荷×14% + 行动强度负荷×24% + 医疗可达负荷×22% + 地形/海拔负荷×10% + 规则引擎维度压力×14%",
  primaryWeights: [
    { name: "行动强度", weight: 24, description: "步行距离、连续活动天数、转场频率和体力消耗。" },
    { name: "医疗可达", weight: 22, description: "最近医疗资源距离、转运路径和应急响应可行性。" },
    { name: "年龄负荷", weight: 16, description: "客群年龄段对行程适配性的基础压力。" },
    { name: "慢病披露", weight: 14, description: "慢病、用药连续性和健康披露完整度。" },
    { name: "规则维度压力", weight: 14, description: "体力、医疗、尊严、责任、体验五维规则评分均值。" },
    { name: "地形/海拔", weight: 10, description: "高海拔、复杂地形和气候暴露。" },
  ],
  secondaryWeights: [
    { dimension: "行动强度", items: "单日步行、连续活动、转场复杂度", weight: "40% / 35% / 25%" },
    { dimension: "医疗可达", items: "医院距离、转运时效、应急责任人", weight: "45% / 35% / 20%" },
    { dimension: "慢病披露", items: "慢病数量、用药连续性、健康声明完整度", weight: "35% / 35% / 30%" },
    { dimension: "保险与责任", items: "保险状态、免责风险、证据留痕", weight: "35% / 35% / 30%" },
  ],
  thresholds: [
    { range: "0-34", level: "可售", action: "可进入常规评审，保留基础披露与服务确认。" },
    { range: "35-59", level: "风险可控", action: "需要完成关键风险解释和整改建议。" },
    { range: "60-79", level: "高风险", action: "建议管理层复核，完成保险、医疗和责任证据闭环。" },
    { range: "80-100", level: "不可售", action: "不建议直接上架，需重大调整后重新评估。" },
  ],
  applicableScope: [
    "银发跟团游、康养游、跨省休闲游、出境银发行程的售前风险评估。",
    "旅行社、保险、养老服务机构和政府试点的方案共创与受控演示。",
  ],
  outOfScope: [
    "急救、诊断、治疗、用药或医疗处置建议。",
    "保险核保、理赔、精算、法律意见或政府监管判断。",
    "未提供行程、客群、保险、目的地基础信息的自动化最终裁判。",
  ],
  calibration: {
    sampleNote:
      "当前版本使用项目规则库、脱敏样例行程和内部参考场景校准，尚未完成大规模真实事故/理赔样本回归验证。",
    sampleStatus: "internal_reference" as DataStatus,
  },
  dataSources: [
    "系统真实评估记录（real_assessment，按客户环境生成）。",
    "规则库与内部参考场景（internal_reference）。",
    "客户提供行程和脱敏案例（client_provided，需确认授权）。",
    "第三方公开政策、目的地、医疗和保险资料（third_party_source，需保留来源）。",
  ],
  reviewMechanism: [
    "高风险和不可售结论必须由人工复核后进入客户交付。",
    "涉及法律、政策、保险、医疗的解释必须标注边界，必要时进入专业复核。",
    "模型版本、阈值和权重变更应保留变更记录。",
  ],
  updateFrequency: "演示版按项目迭代更新；试点版建议每月复核，生产交付建议按季度或重大政策变化更新。",
  disclaimer:
    "SRI™ 评分是银发旅行风险决策支持工具，不构成法律意见、医疗建议、保险建议、核保/理赔/精算意见、政府监管判断或投资建议。",
};
