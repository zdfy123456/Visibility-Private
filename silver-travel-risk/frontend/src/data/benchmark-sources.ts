import type { DataStatus } from "@/lib/data-status";

export interface BenchmarkSourceMetric {
  market: string;
  metric: string;
  metricLabel: string;
  value: number;
  unit: string;
  sourceName: string;
  sourceUrl: string | null;
  pendingSourceUrl: string;
  sourceYear: number;
  sourcePublicationDate: string;
  metricDefinition: string;
  methodology: string;
  updateFrequency: string;
  dataStatus: Extract<DataStatus, "mock" | "internal_reference" | "verified" | "placeholder">;
  lastReviewedAt: string;
  reviewer: string;
  notes: string;
  verificationStatus: "pending_verification" | "internal_reviewed" | "verified";
}

export interface BenchmarkAnnualIndicatorRecord {
  id: string;
  country_or_region: string;
  year: number;
  metric_key: string;
  metric_name: string;
  metric_value: number;
  unit: string;
  source_name: string;
  source_url: string | null;
  pending_source_url: string;
  source_publication_date: string;
  metric_definition: string;
  methodology_note: string;
  update_frequency: string;
  data_status: Extract<DataStatus, "mock" | "internal_reference" | "verified" | "placeholder">;
  last_reviewed_at: string;
  reviewer: string;
  notes: string;
  verification_status: "pending_verification" | "internal_reviewed" | "verified";
}

const metrics = [
  ["seniorTravelReadiness", "银发旅行成熟度"],
  ["insuranceCoverageAdequacy", "保险覆盖适配"],
  ["medicalEvacuationReadiness", "医疗转运准备"],
  ["regulatoryClarity", "监管清晰度"],
  ["crossBorderCareAccessibility", "跨境照护可达"],
  ["silverTourismMarketMaturity", "银发旅游市场成熟度"],
] as const;

const latestValues: Record<string, Record<(typeof metrics)[number][0], number>> = {
  China: {
    seniorTravelReadiness: 73,
    insuranceCoverageAdequacy: 69,
    medicalEvacuationReadiness: 67,
    regulatoryClarity: 71,
    crossBorderCareAccessibility: 66,
    silverTourismMarketMaturity: 76,
  },
  Japan: {
    seniorTravelReadiness: 87,
    insuranceCoverageAdequacy: 81,
    medicalEvacuationReadiness: 84,
    regulatoryClarity: 88,
    crossBorderCareAccessibility: 77,
    silverTourismMarketMaturity: 90,
  },
  Singapore: {
    seniorTravelReadiness: 90,
    insuranceCoverageAdequacy: 88,
    medicalEvacuationReadiness: 89,
    regulatoryClarity: 92,
    crossBorderCareAccessibility: 86,
    silverTourismMarketMaturity: 89,
  },
  Korea: {
    seniorTravelReadiness: 80,
    insuranceCoverageAdequacy: 76,
    medicalEvacuationReadiness: 81,
    regulatoryClarity: 78,
    crossBorderCareAccessibility: 74,
    silverTourismMarketMaturity: 79,
  },
  Thailand: {
    seniorTravelReadiness: 68,
    insuranceCoverageAdequacy: 64,
    medicalEvacuationReadiness: 66,
    regulatoryClarity: 65,
    crossBorderCareAccessibility: 70,
    silverTourismMarketMaturity: 71,
  },
  Malaysia: {
    seniorTravelReadiness: 69,
    insuranceCoverageAdequacy: 66,
    medicalEvacuationReadiness: 67,
    regulatoryClarity: 68,
    crossBorderCareAccessibility: 69,
    silverTourismMarketMaturity: 70,
  },
};

export const benchmarkAnnualIndicatorRecords: BenchmarkAnnualIndicatorRecord[] = Object.entries(latestValues).flatMap(
  ([market, values]) =>
    metrics.map(([metric, metricLabel]) => ({
      id: `${market}-${metric}-2025`,
      country_or_region: market,
      year: 2025,
      metric_key: metric,
      metric_name: metricLabel,
      metric_value: values[metric],
      unit: "0-100 internal demo score",
      source_name: "SilverShield internal benchmark fixture",
      source_url: null,
      pending_source_url: "正式交付前需替换为政府统计、国际组织、行业报告或客户认可的第三方年度数据源。",
      source_publication_date: "pending",
      metric_definition: `${metricLabel} 的 0-100 演示指标；当前仅用于展示年度指标库字段结构，不是可追溯年度统计结论。`,
      methodology_note:
        "0-100 分演示指标，由内部参考口径模拟国家/地区成熟度差异；非权威排名，正式交付需替换为可追溯年度指标库。",
      update_frequency: "演示版不自动更新；试点建议按季度复核，正式年度指标库建议至少每年更新。",
      data_status: "mock",
      last_reviewed_at: "2026-06-05",
      reviewer: "SilverShield 产品与研究组",
      notes: "示例数据，仅用于受控商业演示；不得作为官方排名、投资判断、保险核保或政府监管依据。",
      verification_status: "pending_verification",
    }))
);

export const benchmarkSourceMetrics: BenchmarkSourceMetric[] = benchmarkAnnualIndicatorRecords.map(
  (record) => ({
      market: record.country_or_region,
      metric: record.metric_key,
      metricLabel: record.metric_name,
      value: record.metric_value,
      unit: record.unit,
      sourceName: record.source_name,
      sourceUrl: record.source_url,
      pendingSourceUrl: record.pending_source_url,
      sourceYear: record.year,
      sourcePublicationDate: record.source_publication_date,
      metricDefinition: record.metric_definition,
      methodology: record.methodology_note,
      updateFrequency: record.update_frequency,
      dataStatus: record.data_status,
      lastReviewedAt: record.last_reviewed_at,
      reviewer: record.reviewer,
      notes: record.notes,
      verificationStatus: record.verification_status,
    })
);
