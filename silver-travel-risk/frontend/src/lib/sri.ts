import sriBaselineData from "@/data/sri-baselines.json";
import type {
  DimensionScores,
  HeatmapBand,
  RiskLevel,
  SRIBaselineSegmentation,
  SRIProfile,
} from "@/lib/types";

type DimensionKey = keyof DimensionScores;

interface BaselineSegmentData {
  segment: string;
  label: string;
  baseline_score: number;
  dimensions: DimensionScores;
  rationale: string[];
}

interface BandData {
  band: HeatmapBand;
  min: number;
  max: number;
}

export interface SRIModelInput {
  riskLevel?: RiskLevel | string;
  overallScore?: number | null;
  dimensionScores?: Partial<DimensionScores> | null;
  totalDays?: number | null;
  dailyTitles?: readonly string[] | null;
  coverageGapCount?: number | null;
  segment?: string | null;
  agencyAverages?: Partial<DimensionScores> | null;
  reportCount?: number | null;
}

export type SRILevel = "Low" | "Medium" | "High" | "Critical";

export interface SeniorRiskIndexInput {
  age?: number | null;
  chronicConditionCount?: number | null;
  mobilityScore?: number | null;
  medicalAccessScore?: number | null;
  dailyWalkingKm?: number | null;
  consecutiveActiveDays?: number | null;
  maxAltitudeMeters?: number | null;
  nearestHospitalKm?: number | null;
  dimensionScores?: Partial<DimensionScores> | null;
}

export interface SeniorRiskIndexResult {
  score: number;
  level: SRILevel;
  explanation: string;
  riskDrivers: string[];
  mitigationPriorities: string[];
}

const DIMENSIONS: DimensionKey[] = ["physical", "medical", "dignity", "liability", "experience"];

const DIMENSION_LABELS: Record<DimensionKey, string> = {
  physical: "体力",
  medical: "医疗",
  dignity: "尊严",
  liability: "责任",
  experience: "体验",
};

const baselineSegments: BaselineSegmentData[] = sriBaselineData.segments;
const heatmapBands: BandData[] = sriBaselineData.bands as BandData[];

export function calculateSRI(input: SeniorRiskIndexInput = {}): SeniorRiskIndexResult {
  const dimensionScore = average(
    DIMENSIONS.map((dimension) => input.dimensionScores?.[dimension] ?? 0)
  );
  const ageLoad = ageRisk(input.age);
  const chronicLoad = clampScore((input.chronicConditionCount ?? 0) * 8);
  const mobilityLoad = normalizeOptional(input.mobilityScore) ?? mobilityRisk(input);
  const medicalLoad = normalizeOptional(input.medicalAccessScore) ?? medicalAccessRisk(input);
  const terrainLoad = terrainRisk(input.maxAltitudeMeters);

  const score = round1(
    ageLoad * 0.16 +
      chronicLoad * 0.14 +
      mobilityLoad * 0.24 +
      medicalLoad * 0.22 +
      terrainLoad * 0.1 +
      dimensionScore * 0.14
  );
  const level = classifySRILevel(score);
  const riskDrivers = buildRiskDrivers({
    ageLoad,
    chronicLoad,
    mobilityLoad,
    medicalLoad,
    terrainLoad,
    dimensionScore,
  });
  const mitigationPriorities = buildMitigationPriorities(riskDrivers);

  return {
    score,
    level,
    explanation: `SRI score ${score} is ${level}; the main drivers are ${riskDrivers.slice(0, 3).join(", ") || "controlled route exposure"}.`,
    riskDrivers,
    mitigationPriorities,
  };
}

export function classifySRILevel(score: number): SRILevel {
  const value = clampScore(score);
  if (value <= 20) return "Low";
  if (value <= 45) return "Medium";
  if (value <= 70) return "High";
  return "Critical";
}

export function getSRIBaselines(): SRIBaselineSegmentation[] {
  return baselineSegments.map((segment) => ({
    segment: segment.segment,
    label: segment.label,
    source: "internal_reference_model",
    baseline_score: segment.baseline_score,
    score_delta: 0,
    rationale: [...segment.rationale],
  }));
}

export function classifyHeatmapBand(value: number): HeatmapBand {
  const score = clampScore(value);
  return heatmapBands.find((band) => score >= band.min && score <= band.max)?.band ?? "critical";
}

