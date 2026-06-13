export type RiskLevel = "LOW" | "MODERATE" | "HIGH" | "SEVERE" | "CRITICAL";
export type DecisionPosture = "Go" | "Conditional Go" | "Hold" | "No-Go";

export interface PrototypeKpi {
  label: string;
  value: string;
  unit?: string;
  level: RiskLevel;
  definition: string;
  implication: string;
  evidence: string;
  action: string;
}

export interface Insight {
  title: string;
  body: string;
  owner: string;
  decision: DecisionPosture;
}

export interface SRIFactor {
  code: string;
  name: string;
  weight: number;
  score: number;
  driver: string;
}

export interface HeatmapRisk {
  name: string;
  probability: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  impact: "LOW" | "MEDIUM" | "HIGH" | "EXTREME";
  level: RiskLevel;
  driver: string;
  evidence: string;
  owner: string;
  control: string;
  decision: DecisionPosture;
}

export interface DimensionRisk {
  dimension: string;
  score: number;
  severity: RiskLevel;
  driver: string;
  controlGap: string;
  recommendedAction: string;
}

export interface BenchmarkMarket {
  market: string;
  healthcareAccessibility: number;
  seniorFriendliness: number;
  emergencyResponse: number;
  accessibilityMaturity: number;
  medicalDensity: number;
  policyMaturity: number;
  trend: number[];
  managementInterpretation: string;
}

export interface InsuranceExposure {
  title: string;
  score: number;
  level: RiskLevel;
  claimTrigger: string;
  exclusionRisk: string;
  evidenceRequired: string;
  residualLiability: string;
  recommendedControl: string;
  example: string;
}

export interface PolicyReference {
  theme: string;
  reference: string;
  governanceUse: string;
  owner: string;
  reviewStatus: string;
}

export interface EmergencyStep {
  tier: string;
  threshold: string;
  responseWindow: string;
  fieldOwner: string;
  medicalPartner: string;
  insuranceContact: string;
  governmentEscalation: string;
  evidenceCapture: string;
}

export const policyPlaceholderDisclaimer =
  "政策引用均为演示占位内容，正式对外使用前必须完成来源核验、法律复核和属地解释。";

export const executiveKpis: PrototypeKpi[] = [
  {
    label: "SRI™ 总分",
    value: "67.4",
    level: "SEVERE",
    definition: "综合年龄、慢病、行动能力、目的地、医疗可达、交通复杂度和保险保障缺口的银发风险指数。",
    implication: "残余风险超过常规跟团游容忍区间，商业化上架前需要管理层复核。",
    evidence: "结构化行程、健康披露完整度、目的地医疗可达、保险条款匹配和运营控制记录。",
    action: "补齐保险、医疗转运和应急升级证据后，才可进入条件通过流程。",
  },
  {
    label: "医疗风险暴露",
    value: "74",
    level: "SEVERE",
    definition: "对心血管事件、卒中风险、用药连续性失效和急救可达缺口进行概率加权后的暴露水平。",
    implication: "高龄客群的医疗响应假设尚不充分，需要医疗协作方确认。",
    evidence: "最近医院通行时间、医疗协作响应承诺、慢病披露和用药连续性清单。",
    action: "最终审批前必须取得医疗协作确认，并明确升级阈值。",
  },
  {
    label: "交通复杂度",
    value: "61",
    level: "HIGH",
    definition: "综合换乘次数、步行负荷、枢纽复杂度、行李处理和日程压缩程度。",
    implication: "当前行程会放大疲劳、跌倒和转场失误风险。",
    evidence: "线路图、换乘时长、步行距离估算和行动辅助可用性。",
    action: "降低换乘密度，并在高峰转场窗口设置现场责任人检查点。",
  },
  {
    label: "保险保障缺口",
    value: "78",
    level: "SEVERE",
    definition: "衡量拒赔、免责条款、既往症披露和运营方残余责任的综合暴露。",
    implication: "当前保障方案不足以支撑慢病复杂度较高的银发客群。",
    evidence: "保单条款、免责映射、披露表、医疗转运限额和理赔证据清单。",
    action: "销售放行前完成条款映射，并取得书面保障确认。",
  },
  {
    label: "应急成熟度",
    value: "58",
    level: "HIGH",
    definition: "评估响应阈值、责任矩阵、医疗协作、保险联络和证据留存的完备度。",
    implication: "已有运营控制，但升级责任仍然分散。",
    evidence: "升级梯队、联系人矩阵、响应承诺、事件证据协议和政府/领事升级路径。",
    action: "开展桌面推演，并发布统一责任矩阵。",
  },
];

