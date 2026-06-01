import insuranceData from "@/data/insurance-exposures.json";
import type {
  DimensionScores,
  InsuranceExposure,
  InsuranceLiability,
  RiskLevel,
} from "@/lib/types";

interface InsuranceExposureData {
  id: string;
  title: string;
  default_severity: string;
  elevated_severity: string;
  description: string;
  underwriting_note: string;
}

export interface InsuranceModelInput {
  riskLevel?: RiskLevel | string;
  dimensionScores?: Partial<DimensionScores> | null;
  healthTags?: readonly string[] | null;
  maxAltitude?: number | null;
  nearestHospitalKm?: number | null;
  insuranceIncluded?: boolean | null;
}

export type InsuranceRiskLevel = "Low" | "Medium" | "High" | "Critical";

export interface InsuranceRiskAssessmentInput extends InsuranceModelInput {
  travelerAge?: number | null;
  tripCostPerPerson?: number | null;
  hasEvacuationCoverage?: boolean | null;
  hasPreExistingConditionCoverage?: boolean | null;
}

export interface InsuranceRiskAssessmentResult {
  score: number;
  level: InsuranceRiskLevel;
  exposureSummary: string;
  exposures: InsuranceExposure[];
  underwritingConcerns: string[];
  mitigationPriorities: string[];
}

const exposureData: InsuranceExposureData[] = insuranceData.exposures;

export function getInsuranceExposureModel(): InsuranceExposure[] {
  return exposureData.map((exposure) => toInsuranceExposure(exposure, exposure.default_severity));
}

export function buildInsuranceLiability(input: InsuranceModelInput = {}): InsuranceLiability {
  return {
    overview: insuranceData.overview,
    exposures: exposureData.map((exposure) =>
      toInsuranceExposure(
        exposure,
        isElevated(exposure.id, input) ? exposure.elevated_severity : exposure.default_severity
      )
    ),
  };
}

export function assessInsuranceRisk(
  input: InsuranceRiskAssessmentInput = {}
): InsuranceRiskAssessmentResult {
  const liability = buildInsuranceLiability(input);
  const severityLoad = liability.exposures.reduce(
    (sum, exposure) => sum + severityScore(exposure.severity),
    0
  );
  const coveragePenalty = input.insuranceIncluded === false ? 24 : 0;
  const evacuationPenalty = input.hasEvacuationCoverage === false ? 14 : 0;
  const preExistingPenalty =
    input.hasPreExistingConditionCoverage === false && (input.healthTags?.length ?? 0) > 0 ? 16 : 0;
  const agePenalty = input.travelerAge != null && input.travelerAge >= 75 ? 8 : 0;
  const costPenalty = input.tripCostPerPerson != null && input.tripCostPerPerson >= 12000 ? 6 : 0;
  const score = clampScore(
    severityLoad / liability.exposures.length +
      coveragePenalty +
      evacuationPenalty +
      preExistingPenalty +
      agePenalty +
      costPenalty
  );
  const level = classifyInsuranceLevel(score);
  const underwritingConcerns = buildUnderwritingConcerns(input, liability.exposures);

  return {
    score,
    level,
    exposureSummary: `${level} insurance risk with ${liability.exposures.filter((item) => item.severity === "High").length} high-severity exposure(s).`,
    exposures: liability.exposures,
    underwritingConcerns,
    mitigationPriorities: buildInsuranceMitigations(underwritingConcerns),
  };
}

function toInsuranceExposure(exposure: InsuranceExposureData, severity: string): InsuranceExposure {
  return {
    title: exposure.title,
    severity,
    description: exposure.description,
    underwriting_note: exposure.underwriting_note,
  };
}

function isElevated(id: string, input: InsuranceModelInput): boolean {
  const scores = input.dimensionScores ?? {};
  switch (id) {
    case "chronic_disclosure":
      return Boolean(input.healthTags?.length) || (scores.medical ?? 0) >= 60;
    case "altitude_exclusion":
      return (input.maxAltitude ?? 0) >= 2500 || (scores.medical ?? 0) >= 70;
    case "evacuation_exposure":
      return (input.nearestHospitalKm ?? 0) > 10 || (scores.liability ?? 0) >= 60;
    case "policy_mismatch":
      return input.insuranceIncluded === false || String(input.riskLevel ?? "").includes("不可售");
    default:
      return false;
  }
}

function classifyInsuranceLevel(score: number): InsuranceRiskLevel {
  if (score <= 20) return "Low";
  if (score <= 45) return "Medium";
  if (score <= 70) return "High";
  return "Critical";
}

function severityScore(severity: string): number {
  if (severity === "High") return 72;
  if (severity === "Medium") return 42;
  if (severity === "Low") return 15;
  return 30;
}

function buildUnderwritingConcerns(
  input: InsuranceRiskAssessmentInput,
  exposures: InsuranceExposure[]
): string[] {
  const concerns = exposures
    .filter((exposure) => exposure.severity === "High")
    .map((exposure) => exposure.title);

  if (input.insuranceIncluded === false) concerns.push("No confirmed base travel insurance");
  if (input.hasEvacuationCoverage === false) concerns.push("Emergency evacuation coverage missing");
  if (input.hasPreExistingConditionCoverage === false && (input.healthTags?.length ?? 0) > 0) {
    concerns.push("Pre-existing condition coverage missing");
  }

  return [...new Set(concerns)];
}

function buildInsuranceMitigations(concerns: string[]): string[] {
  if (concerns.length === 0) {
    return [
      "Keep policy wording, emergency contact, and disclosure evidence attached to the route file.",
    ];
  }

  return concerns.map((concern) => {
    if (concern.includes("Chronic") || concern.includes("Pre-existing")) {
      return "Confirm chronic-condition disclosure and pre-existing condition coverage before sale.";
    }
    if (concern.includes("Altitude")) {
      return "Validate altitude exclusions, oxygen support, and evacuation rider wording.";
    }
    if (concern.includes("Evacuation")) {
      return "Add emergency evacuation coverage and document transfer pathway.";
    }
    if (concern.includes("Policy") || concern.includes("No confirmed")) {
      return "Map itinerary risk factors to policy exclusions and retained operator liability.";
    }
    return "Assign underwriting owner and close the evidence gap before approval.";
  });
}

function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}
