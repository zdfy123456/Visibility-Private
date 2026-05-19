/** 风险等级 */
export type RiskLevel = "可售" | "风险可控" | "高风险" | "不可售";

/** 处理状态 */
export type ProcessingStatus = "uploaded" | "processing" | "completed" | "failed";

/** 上传状态 */
export type UploadStatus = "idle" | "uploading" | "assessing" | "done" | "error";

/** 行程数据 */
export interface Itinerary {
  id: string;
  title: string | null;
  original_filename: string | null;
  status: ProcessingStatus;
  age_group: string | null;
  health_tags: string[] | null;
  created_at: string;
}

/** 5 维评分 */
export interface DimensionScores {
  physical: number;
  medical: number;
  dignity: number;
  liability: number;
  experience: number;
}

/** 否决规则 */
export interface KillRule {
  rule_id: string;
  reason: string;
}

/** 风险叠加 */
export interface StackingRisk {
  conditions: string[];
  bonus_score: number;
  description: string;
}

/** 改进建议 */
export interface FixSuggestion {
  target: string;
  suggestion: string;
  expected_score_reduction?: number; // 后端 report_generator 返回
}

/** 最坏情况预警 */
export interface WorstCaseWarning {
  day?: number;
  description: string;
  severity?: "low" | "medium" | "high" | "critical";
}

/** 不可售行程段 */
export interface UnsellableSegment {
  day?: number;
  activity?: string;
  reason: string;
}

/** 风险评估报告 */
export interface RiskReport {
  id: string;
  itinerary_id: string;
  risk_level: RiskLevel;
  overall_score: number;
  dimension_scores: DimensionScores | null;
  triggered_kill_rules: KillRule[];
  stacking_risks: StackingRisk[];
  fix_suggestions: FixSuggestion[];
  summary_text: string | null;
  created_at: string;
}

/** 完整报告数据 (GET /api/report/{id}) */
export interface ReportData extends RiskReport {
  trip_name?: string;
  total_days?: number;
  worst_case_warnings: WorstCaseWarning[];
  unsellable_segments: UnsellableSegment[];
  generated_at?: string;
}

/** 评估结果 (评估接口返回) */
export interface AssessmentResult {
  itinerary_id: string;
  risk_level: RiskLevel;
  overall_score: number;
  dimension_scores: DimensionScores;
  triggered_kill_rules: KillRule[];
  stacking_risks: StackingRisk[];
  fix_suggestions: FixSuggestion[];
  summary_text: string | null;
}

/** 上传结果 */
export interface UploadResult {
  itinerary_id: string;
  status: ProcessingStatus;
}

/** 上传+评估结果 */
export interface UploadAndAssessResult extends AssessmentResult {
  itinerary_id: string;
}

/** 行程列表项 */
export interface ItineraryListItem {
  id: string;
  title: string | null;
  original_filename: string | null;
  status: ProcessingStatus;
  age_group: string | null;
  health_tags: string[];
  created_at: string;
}

/** 分页行程列表 */
export interface PaginatedItineraries {
  items: ItineraryListItem[];
  meta: { page: number; limit: number; total: number };
}

/** Agent 流水线步骤状态 */
export type AgentStepStatus = "pending" | "running" | "completed" | "failed";

/** Agent 流水线步骤 */
export interface AgentPipelineStep {
  step: string;
  label: string;
  status: AgentStepStatus;
  started_at: string | null;
  completed_at: string | null;
  error: string | null;
  progress?: number;
}

/** Agent 追踪 */
export interface AgentTrace {
  itinerary_id: string;
  overall_status: "idle" | "running" | "completed" | "failed";
  steps: AgentPipelineStep[];
  result: AssessmentResult | null;
}

/** API 统一响应 */
export interface APIResponse<T = unknown> {
  success: boolean;
  data: T | null;
  error: string | null;
  meta: Record<string, unknown> | null;
}

/** 风险等级配色 */
export const RISK_COLORS: Record<string, string> = {
  可售: "bg-risk-sellable",
  风险可控: "bg-risk-controllable",
  高风险: "bg-risk-high",
  不可售: "bg-risk-unsellable",
};

export const RISK_RING_COLORS: Record<string, string> = {
  可售: "ring-green-500",
  风险可控: "ring-yellow-500",
  高风险: "ring-orange-500",
  不可售: "ring-red-500",
};

/** 风险等级 - 颜色 hex 值映射 */
export const RISK_LEVEL_HEX: Record<RiskLevel, string> = {
  可售: "#22c55e",
  风险可控: "#eab308",
  高风险: "#f97316",
  不可售: "#ef4444",
};

/** 维度中文标签 */
export const DIM_LABELS: Record<string, string> = {
  physical: "体力",
  medical: "医疗",
  dignity: "尊严",
  liability: "责任",
  experience: "体验",
};

