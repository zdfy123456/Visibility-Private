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
  "Policy references are illustrative placeholders and require legal review before formal use.";

export const executiveKpis: PrototypeKpi[] = [
  {
    label: "SRI Total Score",
    value: "67.4",
    level: "SEVERE",
    definition: "Composite Senior Risk Index across age, chronic disease, mobility, destination, healthcare, transit and insurance exposure.",
    implication: "Residual exposure exceeds standard group-travel tolerance and requires executive review before commercialization.",
    evidence: "Structured itinerary, health disclosure completeness, destination medical access, policy fit and operator control records.",
    action: "Move to Conditional Go only after insurance, medical evacuation and emergency escalation evidence is closed.",
  },
  {
    label: "Medical Risk Exposure",
    value: "74",
    level: "SEVERE",
    definition: "Probability-weighted exposure to cardiovascular incident, stroke risk, medication continuity failure and emergency accessibility gap.",
    implication: "Medical response assumptions are not strong enough for high-age cohorts without partner confirmation.",
    evidence: "Nearest hospital travel time, medical partner SLA, chronic condition disclosure and medication continuity checklist.",
    action: "Require medical partner sign-off and define escalation threshold before final approval.",
  },
  {
    label: "Transit Complexity",
    value: "61",
    level: "HIGH",
    definition: "Transfer count, walking load, terminal complexity, luggage handling and schedule compression.",
    implication: "The itinerary can amplify physiological fatigue exposure and fall impact exposure.",
    evidence: "Route map, transfer durations, walking distance estimates and mobility-assistance availability.",
    action: "Reduce transfer density and add field owner checkpoints during peak travel windows.",
  },
  {
    label: "Insurance Vulnerability",
    value: "78",
    level: "SEVERE",
    definition: "Exposure to claim rejection, exclusion clauses, pre-existing condition disclosure and retained operator liability.",
    implication: "Current policy fit is insufficient for a senior cohort with chronic disease complexity.",
    evidence: "Policy wording, exclusion mapping, disclosure form, medical evacuation cap and claims evidence checklist.",
    action: "Complete clause mapping and obtain written coverage confirmation before sale release.",
  },
  {
    label: "Emergency Maturity",
    value: "58",
    level: "HIGH",
    definition: "Readiness of response thresholds, owner matrix, medical partner, insurer contact and evidence capture.",
    implication: "Operational controls exist but escalation ownership remains fragmented.",
    evidence: "Escalation ladder, contact matrix, response SLA, incident evidence protocol and embassy/government escalation path.",
    action: "Run tabletop drill and publish a single escalation owner matrix.",
  },
];

export const executiveInsights: Insight[] = [
  {
    title: "Management conclusion",
    body: "The route is not a standard tourism product. It should be treated as a governed mobility-risk portfolio with explicit medical, insurance and emergency controls.",
    owner: "Executive Risk Committee",
    decision: "Conditional Go",
  },
  {
    title: "Primary control gap",
    body: "Insurance coverage and medical evacuation assumptions are materially weaker than the physiological and transit exposure profile.",
    owner: "Insurance / Medical Governance",
    decision: "Hold",
  },
  {
    title: "Commercial implication",
    body: "A premium advisory report is justified because the decision depends on evidence, accountability and defensible governance rather than a simple travel score.",
    owner: "Advisory Lead",
    decision: "Conditional Go",
  },
];

export const sriFactors: SRIFactor[] = [
  { code: "A", name: "Age Exposure Factor", weight: 0.2, score: 68, driver: "High-age cohort with elevated baseline physiological reserve risk." },
  { code: "C", name: "Chronic Disease Complexity", weight: 0.25, score: 76, driver: "Multiple chronic-condition disclosure and medication continuity dependencies." },
  { code: "M", name: "Mobility Limitation Factor", weight: 0.15, score: 62, driver: "Walking load, stairs, luggage handling and fall impact exposure." },
  { code: "E", name: "Environmental Exposure", weight: 0.1, score: 54, driver: "Weather stress and destination volatility during peak transfer windows." },
  { code: "H", name: "Healthcare Accessibility Risk", weight: 0.15, score: 71, driver: "Hospital access time and cross-provider response uncertainty." },
  { code: "T", name: "Transportation Complexity", weight: 0.1, score: 61, driver: "Multi-leg transfer density and terminal complexity." },
  { code: "I", name: "Insurance Vulnerability", weight: 0.05, score: 78, driver: "Claim rejection exposure and pre-existing condition exclusion risk." },
];

