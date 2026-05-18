// ============================================================
// 银发行程风险裁判系统 — 前后端共享 TypeScript 类型定义
// 自动生成于 specs/*.json (2026-05-13)
// 与 shared/schemas/pydantic_models.py 字段完全一致
// ============================================================

// ─── 枚举 ────────────────────────────────────────────────

export type RiskLevel = "可售" | "风险可控" | "高风险" | "不可售";

export type AgeGroup = "" | "60-65" | "65-70" | "70-75" | "75-80" | "80+";

export type DimensionKey =
  | "physical"
  | "medical"
  | "dignity"
  | "liability"
  | "experience";

export type FixTarget = DimensionKey | "itinerary";

export type ItineraryStatus =
  | "uploaded"
  | "processing"
  | "completed"
  | "failed";

// ─── 核心领域类型 ────────────────────────────────────────

/** 每日行程明细 (对应 specs/llm_output_schema.json#/properties/daily_schedules/items) */
export interface DailySchedule {
  day: number;
  activities: string;
  walking_meters: number;
  start_time: string;
}

/**
 * LLM 提取的结构化行程数据
 * 字段名与 specs/llm_output_schema.json 完全一致
 * 每个字段的 used_by 规则见 specs/interface_registry.json#/field_cross_reference
 */
export interface StructuredItinerary {
  trip_name: string;
  total_days: number;
  max_altitude: number | null;
  max_daily_walking_meters: number | null;
  max_consecutive_active_days: number | null;
  avg_free_time_hours: number | null;
  daily_avg_sites: number | null;
  earliest_departure_time: string | null;
  has_rest_day: boolean | null;
  nearest_hospital_km: number | null;
  medical_access_guaranteed: boolean | null;
  has_emergency_procedure: boolean | null;
  has_forced_shopping: boolean | null;
  room_sharing_forced: boolean | null;
  has_senior_meal_option: boolean | null;
  insurance_included: boolean | null;
  has_24h_service: boolean | null;
  extraction_confidence: number;
  daily_schedules: DailySchedule[];
}

/** 5 维风险评分 (对应 specs/interfaces/risk_engine.json#/output/properties/dimension_scores) */
export interface DimensionScores {
  physical: number;   // 体力风险 (权重 25%)
  medical: number;    // 医疗风险 (权重 30%)
  dignity: number;    // 尊严风险 (权重 20%)
  liability: number;  // 责任风险 (权重 15%)
  experience: number; // 体验风险 (权重 10%)
}

/** 一票否决规则 (对应 specs/interfaces/risk_engine.json#/output/properties/triggered_kill_rules) */
export interface KillRule {
  rule_id: string;
  reason: string;
}

/** 维度评分规则明细 */
export interface DimensionRule {
  rule_id: string;
  dimension: DimensionKey;
  score: number;
  chronic_bonus_applied: boolean;
}

/** 风险叠加 (对应 specs/interfaces/risk_engine.json#/output/properties/stacking_risks) */
export interface StackingRisk {
  bonus_score: number;
  description: string;
}

/** 不可售行程段落 (对应 specs/interfaces/report_generator.json#/properties/unsellable_segments) */
export interface UnsellableSegment {
  day: number;
  reason: string;
  segment_detail: string;
}

/** 改进建议 (对应 specs/interfaces/report_generator.json#/properties/fix_suggestions) */
export interface FixSuggestion {
  target: FixTarget;
  suggestion: string;
  expected_score_reduction?: number;
  rule_ids_addressed?: string[];
}

/** 风险评估完整结果 (对应 specs/interfaces/risk_engine.json#/output) */
export interface RiskAssessResult {
  risk_level: RiskLevel;
  overall_score: number;
  dimension_scores: DimensionScores;
  triggered_kill_rules: KillRule[];
  triggered_dimension_rules: DimensionRule[];
  stacking_risks: StackingRisk[];
  risk_threshold_map: Record<RiskLevel, string>;
}

// ─── 报告类型 ─────────────────────────────────────────────

/** 完整风险报告 (对应 specs/interfaces/report_generator.json#/output/properties/report_json + api_contracts/report.json) */
export interface RiskReport {
  itinerary_id: string;
  trip_name: string;
  total_days: number;
  risk_level: RiskLevel;
  overall_score: number;
  dimension_scores: DimensionScores;
  triggered_kill_rules: KillRule[];
  stacking_risks: StackingRisk[];
  worst_case_warnings: string[];
  unsellable_segments: UnsellableSegment[];
  fix_suggestions: FixSuggestion[];
  summary_text: string;
  generated_at: string; // ISO 8601
}