export const executiveInsights: Insight[] = [
  {
    title: "管理结论",
    body: "该线路不是普通旅游产品，应按受控的银发出行风险组合管理，明确医疗、保险和应急控制。",
    owner: "管理层风险委员会",
    decision: "Conditional Go",
  },
  {
    title: "主要控制缺口",
    body: "保险保障和医疗转运假设明显弱于当前客群生理风险与交通暴露水平。",
    owner: "保险与医疗治理负责人",
    decision: "Hold",
  },
  {
    title: "商业含义",
    body: "该决策依赖证据、责任和可解释治理，而不是单一分数，因此适合输出高价值咨询式报告。",
    owner: "交付负责人",
    decision: "Conditional Go",
  },
];

export const sriFactors: SRIFactor[] = [
  { code: "A", name: "年龄暴露因子", weight: 0.2, score: 68, driver: "高龄客群基础生理储备风险上升。" },
  { code: "C", name: "慢病复杂度", weight: 0.25, score: 76, driver: "多类慢病披露与用药连续性依赖较强。" },
  { code: "M", name: "行动能力限制", weight: 0.15, score: 62, driver: "步行负荷、台阶、行李处理和跌倒影响风险叠加。" },
  { code: "E", name: "环境暴露", weight: 0.1, score: 54, driver: "高峰转场窗口存在天气压力和目的地波动。" },
  { code: "H", name: "医疗可达风险", weight: 0.15, score: 71, driver: "医院通达时间和跨机构响应存在不确定性。" },
  { code: "T", name: "交通复杂度", weight: 0.1, score: 61, driver: "多段换乘和枢纽导航负担较高。" },
  { code: "I", name: "保险脆弱性", weight: 0.05, score: 78, driver: "拒赔暴露和既往症免责风险较高。" },
];

export const sriThresholds = [
  { range: "0-20", label: "低风险", decision: "Go" as DecisionPosture },
  { range: "21-40", label: "中低风险", decision: "Go" as DecisionPosture },
  { range: "41-60", label: "高风险", decision: "Conditional Go" as DecisionPosture },
  { range: "61-80", label: "严重风险", decision: "Hold" as DecisionPosture },
  { range: "81-100", label: "极高风险", decision: "No-Go" as DecisionPosture },
];

