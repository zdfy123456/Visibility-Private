/** 风险等级 */
export type RiskLevel = "可售" | "风险可控" | "高风险" | "不可售";

/** 处理状态 */
export type ProcessingStatus = "uploaded" | "processing" | "completed" | "failed";

/** 上传状态 */
export type UploadStatus = "idle" | "uploading" | "done" | "error";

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

export type HeatmapBand = "stable" | "guarded" | "elevated" | "critical";

export interface SRIHeatmapCell {
  dimension: keyof DimensionScores;
  label: string;
  value: number;
  band: HeatmapBand;
  drivers: string[];
}

export interface SRIHeatmapRow {
  key: string;
  label: string;
  title: string;
  share_of_trip: number;
  max_value: number;
  dominant_dimension: keyof DimensionScores;
  cells: SRIHeatmapCell[];
}

export interface SRIPortfolio {
  peak_day: string;
  peak_day_title: string;
  peak_value: number;
  peak_dimension: keyof DimensionScores;
  peak_dimension_label: string;
  high_risk_day_count: number;
  coverage_gap_count: number;
}

export interface SRIDimensionRank {
  dimension: keyof DimensionScores;
  label: string;
  score: number;
}

export interface SRIBaselineSegmentation {
  segment: string;
  label: string;
  source: string;
  baseline_score: number;
  score_delta: number;
  rationale: string[];
}

export interface SRIAgencyDimensionComparisonRow {
  dimension: keyof DimensionScores;
  label: string;
  score: number;
  agency_average: number | null;
  baseline_average: number;
  delta_to_agency: number | null;
  delta_to_baseline: number;
  status: "better" | "aligned" | "worse";
}

export interface SRIAgencyDimensionComparison {
  source: "agency_database_fact" | "internal_baseline_only" | string;
  report_count: number;
  rows: SRIAgencyDimensionComparisonRow[];
}

export interface SRIProfile {
  score: number;
  risk_level: RiskLevel | string;
  portfolio: SRIPortfolio;
  dimension_rank: SRIDimensionRank[];
  heatmap: {
    columns: Array<{ dimension: keyof DimensionScores; label: string }>;
    rows: SRIHeatmapRow[];
    max_value: number;
  };
  baseline_segmentation?: SRIBaselineSegmentation;
  agency_dimension_comparison?: SRIAgencyDimensionComparison;
  narrative: string[];
}

export type DashboardAlertSeverity = "info" | "warning" | "critical";

export interface DashboardScope {
  mode: "admin" | "agency" | "personal";
  label: string;
  agency_id: string | null;
}

export interface DashboardMetrics {
  total_itineraries: number;
  pending_count: number;
  completed_count: number;
  high_risk_count: number;
  unsellable_count: number;
  average_score: number;
  completion_rate_pct: number;
  high_risk_rate_pct: number;
  remediation_total: number;
  remediation_closed: number;
  remediation_closure_rate_pct: number;
  retest_total: number;
  retest_passed: number;
  retest_pass_rate_pct: number;
  remediation_data_source: "database" | "database_empty" | string;
}

export interface DashboardPortfolio {
  headline: string;
  operating_posture: string;
  average_score: number;
  completion_rate_pct: number;
  high_risk_rate_pct: number;
  top_dimension: keyof DimensionScores;
  top_dimension_label: string;
  top_dimension_score: number;
}

export interface DashboardDistributionItem {
  risk_level: RiskLevel;
  count: number;
  ratio_pct: number;
}

export interface DashboardAlert {
  severity: DashboardAlertSeverity;
  title: string;
  detail: string;
}

export interface DashboardRecentItinerary {
  id: string;
  title: string;
  status: ProcessingStatus;
  created_at: string;
  risk_level: RiskLevel | null;
  overall_score: number | null;
  top_dimension: keyof DimensionScores | null;
  top_dimension_label: string | null;
  peak_day: string | null;
  peak_value: number | null;
}

export interface DashboardViewStrategy {
  role: string;
  scope_mode: DashboardScope["mode"];
  title: string;
  permissions: string[];
  hidden_sections: string[];
  can_manage_templates: boolean;
}

export interface DashboardTemplateConfigEntry {
  enabled: boolean;
  href: string;
  label: string;
  description: string;
  disabled_reason: string | null;
}

export interface DashboardSummary {
  scope: DashboardScope;
  metrics: DashboardMetrics;
  portfolio: DashboardPortfolio;
  risk_distribution: DashboardDistributionItem[];
  dimension_averages: DimensionScores;
  alerts: DashboardAlert[];
  priority_actions: string[];
  recent_itineraries: DashboardRecentItinerary[];
  view_strategy: DashboardViewStrategy;
  template_config_entry: DashboardTemplateConfigEntry;
}

export interface ExecutiveSummary {
  headline: string;
  board_statement: string;
  top_exposures: string[];
  recommendation: string;
}

