const baselineLabels: Record<string, string> = {
  "Standard senior leisure route": "常规银发休闲线",
  "High-intensity sightseeing route": "高强度观光线",
  "Plateau and altitude route": "高原与高海拔线",
  "Outbound or cross-border route": "出境或跨境线",
  跨市场基准: "跨市场基准",
};

const marketLabels: Record<string, string> = {
  "Singapore urban leisure": "新加坡城市休闲线",
  "Japan senior group tour": "日本银发跟团线",
  "Korea senior city and wellness route": "韩国城市康养线",
  "China senior travel operating baseline": "中国银发旅游运营基准",
  "Malaysia senior leisure route": "马来西亚银发休闲线",
  "Thailand senior leisure route": "泰国银发休闲线",
};

const heatmapLabels: Record<string, string> = {
  "Route approval gate": "线路准入审批",
  "Mobility and transfer pressure": "体力与转场压力",
  "Medical access control": "医疗可达控制",
  "Operator liability review": "运营责任复核",
  "Guest experience closure": "体验闭环检查",
  "Controlled mobility load": "体力负荷可控",
  "Elevated mobility load": "体力负荷偏高",
  "Controlled medical access": "医疗可达可控",
  "Elevated medical access": "医疗可达偏弱",
  "Controlled service tolerance": "服务容忍度可控",
  "Elevated service tolerance": "服务容忍度承压",
  "Controlled operator liability": "运营责任可控",
  "Elevated operator liability": "运营责任偏高",
  "Controlled guest experience": "客群体验可控",
  "Elevated guest experience": "客群体验承压",
};

const exposureTitles: Record<string, string> = {
  "Chronic Disease Disclosure Risk": "慢病披露风险",
  "High Altitude / Specialized Medical Exclusion": "高海拔与特殊医疗免责",
  "Travel Interruption and Evacuation Exposure": "行程中断与转运暴露",
  "Policy Mismatch / Claim Rejection Scenario": "保单错配与拒赔情景",
};

const exposureTexts: Record<string, string> = {
  "Undisclosed chronic conditions can trigger claim disputes, especially when itinerary intensity exceeds declared health tolerance.":
    "慢病信息披露不足会放大理赔争议，尤其当行程强度超过已声明健康承受范围时。",
  "Require pre-travel disclosure attestation and itinerary suitability evidence.":
    "需在出行前留存健康披露确认和行程适配证据。",
  "Altitude-related symptoms, respiratory events, or oxygen support costs are often excluded or narrowly interpreted.":
    "高海拔症状、呼吸事件或供氧费用常被免责或被严格解释。",
  "Review altitude clauses, emergency evacuation triggers, and rider requirements before sale.":
    "上架前需复核高海拔条款、紧急转运触发条件和附加险要求。",
  "Medical transfer delay, tour abandonment, and companion repatriation can materially expand claim severity.":
    "医疗转运延误、行程中止和陪同返程会显著扩大赔付严重度。",
  "Validate transport pathway, receiving facility, and non-medical companion benefits.":
    "需确认转运路径、接收医疗机构和非医疗陪同保障。",
  "Mismatch between sold itinerary risk profile and policy wording may leave the operator with retained liability.":
    "已售线路风险画像若与保单条款不匹配，旅行社可能保留赔付责任。",
  "Map itinerary risk factors to policy exclusions, waiting periods, and notification duties.":
    "需将线路风险因子映射到保单免责、等待期和报案义务。",
};

export function translateBaselineLabel(value: string): string {
  return baselineLabels[value] ?? value;
}

export function translateMarket(value: string): string {
  return marketLabels[value] ?? value;
}

export function translateHeatmapText(value: string): string {
  return heatmapLabels[value] ?? value;
}

export function translateSeverity(value: string): string {
  if (value === "High") return "高";
  if (value === "Medium") return "中";
  if (value === "Low") return "低";
  return value;
}

export function translateExposureTitle(value: string): string {
  return exposureTitles[value] ?? value;
}

export function translateExposureText(value: string): string {
  return exposureTexts[value] ?? value;
}