export function buildSRIProfile(input: SRIModelInput = {}): SRIProfile {
  const scores = normalizeDimensionScores(input.dimensionScores);
  const totalDays = Math.max(1, Math.trunc(input.totalDays ?? input.dailyTitles?.length ?? 1));
  const selectedBaseline = selectBaseline(input.segment, scores);
  const score = round1(
    input.overallScore ?? average(DIMENSIONS.map((dimension) => scores[dimension]))
  );
  const heatmapRows = Array.from({ length: totalDays }, (_, index) =>
    buildHeatmapRow(index, totalDays, scores, input.dailyTitles?.[index])
  );
  const peakRow = heatmapRows.reduce((current, row) =>
    row.max_value > current.max_value ? row : current
  );
  const dimensionRank = DIMENSIONS.map((dimension) => ({
    dimension,
    label: DIMENSION_LABELS[dimension],
    score: round1(scores[dimension]),
  })).sort((left, right) => right.score - left.score);
  const coverageGapCount =
    input.coverageGapCount ??
    DIMENSIONS.filter((dimension) => scores[dimension] >= 60).length +
      (String(input.riskLevel ?? "").includes("不可售") ? 1 : 0);

  return {
    score,
    risk_level: input.riskLevel ?? levelForScore(score),
    portfolio: {
      peak_day: peakRow.label,
      peak_day_title: peakRow.title,
      peak_value: peakRow.max_value,
      peak_dimension: peakRow.dominant_dimension,
      peak_dimension_label: DIMENSION_LABELS[peakRow.dominant_dimension],
      high_risk_day_count: heatmapRows.filter((row) => row.max_value >= 60).length,
      coverage_gap_count: coverageGapCount,
    },
    dimension_rank: dimensionRank,
    heatmap: {
      columns: DIMENSIONS.map((dimension) => ({ dimension, label: DIMENSION_LABELS[dimension] })),
      rows: heatmapRows,
      max_value: 100,
    },
    baseline_segmentation: {
      segment: selectedBaseline.segment,
      label: selectedBaseline.label,
      source: "internal_reference_model",
      baseline_score: selectedBaseline.baseline_score,
      score_delta: round1(score - selectedBaseline.baseline_score),
      rationale: [...selectedBaseline.rationale],
    },
    agency_dimension_comparison: buildAgencyComparison(scores, selectedBaseline, input),
    narrative: buildNarrative(score, dimensionRank[0], peakRow.label, coverageGapCount),
  };
}

function buildHeatmapRow(
  index: number,
  totalDays: number,
  scores: DimensionScores,
  title?: string
): SRIProfile["heatmap"]["rows"][number] {
  const cells = DIMENSIONS.map((dimension, dimensionIndex) => {
    const value = clampScore(scores[dimension] * 0.78 + (index % 3) * 4 + dimensionIndex * 2);
    return {
      dimension,
      label: DIMENSION_LABELS[dimension],
      value,
      band: classifyHeatmapBand(value),
      drivers: [driverForDimension(dimension, value)],
    };
  });
  const dominant = cells.reduce((current, cell) => (cell.value > current.value ? cell : current));

  return {
    key: `day-${index + 1}`,
    label: `D${index + 1}`,
    title: title || (totalDays === 1 ? "Route overview" : `Day ${index + 1} risk profile`),
    share_of_trip: round3(1 / totalDays),
    max_value: dominant.value,
    dominant_dimension: dominant.dimension,
    cells,
  };
}

function buildAgencyComparison(
  scores: DimensionScores,
  baseline: BaselineSegmentData,
  input: SRIModelInput
): SRIProfile["agency_dimension_comparison"] {
  const reportCount = Math.max(0, Math.trunc(input.reportCount ?? 0));
  const hasAgencyAverage = Boolean(input.agencyAverages && reportCount > 0);

  return {
    source: hasAgencyAverage ? "agency_database_fact" : "internal_baseline_only",
    report_count: reportCount,
    rows: DIMENSIONS.map((dimension) => {
      const agencyAverage = hasAgencyAverage
        ? normalizeOptional(input.agencyAverages?.[dimension])
        : null;
      const baselineAverage = baseline.dimensions[dimension];
      const deltaToAgency =
        agencyAverage === null ? null : round1(scores[dimension] - agencyAverage);
      const deltaToBaseline = round1(scores[dimension] - baselineAverage);
      return {
        dimension,
        label: DIMENSION_LABELS[dimension],
        score: round1(scores[dimension]),
        agency_average: agencyAverage === null ? null : round1(agencyAverage),
        baseline_average: round1(baselineAverage),
        delta_to_agency: deltaToAgency,
        delta_to_baseline: deltaToBaseline,
        status: comparisonStatus(deltaToAgency ?? deltaToBaseline),
      };
    }),
  };
}

function normalizeDimensionScores(scores?: Partial<DimensionScores> | null): DimensionScores {
  return DIMENSIONS.reduce(
    (acc, dimension) => ({
      ...acc,
      [dimension]: clampScore(scores?.[dimension] ?? 0),
    }),
    {} as DimensionScores
  );
}

function selectBaseline(
  segment: string | null | undefined,
  scores: DimensionScores
): BaselineSegmentData {
  const explicit = baselineSegments.find((candidate) => candidate.segment === segment);
  if (explicit) return explicit;
  if (scores.medical >= 58) return requireBaseline("plateau");
  if (scores.liability >= 50) return requireBaseline("outbound");
  if (scores.physical >= 48 || scores.experience >= 36) return requireBaseline("high_intensity");
  return requireBaseline("standard_senior");
}