export interface Methodology {
  frameworks: string[];
  data_sources: string[];
  assumptions: string[];
  scoring_logic: string[];
  formula: string;
}

export interface SRIFactor {
  name: string;
  value: number;
  weight: number;
  note: string;
}

export interface EnterpriseSRIProfile {
  score: number;
  percentile: number;
  severity: string;
  threshold: string;
  classification: string;
  formula: string;
  factors: SRIFactor[];
}

export interface GovernanceModel {
  oversight: string[];
  control_principles: string[];
  decision_gates: string[];
}

export interface DestinationIntelligence {
  profile: string;
  climate_exposure: string;
  infrastructure_readiness: string;
  medical_access_score: string;
  notes: string;
}

export interface MedicalAccessibility {
  status: string;
  analysis: string;
  key_points: string[];
}

export interface TransportationExposure {
  summary: string;
  key_points: string[];
}

export interface InsuranceExposure {
  title: string;
  severity: string;
  description: string;
  underwriting_note: string;
}

export interface InsuranceLiability {
  overview: string;
  exposures: InsuranceExposure[];
}

export interface EmergencyResponseTier {
  tier: string;
  action: string;
}

export interface EmergencyResponse {
  architecture: string;
  tiers: EmergencyResponseTier[];
}

export interface HeatmapRisk {
  risk_id: string;
  risk: string;
  category: string;
  probability: number;
  impact: number;
  velocity: number;
  mitigation_effectiveness: number;
  control_effectiveness: number;
  residual_risk: number;
  priority_rank: number;
}

export interface KRIMetric {
  name: string;
  current: string;
  threshold: string;
  status: "stable" | "alert" | "breach" | "monitor";
  rationale: string;
}

export interface JourneyRiskStage {
  stage: string;
  risk_score: number;
  key_risks: string[];
  mitigation_strategy: string;
  emergency_response: string;
  insurance_exposure: string;
  operational_recommendation: string;
}

export interface ScenarioAnalysis {
  scenario: string;
  probability: string;
  impact: string;
  narrative: string;
  controls: string[];
  residual_risk: string;
}

export interface BenchmarkMarket {
  market: string;
  healthcare_accessibility: number;
  mobility_readiness: number;
  emergency_response_maturity: number;
  aging_friendly_infrastructure: number;
  insurance_sophistication: number;
  average_readiness: number;
}

export interface Benchmarking {
  note: string;
  markets: BenchmarkMarket[];
}

export interface StrategicRecommendation {
  priority: string;
  action: string;
  rationale: string;
  owner: string;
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
  sri_profile?: SRIProfile | null;
  report_title?: string;
  framework_name?: string;
  executive_summary?: ExecutiveSummary;
  strategic_context?: { positioning: string; decision_use: string };
  aging_society_context?: { statement: string; implication: string };
  methodology?: Methodology;
  sri?: EnterpriseSRIProfile;
  risk_governance?: GovernanceModel;
  destination_intelligence?: DestinationIntelligence;
  medical_accessibility?: MedicalAccessibility;
  transportation_exposure?: TransportationExposure;
  insurance_liability?: InsuranceLiability;
  emergency_response?: EmergencyResponse;
  risk_heatmap?: HeatmapRisk[];
  kri_dashboard?: KRIMetric[];
  journey_risk_map?: JourneyRiskStage[];
  scenario_analysis?: ScenarioAnalysis[];
  benchmarking?: Benchmarking;
  strategic_recommendations?: StrategicRecommendation[];
  legal_disclaimer?: string[];
  format?: string;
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
  events: Array<{
    agent?: string;
    step?: string;
    status: string;
    timestamp?: number;
    retry?: number;
  }>;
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
    hospital: {
      hospitals: Array<{ name: string; distance_km: number; level: string }>;
      source: string;
    };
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
  action: string; // PROCEED | RETRY | RAG_ENHANCE | SKIP_TO_REPORT | FALLBACK | ABORT | DONE
  reason: string;
  from: string; // agent role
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

/** 上传输入结果 */
export interface UploadInputResult {
  input_text: string;
  file_name: string | null;
  text_length: number;
  source: "text" | "file";
}

/** 文件类型限制 */
export const ALLOWED_WORD_EXTENSIONS = [".docx", ".doc"];
export const ALLOWED_WORD_MIME_TYPES = [
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/msword",
];
export const MAX_WORD_FILE_SIZE_MB = 5;
export const MAX_WORD_FILE_SIZE_BYTES = MAX_WORD_FILE_SIZE_MB * 1024 * 1024;

/** 年龄组选项 */
export const AGE_GROUP_OPTIONS = [
  { value: "60-65", label: "60-65 岁" },
  { value: "66-70", label: "66-70 岁" },
  { value: "71-75", label: "71-75 岁" },
  { value: "76-80", label: "76-80 岁" },
  { value: "80+", label: "80+ 岁" },
];
