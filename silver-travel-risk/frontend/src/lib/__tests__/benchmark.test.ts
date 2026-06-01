import { describe, expect, it } from "vitest";
import { buildBenchmarking, getBenchmarkMarkets } from "@/lib/benchmark";

describe("benchmark model", () => {
  it("imports benchmark JSON and computes stable market readiness", () => {
    const benchmark = buildBenchmarking({
      includeMarkets: ["Japan senior group tour", "Domestic plateau route"],
    });

    expect(benchmark.markets).toHaveLength(2);
    expect(benchmark.markets[0]).toMatchObject({
      market: "Japan senior group tour",
      average_readiness: 8.5,
    });
    expect(buildBenchmarking()).toEqual(buildBenchmarking());
  });

  it("can sort by average readiness without mutating source order", () => {
    const sorted = buildBenchmarking({ sortBy: "average_readiness" });
    const configured = buildBenchmarking();

    expect(sorted.markets[0].market).toBe("Singapore urban leisure");
    expect(configured.markets[0].market).toBe("Japan senior group tour");
  });

  it("returns fresh market structures", () => {
    const first = getBenchmarkMarkets();
    first[0].market = "mutated by caller";

    expect(getBenchmarkMarkets()[0].market).toBe("Japan senior group tour");
  });
});