// ─── 行程类型 ─────────────────────────────────────────────

export interface Itinerary {
  id: string;
  title: string;
  original_filename: string;
  status: ItineraryStatus;
  age_group: AgeGroup | null;
  health_tags: string[];
  created_at: string; // ISO 8601
}

// ─── API 统一信封 ────────────────────────────────────────

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
}

export interface APIResponse<T> {
  success: boolean;
  data: T | null;
  error: string | null;
  meta?: PaginationMeta;
}

// ─── API 请求/响应 (按路由，对应 specs/api_contracts/*.json) ──

// POST /api/upload → response_200
export interface UploadResponseData {
  itinerary_id: string;
  status: ItineraryStatus;
}

// GET /api/itineraries → response_200
export type ListItinerariesResponse = APIResponse<
  { items: Itinerary[] } & { meta: PaginationMeta }
>;

// GET /api/itineraries/{id} → response_200
export type GetItineraryResponse = APIResponse<Itinerary>;

// DELETE /api/itineraries/{id} → response_200
export interface DeleteItineraryData {
  deleted: true;
}

// POST /api/assess/{id} / GET /api/assess/{id} → response_200
export interface AssessResponseData extends RiskAssessResult {
  itinerary_id: string;
  fix_suggestions: FixSuggestion[];
  summary_text: string;
}

// GET /api/report/{id} → response_200
export type ReportResponse = APIResponse<RiskReport>;

// ─── 工具接口类型 ─────────────────────────────────────────

/** Agent 工具统一结果信封 */
export interface ToolResult<T = unknown> {
  success: boolean;
  data: T | null;
  error: string | null;
  metadata: Record<string, unknown>;
}

// DocumentParser (specs/interfaces/document_parser.json)
export interface DocumentParserInput {
  file_path: string;
  original_filename?: string;
}

export interface DocumentParserOutput {
  raw_text: string;
  page_count?: number;
  parse_duration_ms?: number;
}

// LLMExtractor (specs/interfaces/llm_extractor.json)
export interface LLMExtractorInput {
  raw_text: string;
  health_tags?: string[];
}

export type LLMExtractorOutput = StructuredItinerary;

// RiskEngine (specs/interfaces/risk_engine.json)
export interface RiskEngineInput {
  structured_data: StructuredItinerary;
  health_tags?: string[];
}

export type RiskEngineOutput = RiskAssessResult;

// ReportGenerator (specs/interfaces/report_generator.json)
export interface ReportGeneratorInput {
  risk_result: RiskAssessResult;
  structured_data: StructuredItinerary;
  itinerary_id: string;
  original_filename?: string;
}

export interface ReportGeneratorOutput {
  report_json: RiskReport;
  report_html: string;
}

// AgentPipeline (specs/interfaces/agent_pipeline.json)
export interface AgentPipelineInput {
  file_path: string;
  original_filename: string;
  age_group?: AgeGroup;
  health_tags?: string[];
}

export interface AgentPipelineOutput {
  itinerary_id: string;
  risk_level: RiskLevel;
  overall_score: number;
  dimension_scores: DimensionScores;
  triggered_kill_rules: KillRule[];
  stacking_risks: StackingRisk[];
  fix_suggestions: FixSuggestion[];
}

// ─── 常量 ─────────────────────────────────────────────────

export const DIMENSION_WEIGHTS: Record<DimensionKey, number> = {
  physical: 0.25,
  medical: 0.30,
  dignity: 0.20,
  liability: 0.15,
  experience: 0.10,
};

export const DIMENSION_LABELS: Record<DimensionKey, string> = {
  physical: "体力风险",
  medical: "医疗风险",
  dignity: "尊严风险",
  liability: "责任风险",
  experience: "体验风险",
};

export const RISK_THRESHOLD_MAP: Record<RiskLevel, string> = {
  可售: "0-20",
  风险可控: "21-45",
  高风险: "46-70",
  不可售: "71-100",
};

export const ITINERARY_STATUS_LABELS: Record<ItineraryStatus, string> = {
  uploaded: "已上传",
  processing: "处理中",
  completed: "已完成",
  failed: "失败",
};