export const sriThresholds = [
  { range: "0-20", label: "LOW RISK", decision: "Go" as DecisionPosture },
  { range: "21-40", label: "MODERATE RISK", decision: "Go" as DecisionPosture },
  { range: "41-60", label: "HIGH RISK", decision: "Conditional Go" as DecisionPosture },
  { range: "61-80", label: "SEVERE RISK", decision: "Hold" as DecisionPosture },
  { range: "81-100", label: "CRITICAL RISK", decision: "No-Go" as DecisionPosture },
];

export const heatmapRisks: HeatmapRisk[] = [
  {
    name: "Cardiac Event",
    probability: "HIGH",
    impact: "EXTREME",
    level: "SEVERE",
    driver: "Cardiovascular Incident Probability rises with chronic-condition disclosure and compressed transfer windows.",
    evidence: "Health disclosure, medication list, hospital access time, medical partner SLA.",
    owner: "Medical Governance",
    control: "Pre-trip medical review, response threshold and field medication continuity checklist.",
    decision: "Hold",
  },
  {
    name: "Stroke Risk",
    probability: "MEDIUM",
    impact: "EXTREME",
    level: "HIGH",
    driver: "Time-critical neurological event exposure with uncertain local response maturity.",
    evidence: "Destination emergency response data and nearest stroke-capable facility.",
    owner: "Medical Partner",
    control: "Define emergency transfer path and 30-minute escalation trigger.",
    decision: "Conditional Go",
  },
  {
    name: "Medication Failure",
    probability: "HIGH",
    impact: "HIGH",
    level: "HIGH",
    driver: "Medication Continuity Failure from schedule compression and cross-border refill constraints.",
    evidence: "Medication inventory, prescription copy and caregiver confirmation.",
    owner: "Field Operations",
    control: "Daily medication verification and backup supply protocol.",
    decision: "Conditional Go",
  },
  {
    name: "Fall Exposure",
    probability: "HIGH",
    impact: "HIGH",
    level: "HIGH",
    driver: "Fall Impact Exposure from stairs, wet surfaces, luggage handling and crowded terminals.",
    evidence: "Accessibility survey, walking distance, step count and assistive-device availability.",
    owner: "Mobility Lead",
    control: "Route substitution and assisted transfer during peak congestion.",
    decision: "Conditional Go",
  },
  {
    name: "Travel Fatigue",
    probability: "CRITICAL",
    impact: "MEDIUM",
    level: "HIGH",
    driver: "Physiological Fatigue Exposure from long operating days and insufficient recovery windows.",
    evidence: "Daily schedule, rest windows and activity intensity classification.",
    owner: "Product Manager",
    control: "Reduce consecutive active hours and add recovery blocks.",
    decision: "Conditional Go",
  },
  {
    name: "Weather Stress",
    probability: "MEDIUM",
    impact: "HIGH",
    level: "HIGH",
    driver: "Environmental Volatility Risk from temperature, humidity and outdoor exposure.",
    evidence: "Seasonal climate band, indoor fallback plan and hydration protocol.",
    owner: "Destination Manager",
    control: "Weather trigger plan and indoor substitution schedule.",
    decision: "Conditional Go",
  },
  {
    name: "Minor Delays",
    probability: "HIGH",
    impact: "LOW",
    level: "MODERATE",
    driver: "Low-impact schedule variance but can compound fatigue exposure.",
    evidence: "Carrier punctuality, transfer buffer and rest plan.",
    owner: "Operations Desk",
    control: "Add buffer and monitor cumulative delay.",
    decision: "Go",
  },
  {
    name: "Transit Complexity",
    probability: "HIGH",
    impact: "HIGH",
    level: "HIGH",
    driver: "Transit Complexity Exposure from multi-modal connections and terminal navigation burden.",
    evidence: "Transfer count, walking path, baggage handling and signage language.",
    owner: "Transport Lead",
    control: "Assisted transfer, simplified routing and field owner checkpoint.",
    decision: "Conditional Go",
  },
  {
    name: "Insurance Claim Rejection",
    probability: "HIGH",
    impact: "EXTREME",
    level: "SEVERE",
    driver: "Claim Rejection Exposure from pre-existing condition exclusions and evidence gaps.",
    evidence: "Policy wording, exclusion map, disclosure record and claim evidence checklist.",
    owner: "Insurance Compliance",
    control: "Clause mapping and written coverage confirmation.",
    decision: "Hold",
  },
  {
    name: "Emergency Accessibility Gap",
    probability: "MEDIUM",
    impact: "EXTREME",
    level: "SEVERE",
    driver: "Emergency Accessibility Gap where local medical access and response owner are not contractually confirmed.",
    evidence: "Hospital distance, ambulance access, partner SLA and escalation matrix.",
    owner: "Emergency Commander",
    control: "Pre-agreed response ladder and medical partner confirmation.",
    decision: "Hold",
  },
];