export const heatmapRisks: HeatmapRisk[] = [
  {
    name: "心血管事件",
    probability: "HIGH",
    impact: "EXTREME",
    level: "SEVERE",
    driver: "慢病披露与压缩转场窗口叠加后，心血管事件概率上升。",
    evidence: "健康披露、用药清单、医院通达时间和医疗协作响应承诺。",
    owner: "医疗治理负责人",
    control: "行前医疗复核、响应阈值和现场用药连续性清单。",
    decision: "Hold",
  },
  {
    name: "卒中风险",
    probability: "MEDIUM",
    impact: "EXTREME",
    level: "HIGH",
    driver: "神经系统急症对时效高度敏感，目的地响应成熟度仍不确定。",
    evidence: "目的地急救响应数据和最近具备卒中处理能力的医疗机构。",
    owner: "医疗协作方",
    control: "明确紧急转运路径和 30 分钟升级触发条件。",
    decision: "Conditional Go",
  },
  {
    name: "用药连续性失效",
    probability: "HIGH",
    impact: "HIGH",
    level: "HIGH",
    driver: "日程压缩和跨境补药限制可能导致用药中断。",
    evidence: "药品库存、处方复印件和陪护确认记录。",
    owner: "现场运营",
    control: "每日用药核验和备用药品协议。",
    decision: "Conditional Go",
  },
  {
    name: "跌倒暴露",
    probability: "HIGH",
    impact: "HIGH",
    level: "HIGH",
    driver: "台阶、湿滑地面、行李处理和拥挤枢纽会放大跌倒影响。",
    evidence: "无障碍调查、步行距离、台阶数量和辅助设备可用性。",
    owner: "行动辅助负责人",
    control: "高峰拥堵时段使用替代路线和协助转场。",
    decision: "Conditional Go",
  },
  {
    name: "旅途疲劳",
    probability: "CRITICAL",
    impact: "MEDIUM",
    level: "HIGH",
    driver: "连续活动时长过长且恢复窗口不足，导致生理疲劳暴露上升。",
    evidence: "每日行程、休息窗口和活动强度分级。",
    owner: "产品经理",
    control: "减少连续活动时间并增加恢复时段。",
    decision: "Conditional Go",
  },
  {
    name: "天气压力",
    probability: "MEDIUM",
    impact: "HIGH",
    level: "HIGH",
    driver: "温度、湿度和户外暴露带来环境波动风险。",
    evidence: "季节气候区间、室内替代方案和补水协议。",
    owner: "目的地负责人",
    control: "天气触发预案和室内替代日程。",
    decision: "Conditional Go",
  },
  {
    name: "轻微延误",
    probability: "HIGH",
    impact: "LOW",
    level: "MODERATE",
    driver: "单次影响较低，但累计后会叠加疲劳暴露。",
    evidence: "承运准点率、转场缓冲和休息计划。",
    owner: "运营调度",
    control: "增加缓冲时间并监测累计延误。",
    decision: "Go",
  },
  {
    name: "交通转场复杂",
    probability: "HIGH",
    impact: "HIGH",
    level: "HIGH",
    driver: "多方式衔接和枢纽导航负担形成交通复杂度暴露。",
    evidence: "换乘次数、步行路径、行李处理和导视语言。",
    owner: "交通负责人",
    control: "协助转场、简化路线并设置现场责任人检查点。",
    decision: "Conditional Go",
  },
  {
    name: "保险拒赔",
    probability: "HIGH",
    impact: "EXTREME",
    level: "SEVERE",
    driver: "既往症免责和证据缺口导致拒赔暴露上升。",
    evidence: "保单条款、免责映射、披露记录和理赔证据清单。",
    owner: "保险合规",
    control: "完成条款映射并取得书面保障确认。",
    decision: "Hold",
  },
  {
    name: "急救可达缺口",
    probability: "MEDIUM",
    impact: "EXTREME",
    level: "SEVERE",
    driver: "本地医疗可达和响应责任人未通过合同或书面流程确认。",
    evidence: "医院距离、救护可达、协作响应承诺和升级矩阵。",
    owner: "应急指挥负责人",
    control: "预先确认响应梯队和医疗协作方。",
    decision: "Hold",
  },
];

export const dimensionRisks: DimensionRisk[] = [
  {
    dimension: "体力风险",
    score: 63,
    severity: "HIGH",
    driver: "连续步行、换乘频率和恢复窗口不足会放大疲劳与跌倒风险。",
    controlGap: "高强度节点尚未全部替换为适老路线或增加协助转场。",
    recommendedAction: "降低连续活动时间，补充休息窗口和现场协助责任人。",
  },
  {
    dimension: "医疗风险",
    score: 74,
    severity: "SEVERE",
    driver: "慢病复杂度和急救可达假设仍未闭环。",
    controlGap: "医疗协作响应承诺和用药连续性证据不完整。",
    recommendedAction: "要求医疗复核、响应阈值和协作方确认。",
  },
  {
    dimension: "尊严风险",
    score: 49,
    severity: "HIGH",
    driver: "健康披露、辅助服务和突发事件处置若不透明，容易伤害长者尊严与信任。",
    controlGap: "隐私授权、现场沟通和照护边界仍缺少统一话术。",
    recommendedAction: "补充授权记录、隐私保护提示和尊严友好的现场响应流程。",
  },
  {
    dimension: "责任风险",
    score: 78,
    severity: "SEVERE",
    driver: "保险免责、信息披露和运营方残余责任叠加。",
    controlGap: "免责映射、既往症披露和客户确认尚未闭环。",
    recommendedAction: "完成保单匹配复核、书面保障确认和客户披露签署。",
  },
  {
    dimension: "体验风险",
    score: 56,
    severity: "HIGH",
    driver: "目的地成熟度、天气压力和转场体验会影响满意度与投诉风险。",
    controlGap: "体验兜底方案仍依赖演示口径，缺少真实服务商确认。",
    recommendedAction: "补充目的地服务商确认、替代日程和体验补救预案。",
  },
];

