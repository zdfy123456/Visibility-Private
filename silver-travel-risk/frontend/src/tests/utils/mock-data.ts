import type {
  AgentTrace,
  AgentPipelineStep,
  AssessmentResult,
  DashboardSummary,
  KillRule,
  StackingRisk,
  DimensionScores,
  RiskReport,
  ReportData,
  UploadResult,
  UploadAndAssessResult,
} from "@/lib/types";

// ── Dimension scores ──────────────────────────────────────────────
export const mockScores: DimensionScores = {
  physical: 70,
  medical: 55,
  dignity: 40,
  liability: 30,
  experience: 20,
};

// ── Kill rules ────────────────────────────────────────────────────
export const mockKillRules: KillRule[] = [
  { rule_id: "KILL-001", reason: "行程包含海拔 4000m 以上区域，高龄旅客不可售" },
  { rule_id: "KILL-005", reason: "连续 3 天步行时间超过 6 小时" },
];

export const mockEmptyKillRules: KillRule[] = [];

// ── Stacking risks ────────────────────────────────────────────────
export const mockStackingRisks: StackingRisk[] = [
  {
    conditions: ["高海拔", "长步行"],
    bonus_score: 25,
    description: "高海拔 + 长步行组合大幅增加体力与医疗风险",
  },
];

// ── Assessment result ─────────────────────────────────────────────
export const mockAssessmentResult: AssessmentResult = {
  itinerary_id: "test-itinerary-001",
  risk_level: "高风险",
  overall_score: 65,
  dimension_scores: mockScores,
  triggered_kill_rules: mockEmptyKillRules,
  stacking_risks: mockStackingRisks,
  fix_suggestions: [
    {
      target: "第2天 九寨沟",
      suggestion: "减少步行时间至 3 小时以内",
      expected_score_reduction: 15,
    },
  ],
  summary_text: "该行程总体风险较高，主要风险集中在医疗和体力维度。",
};

export const mockKillResult: AssessmentResult = {
  ...mockAssessmentResult,
  itinerary_id: "test-kill-001",
  risk_level: "不可售",
  overall_score: 90,
  triggered_kill_rules: mockKillRules,
  fix_suggestions: [],
  summary_text: "触发否决规则，该行程不可售。",
} as AssessmentResult;

// ── Pipeline steps ────────────────────────────────────────────────
export const mockSteps: AgentPipelineStep[] = [
  {
    step: "document_parser",
    label: "文档解析",
    status: "completed",
    started_at: "2026-01-01T00:00:00Z",
    completed_at: "2026-01-01T00:00:01Z",
    error: null,
    progress: 100,
  },
  {
    step: "llm_extractor",
    label: "LLM 提取",
    status: "completed",
    started_at: "2026-01-01T00:00:01Z",
    completed_at: "2026-01-01T00:00:05Z",
    error: null,
    progress: 100,
  },
  {
    step: "risk_engine",
    label: "风险评估",
    status: "running",
    started_at: "2026-01-01T00:00:05Z",
    completed_at: null,
    error: null,
    progress: 50,
  },
  {
    step: "report_generator",
    label: "报告生成",
    status: "pending",
    started_at: null,
    completed_at: null,
    error: null,
    progress: 0,
  },
];

// ── Agent trace ───────────────────────────────────────────────────
export const mockAgentTrace: AgentTrace = {
  itinerary_id: "test-itinerary-001",
  overall_status: "running",
  steps: mockSteps,
  result: null,
};

export const mockCompletedTrace: AgentTrace = {
  itinerary_id: "test-itinerary-001",
  overall_status: "completed",
  steps: mockSteps.map((s) => ({ ...s, status: "completed" as const, progress: 100 })),
  result: mockAssessmentResult,
};

export const mockFailedTrace: AgentTrace = {
  itinerary_id: "test-itinerary-001",
  overall_status: "failed",
  steps: [
    ...mockSteps.slice(0, 1),
    {
      step: "llm_extractor",
      label: "LLM 提取",
      status: "failed",
      started_at: "2026-01-01T00:00:01Z",
      completed_at: null,
      error: "LLM API 超时",
      progress: 0,
    },
    {
      step: "risk_engine",
      label: "风险评估",
      status: "pending",
      started_at: null,
      completed_at: null,
      error: null,
      progress: 0,
    },
    {
      step: "report_generator",
      label: "报告生成",
      status: "pending",
      started_at: null,
      completed_at: null,
      error: null,
      progress: 0,
    },
  ],
  result: null,
};

