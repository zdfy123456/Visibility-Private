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