export const benchmarkMarkets: BenchmarkMarket[] = [
  {
    market: "日本",
    healthcareAccessibility: 88,
    seniorFriendliness: 91,
    emergencyResponse: 86,
    accessibilityMaturity: 89,
    medicalDensity: 87,
    policyMaturity: 85,
    trend: [82, 84, 86, 87, 88],
    managementInterpretation: "适合作为银发友好出行、医疗可达和城市级无障碍成熟度的参考市场。",
  },
  {
    market: "新加坡",
    healthcareAccessibility: 91,
    seniorFriendliness: 86,
    emergencyResponse: 90,
    accessibilityMaturity: 88,
    medicalDensity: 92,
    policyMaturity: 89,
    trend: [84, 85, 87, 89, 90],
    managementInterpretation: "在规范化医疗响应、保险责任清晰度和紧凑城市出行方面具备较强参考价值。",
  },
  {
    market: "中国",
    healthcareAccessibility: 76,
    seniorFriendliness: 70,
    emergencyResponse: 73,
    accessibilityMaturity: 68,
    medicalDensity: 79,
    policyMaturity: 74,
    trend: [64, 67, 70, 72, 74],
    managementInterpretation: "需求基础大，但需要区分线路级证据和城市级服务成熟度。",
  },
  {
    market: "泰国",
    healthcareAccessibility: 68,
    seniorFriendliness: 72,
    emergencyResponse: 64,
    accessibilityMaturity: 61,
    medicalDensity: 66,
    policyMaturity: 59,
    trend: [56, 58, 61, 63, 65],
    managementInterpretation: "休闲吸引力高，但医疗转运和天气压力控制需要更严格的准入闸门。",
  },
  {
    market: "韩国",
    healthcareAccessibility: 82,
    seniorFriendliness: 79,
    emergencyResponse: 80,
    accessibilityMaturity: 77,
    medicalDensity: 84,
    policyMaturity: 76,
    trend: [72, 74, 76, 78, 80],
    managementInterpretation: "可作为城市医疗密度和结构化银发服务运营的对照样本。",
  },
];

export const insuranceExposures: InsuranceExposure[] = [
  {
    title: "保障匹配度",
    score: 64,
    level: "HIGH",
    claimTrigger: "医疗事件导致住院、急救治疗或行程中断。",
    exclusionRisk: "保障范围可能不覆盖慢病并发或高强度线路暴露。",
    evidenceRequired: "保单明细、投保年龄限制、承保医疗事件和紧急救援条款。",
    residualLiability: "运营方仍可能承担投诉处理、服务补救和未承保费用协商压力。",
    recommendedControl: "将线路风险映射到承保事件，并取得保险方书面确认。",
    example: "银发游客因转场疲劳住院，保单覆盖意外但不覆盖慢病加重。",
  },
  {
    title: "拒赔暴露",
    score: 82,
    level: "SEVERE",
    claimTrigger: "健康披露不完整或事件证据补录过晚后提交理赔。",
    exclusionRisk: "保险方可能基于既往症、未披露或证据不足拒赔。",
    evidenceRequired: "披露表、事件时间线、医疗证明、票据和现场负责人记录。",
    residualLiability: "客户预期获得保障时，运营方面临较高声誉和财务压力。",
    recommendedControl: "出发前完成披露签署和证据留存清单。",
    example: "医疗证明无法确认事件时间和病因来源，导致理赔被拒。",
  },
  {
    title: "免责映射",
    score: 79,
    level: "SEVERE",
    claimTrigger: "高海拔、高风险活动、慢病或医疗转运事件。",
    exclusionRisk: "免责条款可能覆盖并否定面向客户的简化保障说明。",
    evidenceRequired: "完整条款、免责表、线路暴露图和销售披露确认。",
    residualLiability: "运营方仍承担误导销售和披露不足风险。",
    recommendedControl: "审批前将免责条款直接对应到每个线路暴露点。",
    example: "行程包含高海拔段，但该段不在标准救援范围内。",
  },
  {
    title: "既往症披露",
    score: 86,
    level: "SEVERE",
    claimTrigger: "医疗事件与已知慢病或既往治疗相关。",
    exclusionRisk: "未披露可能导致保障失效或大幅受限。",
    evidenceRequired: "健康问卷、授权记录、用药清单和保险方核保回复。",
    residualLiability: "运营方可能面对理赔争议和家属投诉升级。",
    recommendedControl: "使用银发专属披露流程，并设置人工复核。",
    example: "游客此前症状和用药披露不完整，后续发生心血管事件。",
  },
  {
    title: "医疗转运风险",
    score: 73,
    level: "HIGH",
    claimTrigger: "从本地医疗机构转往高等级医院或跨境医疗返回。",
    exclusionRisk: "转运可能存在限额、预审批条件或属地范围限制。",
    evidenceRequired: "转运限额、救援机构联系方式、预审批规则和医院转诊证据。",
    residualLiability: "运营方可能需要在时间压力下协调家属、保险方和本地医疗协作方。",
    recommendedControl: "线路放行前确认转运限额和预审批路径。",
    example: "本地医院建议转院，但保险方要求预审批后才覆盖转运费用。",
  },
  {
    title: "运营方残余责任",
    score: 77,
    level: "SEVERE",
    claimTrigger: "客户受到损害或产生争议，而保险仅部分覆盖或无法覆盖。",
    exclusionRisk: "保险不能消除照护义务、披露义务或运营过失暴露。",
    evidenceRequired: "风险披露、客户确认、责任人日志、控制清单和事件响应记录。",
    residualLiability: "残余责任仍由产品负责人和运营主体承担。",
    recommendedControl: "为每个残余风险指定责任人并保留审计轨迹。",
    example: "保险支付医疗费用，但客户主张行前提示和线路设计不足。",
  },
];