export const dimensionRisks: DimensionRisk[] = [
  {
    dimension: "Medical Governance",
    score: 74,
    severity: "SEVERE",
    driver: "Chronic Disease Complexity and emergency accessibility assumptions.",
    controlGap: "Medical partner SLA and medication continuity evidence are incomplete.",
    recommendedAction: "Require medical review, response threshold and partner sign-off.",
  },
  {
    dimension: "Mobility Exposure",
    score: 63,
    severity: "HIGH",
    driver: "Mobility Constraint Severity, fall exposure and long walking paths.",
    controlGap: "Accessibility survey is not mapped to each transfer point.",
    recommendedAction: "Replace high-friction routes and add assisted transfer owners.",
  },
  {
    dimension: "Transportation Complexity",
    score: 61,
    severity: "HIGH",
    driver: "Multi-leg transit and compressed recovery windows.",
    controlGap: "No buffer threshold for cumulative delay and fatigue.",
    recommendedAction: "Reduce transfer density and trigger itinerary downgrade at 45-minute delay.",
  },
  {
    dimension: "Insurance Exposure",
    score: 78,
    severity: "SEVERE",
    driver: "Claim Rejection Exposure and retained operator liability.",
    controlGap: "Exclusion mapping and pre-existing condition disclosure are not closed.",
    recommendedAction: "Complete policy fit review and written coverage confirmation.",
  },
  {
    dimension: "Destination Readiness",
    score: 56,
    severity: "HIGH",
    driver: "Destination medical density and accessibility maturity vary by district.",
    controlGap: "Benchmark evidence is illustrative and requires source review.",
    recommendedAction: "Use city-level readiness gates before product release.",
  },
  {
    dimension: "Emergency Response",
    score: 58,
    severity: "HIGH",
    driver: "Escalation ownership and evidence capture are fragmented.",
    controlGap: "Government/embassy escalation and insurer contact are not rehearsed.",
    recommendedAction: "Run tabletop drill and publish one owner matrix.",
  },
];

export const benchmarkMarkets: BenchmarkMarket[] = [
  {
    market: "Japan",
    healthcareAccessibility: 88,
    seniorFriendliness: 91,
    emergencyResponse: 86,
    accessibilityMaturity: 89,
    medicalDensity: 87,
    policyMaturity: 85,
    trend: [82, 84, 86, 87, 88],
    managementInterpretation: "Reference market for senior-friendly mobility, healthcare access and city-level accessibility maturity.",
  },
  {
    market: "Singapore",
    healthcareAccessibility: 91,
    seniorFriendliness: 86,
    emergencyResponse: 90,
    accessibilityMaturity: 88,
    medicalDensity: 92,
    policyMaturity: 89,
    trend: [84, 85, 87, 89, 90],
    managementInterpretation: "Strong benchmark for regulated medical response, insurance clarity and compact urban mobility.",
  },
  {
    market: "China",
    healthcareAccessibility: 76,
    seniorFriendliness: 70,
    emergencyResponse: 73,
    accessibilityMaturity: 68,
    medicalDensity: 79,
    policyMaturity: 74,
    trend: [64, 67, 70, 72, 74],
    managementInterpretation: "Large demand base; route-level evidence and city-level service maturity should be separated.",
  },
  {
    market: "Thailand",
    healthcareAccessibility: 68,
    seniorFriendliness: 72,
    emergencyResponse: 64,
    accessibilityMaturity: 61,
    medicalDensity: 66,
    policyMaturity: 59,
    trend: [56, 58, 61, 63, 65],
    managementInterpretation: "Leisure appeal is high, but medical evacuation and weather stress controls need stricter gating.",
  },
  {
    market: "South Korea",
    healthcareAccessibility: 82,
    seniorFriendliness: 79,
    emergencyResponse: 80,
    accessibilityMaturity: 77,
    medicalDensity: 84,
    policyMaturity: 76,
    trend: [72, 74, 76, 78, 80],
    managementInterpretation: "Useful comparator for urban medical density and structured senior service operations.",
  },
];

