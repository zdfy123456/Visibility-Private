import reportTemplateJson from "@/data/report-template.json";
import type { Benchmarking, InsuranceLiability, SRIProfile } from "@/lib/types";

export type ReportVisualType =
  | "cover"
  | "executive-summary"
  | "scorecard"
  | "heatmap"
  | "matrix"
  | "benchmark"
  | "timeline"
  | "checklist"
  | "appendix";

export interface ReportTemplatePage {
  page: number;
  section: string;
  title: string;
  subtitle?: string;
  objective?: string;
  keyMessage?: string;
  visualType?: ReportVisualType;
  suggestedChart?: string;
}

export interface ReportTemplate {
  template_id: string;
  name: string;
  version: string;
  page_count: number;
  pages: ReportTemplatePage[];
}

export interface ReportDataInputs {
  sri: SRIProfile;
  benchmarking: Benchmarking;
  insuranceLiability: InsuranceLiability;
}

export interface ReportPageData extends Required<ReportTemplatePage> {
  dataSources: string[];
}

export interface GeneratedReportData {
  templateId: string;
  templateName: string;
  templateVersion: string;
  pageCount: number;
  pages: ReportPageData[];
  inputs: ReportDataInputs;
  generatedAt: string;
}

export const reportTemplate = reportTemplateJson as ReportTemplate;

const FALLBACK_BLUEPRINTS: Record<
  string,
  Pick<ReportPageData, "subtitle" | "objective" | "visualType" | "suggestedChart">
> = {
  "Executive Advisory": {
    subtitle: "Executive advisory section",
    objective: "Convert route risk signals into management-level decisions.",
    visualType: "executive-summary",
    suggestedChart: "Executive decision memo",
  },
  Methodology: {
    subtitle: "Methodology and model boundary",
    objective: "Document how the SRI reporting layer converts evidence into advisory output.",
    visualType: "checklist",
    suggestedChart: "Methodology stack",
  },
  "SRI Intelligence": {
    subtitle: "SRI management intelligence",
    objective: "Show risk concentration, baseline deviation, and remediation priority.",
    visualType: "scorecard",
    suggestedChart: "SRI scorecard",
  },
  "Risk Governance": {
    subtitle: "Risk ownership and control governance",
    objective: "Map residual exposure to accountable owners and approval evidence.",
    visualType: "matrix",
    suggestedChart: "Owner / risk / control matrix",
  },
  "Insurance Exposure": {
    subtitle: "Insurance and retained exposure",
    objective: "Identify policy fit, exclusions, and retained operator liability.",
    visualType: "matrix",
    suggestedChart: "Insurance exposure matrix",
  },
  "Benchmark Intelligence": {
    subtitle: "Benchmark intelligence",
    objective: "Separate external readiness constraints from controllable internal gaps.",
    visualType: "benchmark",
    suggestedChart: "Benchmark comparison table",
  },
};

export function generateReportData(
  template: ReportTemplate = reportTemplate,
  inputs: ReportDataInputs
): GeneratedReportData {
  return {
    templateId: template.template_id,
    templateName: template.name,
    templateVersion: template.version,
    pageCount: template.page_count,
    pages: template.pages.map((page) => buildReportPage(page, inputs)),
    inputs,
    generatedAt: new Date().toISOString(),
  };
}

function buildReportPage(page: ReportTemplatePage, inputs: ReportDataInputs): ReportPageData {
  const fallback = FALLBACK_BLUEPRINTS[page.section] ?? {
    subtitle: page.section,
    objective:
      "Define the advisory purpose, decision message, and export-ready visual placeholder.",
    visualType: "appendix" as ReportVisualType,
    suggestedChart: "Structured advisory section",
  };

  return {
    page: page.page,
    section: page.section,
    title: page.title,
    subtitle: page.subtitle || fallback.subtitle,
    objective: page.objective || fallback.objective,
    keyMessage: page.keyMessage || buildFallbackKeyMessage(page, inputs),
    visualType: page.visualType || fallback.visualType,
    suggestedChart: page.suggestedChart || fallback.suggestedChart,
    dataSources: dataSourcesForSection(page.section),
  };
}

function buildFallbackKeyMessage(page: ReportTemplatePage, inputs: ReportDataInputs): string {
  const peak = inputs.sri.portfolio;
  const topDimension = inputs.sri.dimension_rank[0];
  const marketCount = inputs.benchmarking.markets.length;
  const highInsuranceCount = inputs.insuranceLiability.exposures.filter(
    (item) => item.severity === "High"
  ).length;

  if (page.section.includes("Executive")) {
    return `Executive review should focus on ${peak.peak_day} exposure, ${peak.peak_dimension_label} control closure, and go-live accountability.`;
  }
  if (page.section.includes("SRI")) {
    return `${topDimension?.label ?? "Risk"} concentration is the primary SRI signal and should drive remediation sequencing.`;
  }
  if (page.section.includes("Benchmark")) {
    return `${marketCount} benchmark market(s) are available to separate destination readiness from internal operating gaps.`;
  }
  if (page.section.includes("Insurance")) {
    return `${highInsuranceCount} high-severity insurance exposure(s) require policy mapping and retained-liability review.`;
  }

  return `${page.title} should be treated as an advisory control page with explicit evidence, owner, and decision relevance.`;
}

function dataSourcesForSection(section: string): string[] {
  if (section.includes("Benchmark")) return ["benchmark"];
  if (section.includes("Insurance")) return ["insurance"];
  if (section.includes("SRI") || section.includes("Portfolio") || section.includes("Operational")) {
    return ["sri"];
  }
  return ["sri", "benchmark", "insurance"];
}