// ── Report ────────────────────────────────────────────────────────
export const mockReport: ReportData = {
  id: "report-001",
  itinerary_id: "test-itinerary-001",
  risk_level: "高风险",
  overall_score: 65,
  dimension_scores: mockScores,
  triggered_kill_rules: mockEmptyKillRules,
  stacking_risks: mockStackingRisks,
  fix_suggestions: mockAssessmentResult.fix_suggestions,
  summary_text: mockAssessmentResult.summary_text,
  created_at: "2026-01-01T00:00:10Z",
  trip_name: "九寨沟 5 日游",
  total_days: 5,
  worst_case_warnings: [{ day: 2, description: "海拔 3200m 过夜，高原反应风险", severity: "high" }],
  unsellable_segments: [],
  report_title: "SILVERSHIELD™ Senior Travel Risk Intelligence System",
  framework_name: "Silver Mobility Risk Intelligence & Governance Framework",
  executive_summary: {
    headline: "SRI 72.5 (Critical) with 高风险 operating disposition",
    board_statement: "该线路应按治理对象而非普通旅游产品进行审批。",
    top_exposures: ["Mobility Risk", "Cardiovascular Risk", "Emergency Response Risk"],
    recommendation: "减少步行时间至 3 小时以内",
  },
  strategic_context: {
    positioning: "企业级银发出行风险咨询与上架裁判框架。",
    decision_use: "支持上架、整改、核保沟通和审批留痕。",
  },
  aging_society_context: {
    statement: "老龄客群增长提升商业机会，同时显著抬升医疗与责任暴露。",
    implication: "需要从旅行建议转向量化治理。",
  },
  methodology: {
    frameworks: ["ISO 31000", "Enterprise Risk Management (ERM)", "Key Risk Indicators (KRI)"],
    data_sources: ["结构化行程", "规则引擎评分", "内部参考基准"],
    assumptions: ["无实时外部数据接入", "缺失字段按保守暴露估计"],
    scoring_logic: ["1-10 风险矩阵", "控制后残余风险排序"],
    formula: "SRI = Age × Chronic Disease × Mobility × Climate × Medical Accessibility",
  },
  sri: {
    score: 72.5,
    percentile: 78,
    severity: "Critical",
    threshold: "71-100",
    classification: "Critical residual exposure",
    formula: "Age × Chronic Disease × Mobility × Climate × Medical Accessibility",
    factors: [
      { name: "Age Factor", value: 1.22, weight: 20, note: "Age group: 70-74" },
      { name: "Mobility Complexity", value: 1.48, weight: 24, note: "Walking 4200m / active days 4" },
    ],
  },
  risk_governance: {
    oversight: ["业务负责人审批商业适配范围", "风控负责人验证控制证据"],
    control_principles: ["规则引擎判定优先", "缺失关键字段按保守处理"],
    decision_gates: ["Gate 1: 数据完整性", "Gate 2: Kill Rule 复核"],
  },
  destination_intelligence: {
    profile: "国内 5 天线路，残余暴露偏高。",
    climate_exposure: "海拔与温差需要纳入目的地暴露模型。",
    infrastructure_readiness: "最近医院约 18km。",
    medical_access_score: "Fragile",
    notes: "基于行程证据而非目的地营销表述。",
  },
  medical_accessibility: {
    status: "Requires escalation pathway",
    analysis: "医疗可达性依赖距离、夜间响应和转运路径。",
    key_points: ["Nearest hospital distance: 18km", "24h service visibility: No / not evidenced"],
  },
  transportation_exposure: {
    summary: "转运负荷较高，连续活动天数偏长。",
    key_points: ["Daily walking intensity: 4200m", "Consecutive active days: 4"],
  },
  insurance_liability: {
    overview: "保险适配应按核保视角审阅。",
    exposures: [
      {
        title: "Policy Mismatch / Claim Rejection Scenario",
        severity: "High",
        description: "线路风险特征与保单条款错配时，容易出现拒赔争议。",
        underwriting_note: "逐项映射高海拔、慢病、转运和中断条款。",
      },
    ],
  },
  emergency_response: {
    architecture: "三级升级：导游处置 -> 指挥中心 -> 外部急救/保险。",
    tiers: [
      { tier: "Tier 1", action: "现场稳定旅客并启动随身药品与休息机制。" },
      { tier: "Tier 2", action: "联动医院路径、家属通知和转运协调。" },
    ],
  },
  risk_heatmap: [
    {
      risk_id: "mobility_risk",
      risk: "Mobility Risk",
      category: "体力风险",
      probability: 8,
      impact: 8,
      velocity: 7,
      mitigation_effectiveness: 4,
      control_effectiveness: 5,
      residual_risk: 8.4,
      priority_rank: 1,
    },
  ],
  kri_dashboard: [
    {
      name: "Max Daily Walking",
      current: "4200m",
      threshold: "≤ 3000m",
      status: "breach",
      rationale: "超出适老经营阈值。",
    },
  ],
  journey_risk_map: [
    {
      stage: "Pre-Departure",
      risk_score: 7,
      key_risks: ["Mobility Risk", "Emergency Response Risk"],
      mitigation_strategy: "出发前完成披露、保险和药物冗余检查。",
      emergency_response: "Operator command center validates hospital pathway.",
      insurance_exposure: "需核对中断与转运条款。",
      operational_recommendation: "未完成前不得直接上架。",
    },
  ],
  scenario_analysis: [
    {
      scenario: "Adverse Medical Event",
      probability: "Plausible",
      impact: "Medical interruption and evacuation coordination",
      narrative: "连续高强度活动可能诱发急性医疗事件。",
      controls: ["Medication redundancy protocol", "Medical transfer contact tree"],
      residual_risk: "High liability unless care-access evidence is documented",
    },
  ],
  benchmarking: {
    note: "内部参考基准，不代表实时国家评级。",
    markets: [
      {
        market: "Singapore",
        healthcare_accessibility: 92,
        mobility_readiness: 88,
        emergency_response_maturity: 90,
        aging_friendly_infrastructure: 86,
        insurance_sophistication: 91,
        average_readiness: 89.4,
      },
    ],
  },
  strategic_recommendations: [
    {
      priority: "P1",
      action: "减少步行时间至 3 小时以内",
      rationale: "直接压降体力与医疗组合暴露。",
      owner: "Product / Risk Control",
    },
  ],
  legal_disclaimer: ["This report is a decision-support artifact based on structured itinerary data."],
  generated_at: "2026-01-01T00:00:10Z",
};