export const insuranceExposures: InsuranceExposure[] = [
  {
    title: "Policy Coverage Fit",
    score: 64,
    level: "HIGH",
    claimTrigger: "Hospitalization, emergency treatment or trip interruption caused by medical incident.",
    exclusionRisk: "Coverage may not extend to chronic-condition complications or high-intensity route exposure.",
    evidenceRequired: "Policy schedule, insured age limit, covered medical events and emergency assistance wording.",
    residualLiability: "Operator may retain complaint handling, service recovery and uninsured cost negotiation exposure.",
    recommendedControl: "Map route risk to covered events and obtain written insurer confirmation.",
    example: "A senior participant is hospitalized after transit fatigue; policy wording covers accident but not chronic-condition aggravation.",
  },
  {
    title: "Claim Rejection Exposure",
    score: 82,
    level: "SEVERE",
    claimTrigger: "Claim submitted with incomplete health disclosure or late incident evidence.",
    exclusionRisk: "Insurer may reject based on pre-existing condition, non-disclosure or evidence insufficiency.",
    evidenceRequired: "Disclosure form, incident timeline, medical certificate, receipts and field owner log.",
    residualLiability: "High reputational and financial exposure for operator if customer expected coverage.",
    recommendedControl: "Require disclosure sign-off and evidence capture checklist before departure.",
    example: "Claim rejected because the medical certificate does not establish incident time and condition origin.",
  },
  {
    title: "Exclusion Mapping",
    score: 79,
    level: "SEVERE",
    claimTrigger: "High altitude, risky activity, chronic disease or medical evacuation event.",
    exclusionRisk: "Exclusions may override customer-facing coverage summary.",
    evidenceRequired: "Full wording, exclusion table, route exposure map and sales disclosure acknowledgement.",
    residualLiability: "Operator retains mis-selling and inadequate-disclosure risk.",
    recommendedControl: "Show exclusions next to each route exposure before approval.",
    example: "The itinerary includes a high-altitude segment that is outside the standard assistance scope.",
  },
  {
    title: "Pre-existing Condition Disclosure",
    score: 86,
    level: "SEVERE",
    claimTrigger: "Medical event connected to known chronic disease or prior treatment.",
    exclusionRisk: "Non-disclosure can invalidate or materially limit coverage.",
    evidenceRequired: "Health questionnaire, consent record, medication list and insurer underwriting response.",
    residualLiability: "Operator may face claim dispute and family complaint escalation.",
    recommendedControl: "Use senior-specific disclosure workflow with manual review.",
    example: "A cardiovascular event occurs after incomplete disclosure of prior symptoms and medication.",
  },
  {
    title: "Medical Evacuation Risk",
    score: 73,
    level: "HIGH",
    claimTrigger: "Transfer from local facility to higher-level hospital or cross-border medical return.",
    exclusionRisk: "Evacuation may be capped, pre-approval dependent or excluded outside defined territory.",
    evidenceRequired: "Evacuation cap, assistance provider contact, pre-approval rules and hospital referral evidence.",
    residualLiability: "Operator may need to coordinate family, insurer and local medical partner under time pressure.",
    recommendedControl: "Confirm evacuation cap and pre-approval path before route release.",
    example: "Local hospital recommends transfer, but insurer requires pre-approval before evacuation cost coverage.",
  },
  {
    title: "Retained Operator Liability",
    score: 77,
    level: "SEVERE",
    claimTrigger: "Customer harm or dispute where insurance coverage is partial or unavailable.",
    exclusionRisk: "Insurance does not eliminate duty of care, disclosure or operational negligence exposure.",
    evidenceRequired: "Risk disclosure, customer acknowledgement, owner logs, control checklist and incident response record.",
    residualLiability: "Residual liability remains with product owner and operating entity.",
    recommendedControl: "Assign owner for each residual risk and retain audit trail.",
    example: "Insurance pays medical cost but customer alleges inadequate pre-trip warning and route design.",
  },
];

