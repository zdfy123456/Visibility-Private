/** 行程数据 */
export interface Itinerary {
  id: string;
  title: string | null;
  original_filename: string | null;
  status: "uploaded" | "processing" | "completed" | "failed";
  age_group: string | null;
  health_tags: string[];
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
}

/** 风险评估报告 */
export interface RiskReport {
  id: string;
  itinerary_id: string;
  risk_level: "可售" | "风险可控" | "高风险" | "不可售";
  overall_score: number;
  dimension_scores: DimensionScores | null;
  triggered_kill_rules: KillRule[];
  stacking_risks: StackingRisk[];
  fix_suggestions: FixSuggestion[];
  summary_text: string | null;
  created_at: string;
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
  "可售":   "bg-risk-sellable",
  "风险可控": "bg-risk-controllable",
  "高风险":  "bg-risk-high",
  "不可售":  "bg-risk-unsellable",
};

export const RISK_RING_COLORS: Record<string, string> = {
  "可售":   "ring-green-500",
  "风险可控": "ring-yellow-500",
  "高风险":  "ring-orange-500",
  "不可售":  "ring-red-500",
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

/** 年龄组选项 */
export const AGE_GROUP_OPTIONS = [
  { value: "60-65", label: "60-65 岁" },
  { value: "66-70", label: "66-70 岁" },
  { value: "71-75", label: "71-75 岁" },
  { value: "76-80", label: "76-80 岁" },
  { value: "80+", label: "80+ 岁" },
];
