import { describe, expect, it } from "vitest";
import { render, screen } from "@/tests/utils/test-utils";
import BenchmarkTable from "@/components/BenchmarkTable";
import ExecutiveSummary from "@/components/ExecutiveSummary";
import RiskMatrix, { type RiskMatrixItem } from "@/components/RiskMatrix";
import { buildSRIProfile } from "@/lib/sri";
import type { Benchmarking } from "@/lib/types";

const profile = buildSRIProfile({
  riskLevel: "风险可控",
  overallScore: 50,
  dimensionScores: { physical: 50, medical: 48, dignity: 20, liability: 44, experience: 32 },
  totalDays: 3,
  coverageGapCount: 1,
});

const baselineParityProfile = {
  ...profile,
  baseline_segmentation: profile.baseline_segmentation
    ? { ...profile.baseline_segmentation, score_delta: 0 }
    : undefined,
};

describe("Phase 3 dashboard components", () => {
  it("renders SRI score, top risks, and baseline parity in ExecutiveSummary", () => {
    render(
      <ExecutiveSummary
        profile={baselineParityProfile}
        title="测试管理层看板"
        topRisks={["医疗可达证据不足", "保险条款需要复核"]}
      />
    );

    expect(screen.getByText("SRI 总分")).toBeInTheDocument();
    expect(screen.getByText("50")).toBeInTheDocument();
    expect(screen.getByText("医疗可达证据不足")).toBeInTheDocument();
    expect(screen.getByText("保险条款需要复核")).toBeInTheDocument();
    expect(screen.getByText(/与基准持平/)).toBeInTheDocument();
  });

  it("computes benchmark leader by highest readiness instead of input order", () => {
    const benchmarking: Benchmarking = {
      note: "test",
      markets: [
        {
          market: "China senior travel operating baseline",
          healthcare_accessibility: 62,
          mobility_readiness: 61,
          emergency_response_maturity: 60,
          aging_friendly_infrastructure: 62,
          insurance_sophistication: 59,
          average_readiness: 61,
        },
        {
          market: "Singapore urban leisure",
          healthcare_accessibility: 90,
          mobility_readiness: 88,
          emergency_response_maturity: 91,
          aging_friendly_infrastructure: 89,
          insurance_sophistication: 92,
          average_readiness: 90,
        },
      ],
    };

    render(<BenchmarkTable benchmarking={benchmarking} />);

    expect(screen.getByText(/当前最高成熟度市场为新加坡城市休闲线/)).toBeInTheDocument();
  });

  it("labels matrix values as relative indexes", () => {
    const items: RiskMatrixItem[] = [
      {
        id: "risk-1",
        title: "医疗转运责任边界不清",
        category: "医疗",
        probability: 70,
        impact: 80,
        residual: 75,
        owner: "医疗保障",
      },
    ];

    render(<RiskMatrix items={items} />);

    expect(screen.getByText("概率指数")).toBeInTheDocument();
    expect(screen.getByText("影响指数")).toBeInTheDocument();
    expect(screen.getByText("残余指数")).toBeInTheDocument();
    expect(screen.getByText(/不代表真实精算概率/)).toBeInTheDocument();
  });
});