export const policyReferences: PolicyReference[] = [
  {
    theme: "银发经济",
    reference: "Healthy China / Silver Economy development orientation",
    governanceUse: "Connect senior mobility, healthcare resilience, service quality and risk disclosure into one operating model.",
    owner: "Policy Research",
    reviewStatus: "Illustrative placeholder / legal review required",
  },
  {
    theme: "医疗韧性",
    reference: "Public health resilience and emergency response planning",
    governanceUse: "Require route-level medical accessibility evidence and partner response thresholds.",
    owner: "Medical Governance",
    reviewStatus: "Illustrative placeholder / legal review required",
  },
  {
    theme: "老龄友好城市",
    reference: "Age-friendly city and accessibility maturity concepts",
    governanceUse: "Benchmark destination readiness by mobility access, medical density and emergency response maturity.",
    owner: "Benchmark Lead",
    reviewStatus: "Illustrative placeholder / legal review required",
  },
  {
    theme: "跨境养老",
    reference: "Cross-border care, travel assistance and consular escalation practices",
    governanceUse: "Define insurer, medical partner, government/embassy and operator escalation responsibilities.",
    owner: "Emergency Commander",
    reviewStatus: "Illustrative placeholder / legal review required",
  },
  {
    theme: "风险治理",
    reference: "Consumer protection, tourism safety and evidence retention practices",
    governanceUse: "Translate risk score into approval gates, disclosure records and remediation roadmap.",
    owner: "Compliance Office",
    reviewStatus: "Illustrative placeholder / legal review required",
  },
];

export const emergencySteps: EmergencyStep[] = [
  {
    tier: "T0 Monitoring",
    threshold: "Minor delay, fatigue signal or medication schedule variance.",
    responseWindow: "15 min",
    fieldOwner: "Tour Leader",
    medicalPartner: "On-call nurse desk",
    insuranceContact: "Notified if medical cost likely",
    governmentEscalation: "Not required",
    evidenceCapture: "Field log, timestamp, traveler status and corrective action.",
  },
  {
    tier: "T1 Clinical Review",
    threshold: "Chest discomfort, fall, neurological symptom, medication failure or abnormal fatigue.",
    responseWindow: "30 min",
    fieldOwner: "Medical Governance Lead",
    medicalPartner: "Contracted clinic / hospital triage",
    insuranceContact: "Assistance hotline pre-notification",
    governmentEscalation: "Destination support desk if access barrier appears",
    evidenceCapture: "Symptom timeline, photos where appropriate, medical note and witness record.",
  },
  {
    tier: "T2 Emergency Transfer",
    threshold: "Hospital referral, suspected cardiac/stroke event, fracture or unsafe continuation.",
    responseWindow: "60 min",
    fieldOwner: "Emergency Commander",
    medicalPartner: "Hospital emergency department",
    insuranceContact: "Pre-approval and claim evidence desk",
    governmentEscalation: "Local authority or embassy channel for cross-border cases",
    evidenceCapture: "Transfer order, receipts, insurer case ID, medical certificate and operator log.",
  },
  {
    tier: "T3 Executive Escalation",
    threshold: "Life-threatening event, media risk, family escalation or coverage dispute.",
    responseWindow: "Immediate",
    fieldOwner: "Executive Risk Committee",
    medicalPartner: "Specialist hospital / evacuation provider",
    insuranceContact: "Senior claims manager",
    governmentEscalation: "Government / embassy escalation as required",
    evidenceCapture: "Board-level incident pack, decision record, communications log and post-event review.",
  },
];

export const reportSections = [
  "Executive Summary",
  "Key Strategic Findings",
  "SRI Scorecard",
  "Risk Heatmap",
  "Benchmark",
  "Insurance Exposure",
  "Governance Roadmap",
  "Emergency Response Architecture",
  "Legal Disclaimer",
];