function requireBaseline(segment: string): BaselineSegmentData {
  const baseline = baselineSegments.find((candidate) => candidate.segment === segment);
  if (!baseline) throw new Error(`Missing SRI baseline segment: ${segment}`);
  return baseline;
}

function buildNarrative(
  score: number,
  topDimension: { label: string; score: number },
  peakDay: string,
  coverageGapCount: number
): string[] {
  return [
    `SRI ${score} indicates ${levelForScore(score)} disposition for the current route model.`,
    `${topDimension.label} is the leading dimension at ${topDimension.score}.`,
    `${peakDay} is the peak exposure point in the day-level heatmap.`,
    `${coverageGapCount} coverage gap${coverageGapCount === 1 ? "" : "s"} should be cleared before approval.`,
  ];
}

function driverForDimension(dimension: DimensionKey, value: number): string {
  const level = value >= 60 ? "Elevated" : "Controlled";
  const labels: Record<DimensionKey, string> = {
    physical: "mobility load",
    medical: "medical access",
    dignity: "service tolerance",
    liability: "operator liability",
    experience: "guest experience",
  };
  return `${level} ${labels[dimension]}`;
}

function comparisonStatus(delta: number): "better" | "aligned" | "worse" {
  if (delta >= 12) return "worse";
  if (delta <= -8) return "better";
  return "aligned";
}

function ageRisk(age?: number | null): number {
  if (age == null || !Number.isFinite(age)) return 20;
  if (age >= 80) return 85;
  if (age >= 75) return 70;
  if (age >= 70) return 55;
  if (age >= 65) return 38;
  if (age >= 60) return 25;
  return 12;
}

function mobilityRisk(input: SeniorRiskIndexInput): number {
  const walkingKm = Math.max(0, input.dailyWalkingKm ?? 0);
  const activeDays = Math.max(0, input.consecutiveActiveDays ?? 0);
  return clampScore(walkingKm * 12 + Math.max(0, activeDays - 2) * 8);
}

function medicalAccessRisk(input: SeniorRiskIndexInput): number {
  const hospitalKm = input.nearestHospitalKm;
  if (hospitalKm == null || !Number.isFinite(hospitalKm)) return 45;
  if (hospitalKm <= 5) return 15;
  if (hospitalKm <= 10) return 30;
  if (hospitalKm <= 20) return 58;
  return 82;
}

function terrainRisk(maxAltitudeMeters?: number | null): number {
  if (maxAltitudeMeters == null || !Number.isFinite(maxAltitudeMeters)) return 15;
  if (maxAltitudeMeters >= 3500) return 88;
  if (maxAltitudeMeters >= 2500) return 68;
  if (maxAltitudeMeters >= 1500) return 35;
  return 12;
}

function buildRiskDrivers(loads: Record<string, number>): string[] {
  const labels: Record<string, string> = {
    ageLoad: "traveler age exposure",
    chronicLoad: "chronic-condition disclosure burden",
    mobilityLoad: "mobility and walking intensity",
    medicalLoad: "medical access uncertainty",
    terrainLoad: "altitude or terrain exposure",
    dimensionScore: "rule-engine dimension pressure",
  };

  return Object.entries(loads)
    .filter(([, value]) => value >= 45)
    .sort((left, right) => right[1] - left[1])
    .map(([key, value]) => `${labels[key]} (${round1(value)})`);
}

function buildMitigationPriorities(riskDrivers: string[]): string[] {
  if (riskDrivers.length === 0) {
    return ["Maintain disclosure, pacing, medical-contact, and insurance checks before launch."];
  }

  return riskDrivers.map((driver) => {
    if (driver.includes("medical"))
      return "Document nearest-care pathway and emergency transfer owner.";
    if (driver.includes("mobility") || driver.includes("walking"))
      return "Reduce peak walking load and add scheduled rest windows.";
    if (driver.includes("chronic"))
      return "Collect chronic-condition disclosure and medication continuity evidence.";
    if (driver.includes("altitude") || driver.includes("terrain"))
      return "Lower altitude exposure or add oxygen and evacuation controls.";
    if (driver.includes("age"))
      return "Add suitability gate and senior-assistance staffing before sale.";
    return "Assign owner for the highest scoring rule-engine dimension.";
  });
}

function levelForScore(score: number): RiskLevel {
  if (score >= 80) return "不可售";
  if (score >= 60) return "高风险";
  if (score >= 35) return "风险可控";
  return "可售";
}

function normalizeOptional(value: number | null | undefined): number | null {
  return typeof value === "number" && Number.isFinite(value) ? clampScore(value) : null;
}

function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

function average(values: number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function round3(value: number): number {
  return Math.round(value * 1000) / 1000;
}
