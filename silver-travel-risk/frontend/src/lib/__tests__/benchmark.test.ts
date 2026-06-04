import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import BenchmarkDashboardPage from "@/app/benchmark/page";
import benchmarkHistory from "@/data/benchmark-history.json";
import { buildBenchmarking, getBenchmarkMarkets } from "@/lib/benchmark";

describe("benchmark model", () => {
  it("imports benchmark JSON and computes stable market readiness", () => {
    const benchmark = buildBenchmarking({
      includeMarkets: ["China senior travel operating baseline", "Japan senior group tour"],
    });

    expect(benchmark.markets).toHaveLength(2);
    expect(benchmark.markets[0]).toMatchObject({
      market: "China senior travel operating baseline",
      average_readiness: 6.9,
    });
    expect(buildBenchmarking()).toEqual(buildBenchmarking());
  });

  it("can sort by average readiness without mutating source order", () => {
    const sorted = buildBenchmarking({ sortBy: "average_readiness" });
    const configured = buildBenchmarking();

    expect(sorted.markets[0].market).toBe("Singapore urban leisure");
    expect(configured.markets[0].market).toBe("China senior travel operating baseline");
  });

  it("returns fresh market structures", () => {
    const first = getBenchmarkMarkets();
    first[0].market = "mutated by caller";

    expect(getBenchmarkMarkets()[0].market).toBe("China senior travel operating baseline");
  });

  it("renders multi-year market benchmark matrix with six countries and trend insights", () => {
    render(BenchmarkDashboardPage());

    for (const market of ["China", "Japan", "Singapore", "Korea", "Thailand", "Malaysia"]) {
      expect(screen.getAllByText(market).length).toBeGreaterThan(0);
    }

    for (const year of ["2021", "2022", "2023", "2024", "2025"]) {
      expect(screen.getAllByText(year).length).toBeGreaterThan(0);
    }

    expect(screen.getAllByText("Senior Travel Readiness Index").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Insurance Coverage Adequacy").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Medical Evacuation Readiness").length).toBeGreaterThan(0);
    expect(screen.getByText(/China: 市场规模大/)).toBeInTheDocument();
  });

  it("keeps benchmark history data complete for page-level commercial packaging", () => {
    expect(benchmarkHistory).toHaveLength(6);
    expect(benchmarkHistory.flatMap((market) => market.years.map((year) => year.year))).toEqual(
      expect.arrayContaining([2021, 2022, 2023, 2024, 2025])
    );
    expect(benchmarkHistory[0].years[0]).toMatchObject({
      seniorTravelReadiness: expect.any(Number),
      insuranceCoverageAdequacy: expect.any(Number),
      medicalEvacuationReadiness: expect.any(Number),
    });
    expect(benchmarkHistory.every((market) => market.trendInsight.length > 20)).toBe(true);
  });
});