export const policyReferences: PolicyReference[] = [
  {
    theme: "银发经济",
    reference: "健康中国与银发经济发展方向",
    governanceUse: "将银发出行、医疗韧性、服务质量和风险披露连接为一套运营模型。",
    owner: "政策研究",
    reviewStatus: "演示占位 / 需法律复核",
  },
  {
    theme: "医疗韧性",
    reference: "公共卫生韧性与应急响应规划",
    governanceUse: "要求线路级医疗可达证据和协作方响应阈值。",
    owner: "医疗治理",
    reviewStatus: "演示占位 / 需法律复核",
  },
  {
    theme: "老龄友好城市",
    reference: "老龄友好城市与无障碍成熟度理念",
    governanceUse: "按通行可达、医疗密度和应急响应成熟度对目的地做基准评估。",
    owner: "基准对标负责人",
    reviewStatus: "演示占位 / 需法律复核",
  },
  {
    theme: "跨境养老",
    reference: "跨境照护、旅行救援与领事升级实践",
    governanceUse: "定义保险方、医疗协作方、政府/领事与运营方的升级责任。",
    owner: "应急指挥负责人",
    reviewStatus: "演示占位 / 需法律复核",
  },
  {
    theme: "风险治理",
    reference: "消费者权益保护、旅游安全与证据留存实践",
    governanceUse: "将风险分数转化为审批闸门、披露记录和整改路线图。",
    owner: "合规办公室",
    reviewStatus: "演示占位 / 需法律复核",
  },
];

export const emergencySteps: EmergencyStep[] = [
  {
    tier: "T0 现场监测",
    threshold: "轻微延误、疲劳信号或用药时间偏差。",
    responseWindow: "15 分钟",
    fieldOwner: "领队",
    medicalPartner: "值班护士台",
    insuranceContact: "预计发生医疗费用时通知",
    governmentEscalation: "无需升级",
    evidenceCapture: "现场日志、时间戳、游客状态和纠正动作。",
  },
  {
    tier: "T1 医疗复核",
    threshold: "胸闷、跌倒、神经症状、用药失败或异常疲劳。",
    responseWindow: "30 分钟",
    fieldOwner: "医疗治理负责人",
    medicalPartner: "签约诊所或医院分诊",
    insuranceContact: "救援热线预通知",
    governmentEscalation: "出现可达障碍时联系目的地支持窗口",
    evidenceCapture: "症状时间线、必要照片、医疗记录和见证记录。",
  },
  {
    tier: "T2 紧急转运",
    threshold: "医院转诊、疑似心血管/卒中事件、骨折或无法安全继续行程。",
    responseWindow: "60 分钟",
    fieldOwner: "应急指挥负责人",
    medicalPartner: "医院急诊科",
    insuranceContact: "预审批与理赔证据窗口",
    governmentEscalation: "跨境事件联系当地主管部门或领事渠道",
    evidenceCapture: "转运单、票据、保险案件号、医疗证明和运营日志。",
  },
  {
    tier: "T3 管理层升级",
    threshold: "危及生命事件、舆情风险、家属升级或保障争议。",
    responseWindow: "立即响应",
    fieldOwner: "管理层风险委员会",
    medicalPartner: "专科医院或转运服务方",
    insuranceContact: "高级理赔经理",
    governmentEscalation: "按需要升级至政府或领事渠道",
    evidenceCapture: "管理层事件包、决策记录、沟通日志和事后复盘。",
  },
];

export const reportSections = [
  "管理摘要",
  "关键发现",
  "SRI™ 评分卡",
  "风险热力图",
  "基准对标",
  "保险协同",
  "治理路线图",
  "应急联动架构",
  "风险声明",
];
