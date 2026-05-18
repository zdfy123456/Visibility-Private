import type {
  AgentTrace,
  AgentPipelineStep,
  AssessmentResult,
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
  generated_at: "2026-01-01T00:00:10Z",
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