export const mockDashboardSummary: DashboardSummary = {
  scope: {
    mode: "agency",
    label: "机构组合视图",
    agency_id: "agency-001",
  },
  metrics: {
    total_itineraries: 2,
    pending_count: 1,
    completed_count: 1,
    high_risk_count: 1,
    unsellable_count: 0,
    average_score: 65,
    completion_rate_pct: 50,
    high_risk_rate_pct: 100,
    remediation_total: 2,
    remediation_closed: 1,
    remediation_closure_rate_pct: 50,
    retest_total: 2,
    retest_passed: 1,
    retest_pass_rate_pct: 50,
    remediation_data_source: "database",
  },
  portfolio: {
    headline: "机构组合已纳入 2 条线路，当前平均分 65，其中 1 条需要重点整改。",
    operating_posture: "高风险占比较高，建议按整改项目制而非日常上架制管理。",
    average_score: 65,
    completion_rate_pct: 50,
    high_risk_rate_pct: 100,
    top_dimension: "physical",
    top_dimension_label: "体力",
    top_dimension_score: 70,
  },
  risk_distribution: [
    { risk_level: "可售", count: 0, ratio_pct: 0 },
    { risk_level: "风险可控", count: 0, ratio_pct: 0 },
    { risk_level: "高风险", count: 1, ratio_pct: 100 },
    { risk_level: "不可售", count: 0, ratio_pct: 0 },
  ],
  dimension_averages: mockScores,
  alerts: [
    {
      severity: "critical",
      title: "高风险线路占比需要管理层关注",
      detail: "当前已完成线路中有 1 条处于高风险/不可售区间，占比 100%。",
    },
  ],
  priority_actions: [
    "把体力维度设为下轮机构标准模板的第一整改主题。",
    "补齐待处理线路评估，避免组合指标被未完成样本稀释。",
  ],
  recent_itineraries: [
    {
      id: "test-itinerary-001",
      title: "九寨沟5日游",
      status: "completed",
      created_at: "2026-01-01T00:00:00Z",
      risk_level: "高风险",
      overall_score: 65,
      top_dimension: "physical",
      top_dimension_label: "体力",
      peak_day: "D2",
      peak_value: 78,
    },
    {
      id: "test-itinerary-002",
      title: "黄山3日游",
      status: "processing",
      created_at: "2026-01-02T00:00:00Z",
      risk_level: null,
      overall_score: null,
      top_dimension: null,
      top_dimension_label: null,
      peak_day: null,
      peak_value: null,
    },
  ],
  view_strategy: {
    role: "user",
    scope_mode: "agency",
    title: "机构管理视图",
    permissions: ["本机构组合", "整改复测事实", "报告导出"],
    hidden_sections: ["全局机构排行"],
    can_manage_templates: true,
  },
  template_config_entry: {
    enabled: true,
    href: "/dashboard/templates",
    label: "机构标准模板配置",
    description: "维护高频整改主题、复测闸门和报告输出模板。",
    disabled_reason: null,
  },
};

// ── Upload results ────────────────────────────────────────────────
export const mockUploadResult: UploadResult = {
  itinerary_id: "test-itinerary-001",
  status: "processing",
};

export const mockUploadAndAssessResult: UploadAndAssessResult = {
  itinerary_id: "test-itinerary-001",
  risk_level: "高风险",
  overall_score: 65,
  dimension_scores: mockScores,
  triggered_kill_rules: [],
  stacking_risks: [],
  fix_suggestions: [],
  summary_text: null,
};

// ── Date helpers ──────────────────────────────────────────────────
export function createMockFile(
  name = "test-itinerary.docx",
  content = "第1天：北京 → 成都\n第2天：成都 → 九寨沟",
  type = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
): File {
  return new File([content], name, { type });
}