/** 维度颜色 */
export const DIM_COLORS: Record<string, string> = {
  physical: "#22c55e",
  medical: "#ef4444",
  dignity: "#8b5cf6",
  liability: "#f97316",
  experience: "#3b82f6",
};

/** 慢病标签选项 */
export const HEALTH_TAG_OPTIONS = [
  { value: "心脏病", label: "心脏病" },
  { value: "高血压", label: "高血压" },
  { value: "糖尿病", label: "糖尿病" },
  { value: "关节炎", label: "关节炎" },
  { value: "呼吸系统疾病", label: "呼吸系统疾病" },
  { value: "骨质疏松", label: "骨质疏松" },
];

/** 事件类型 */
export type EventType =
  | "assessment.completed"
  | "report.ready"
  | "kill_rule.triggered"
  | "feedback.collected"
  | "agent.step"
  | "agent.error"
  | "agent.trace"
  | "ping";

/** WebSocket 事件信封 */
export interface EventEnvelope {
  event_id: string;
  event_type: EventType;
  trace_id: string;
  itinerary_id: string;
  timestamp: string;
  payload: Record<string, unknown>;
  retry_count: number;
}

/** agent.trace 载荷 */
export interface AgentTracePayload {
  current_step: string;
  status: "running" | "done" | "error" | "fallback";
  progress_pct: number;
  elapsed_ms: number;
  events: Array<{ agent?: string; step?: string; status: string; timestamp?: number; retry?: number }>;
  errors: Array<{ step: string; error: string; timestamp?: number }>;
  decisions?: Array<{ action: string; reason: string; from: string; to: string | null }>;
}

/** agent.step 载荷 */
export interface AgentStepPayload {
  step: string;
  status: string;
  duration_ms?: number;
  retry_count?: number;
  metadata?: Record<string, unknown>;
}

/** assessment.completed 载荷 */
export interface AssessmentCompletedPayload {
  itinerary_id: string;
  risk_level: string;
  overall_score: number;
  dimension_scores: Record<string, number>;
  triggered_kill_rules: Array<Record<string, unknown>>;
  pipeline_duration_ms: number;
  orchestrator: string;
}

/** 行中打卡请求 */
export interface LiveCheckinRequest {
  itinerary_id: string;
  day: number;
  lat: number;
  lon: number;
  activity: string;
  health_status: string;
  notes: string;
}

/** 行中打卡结果 */
export interface LiveCheckinResult {
  snapshot_id: string;
  itinerary_id: string;
  timestamp: string;
  day: number;
  location: { lat: number; lon: number; altitude: number };
  activity: string;
  dynamic_risk_level: RiskLevel;
  dynamic_overall_score: number;
  dimension_scores: DimensionScores;
  triggered_kill_rules: KillRule[];
  triggered_stacking_risks: StackingRisk[];
  realtime_data: {
    altitude: { elevation_meters: number; source: string };
    weather: { temperature: number; humidity: number; condition: string; source: string };
    hospital: { hospitals: Array<{ name: string; distance_km: number; level: string }>; source: string };
  };
  fix_suggestions: FixSuggestion[];
  alert_triggered: boolean;
  alert_message: string;
}

/** 风险快照 */
export interface RiskSnapshot {
  snapshot_id: string;
  itinerary_id: string;
  day: number;
  lat: number;
  lon: number;
  altitude: number;
  activity: string;
  health_status: string;
  risk_level: RiskLevel;
  overall_score: number;
  dimension_scores: DimensionScores;
  triggered_kill_rules: KillRule[];
  triggered_stacking_risks: StackingRisk[];
  fix_suggestions: FixSuggestion[];
  weather: Record<string, unknown>;
  nearest_hospital: Record<string, unknown>;
  notes: string;
  created_at: string;
}

/** 行中评估状态 */
export interface LiveStatus {
  itinerary_id: string;
  snapshots: RiskSnapshot[];
  checkin_count: number;
  latest: RiskSnapshot | null;
  trend: Array<{ day: number; score: number; level: string }>;
}

/** Supervisor 决策记录 */
export interface SupervisorDecision {
  action: string;       // PROCEED | RETRY | RAG_ENHANCE | SKIP_TO_REPORT | FALLBACK | ABORT | DONE
  reason: string;
  from: string;         // agent role
  to: string | null;
  metadata?: Record<string, unknown>;
}

/** Supervisor ReAct 状态 */
export interface SupervisorState {
  current_agent: string;
  retry_count: number;
  error_count: number;
  decisions: SupervisorDecision[];
}

/** 年龄组选项 */
export const AGE_GROUP_OPTIONS = [
  { value: "60-65", label: "60-65 岁" },
  { value: "66-70", label: "66-70 岁" },
  { value: "71-75", label: "71-75 岁" },
  { value: "76-80", label: "76-80 岁" },
  { value: "80+", label: "80+ 岁" },
];
