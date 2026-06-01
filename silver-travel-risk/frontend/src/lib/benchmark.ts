import benchmarkData from "@/data/benchmark-markets.json";
import type { Benchmarking, BenchmarkMarket } from "@/lib/types";

type BenchmarkSort = "configured" | "average_readiness";

interface BenchmarkMarketData {
  market: string;
  healthcare_accessibility: number;
  mobility_readiness: number;
  emergency_response_maturity: number;
  aging_friendly_infrastructure: number;
  insurance_sophistication: number;
}

export interface BenchmarkModelInput {
  includeMarkets?: readonly string[] | null;
  sortBy?: BenchmarkSort;
  descending?: boolean;
}

const marketData: BenchmarkMarketData[] = benchmarkData.markets;

export function getBenchmarkMarkets(): BenchmarkMarket[] {
  return marketData.map(toBenchmarkMarket);
}

export function buildBenchmarking(input: BenchmarkModelInput = {}): Benchmarking {
  const include = input.includeMarkets ? new Set(input.includeMarkets) : null;
  const sortBy = input.sortBy ?? "configured";
  const descending = input.descending ?? true;
  const markets = getBenchmarkMarkets()
    .filter((market) => !include || include.has(market.market))
    .sort((left, right) => {
      if (sortBy === "configured") return 0;
      const delta = left.average_readiness - right.average_readiness;
      return descending ? -delta : delta;
    });

  return {
    note: benchmarkData.note,
    markets,
  };
}

function toBenchmarkMarket(market: BenchmarkMarketData): BenchmarkMarket {
  const {
    healthcare_accessibility,
    mobility_readiness,
    emergency_response_maturity,
    aging_friendly_infrastructure,
    insurance_sophistication,
  } = market;

  return {
    market: market.market,
    healthcare_accessibility,
    mobility_readiness,
    emergency_response_maturity,
    aging_friendly_infrastructure,
    insurance_sophistication,
    average_readiness: round1(
      (healthcare_accessibility +
        mobility_readiness +
        emergency_response_maturity +
        aging_friendly_infrastructure +
        insurance_sophistication) /
        5
    ),
  };
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}
