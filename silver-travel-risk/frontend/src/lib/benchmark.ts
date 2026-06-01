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

export interface CountryBenchmark {
  country: string;
  healthcareAccessibility: number;
  mobilityReadiness: number;
  emergencyResponse: number;
  seniorInfrastructure: number;
  insuranceMaturity: number;
  readinessScore: number;
  rank: number;
}

export interface BenchmarkComparisonInput {
  country: string;
  routeReadinessScore?: number | null;
}

export interface BenchmarkComparisonResult {
  country: string;
  countryRank: number | null;
  countryReadinessScore: number | null;
  routeReadinessScore: number;
  deltaToCountry: number | null;
  deltaToTopMarket: number;
  explanation: string;
}

const marketData: BenchmarkMarketData[] = benchmarkData.markets;

const COUNTRY_BENCHMARKS: Array<Omit<CountryBenchmark, "readinessScore" | "rank">> = [
  {
    country: "Japan",
    healthcareAccessibility: 8.8,
    mobilityReadiness: 8.2,
    emergencyResponse: 8.5,
    seniorInfrastructure: 8.9,
    insuranceMaturity: 8.1,
  },
  {
    country: "Singapore",
    healthcareAccessibility: 9,
    mobilityReadiness: 8.6,
    emergencyResponse: 8.7,
    seniorInfrastructure: 8.4,
    insuranceMaturity: 8.8,
  },
  {
    country: "China - urban leisure",
    healthcareAccessibility: 7.2,
    mobilityReadiness: 6.6,
    emergencyResponse: 6.8,
    seniorInfrastructure: 6.5,
    insuranceMaturity: 6.4,
  },
  {
    country: "China - plateau route",
    healthcareAccessibility: 5.6,
    mobilityReadiness: 4.8,
    emergencyResponse: 5.2,
    seniorInfrastructure: 4.9,
    insuranceMaturity: 5.5,
  },
];

export function getBenchmarkMarkets(): BenchmarkMarket[] {
  return marketData.map(toBenchmarkMarket);
}

export function rankCountryBenchmarks(): CountryBenchmark[] {
  return COUNTRY_BENCHMARKS.map((market) => {
    const readinessScore = round1(
      (market.healthcareAccessibility +
        market.mobilityReadiness +
        market.emergencyResponse +
        market.seniorInfrastructure +
        market.insuranceMaturity) /
        5
    );
    return {
      ...market,
      readinessScore,
      rank: 0,
    };
  })
    .sort((left, right) => right.readinessScore - left.readinessScore)
    .map((market, index) => ({ ...market, rank: index + 1 }));
}

export function compareCountryBenchmark(
  input: BenchmarkComparisonInput
): BenchmarkComparisonResult {
  const rankings = rankCountryBenchmarks();
  const target = rankings.find(
    (market) => market.country.toLowerCase() === input.country.toLowerCase()
  );
  const topScore = rankings[0]?.readinessScore ?? 0;
  const routeReadinessScore = clampReadiness(
    input.routeReadinessScore ?? target?.readinessScore ?? 0
  );
  const deltaToCountry = target ? round1(routeReadinessScore - target.readinessScore) : null;
  const deltaToTopMarket = round1(routeReadinessScore - topScore);

  return {
    country: input.country,
    countryRank: target?.rank ?? null,
    countryReadinessScore: target?.readinessScore ?? null,
    routeReadinessScore,
    deltaToCountry,
    deltaToTopMarket,
    explanation: target
      ? `${input.country} ranks ${target.rank}; route readiness is ${formatDelta(deltaToCountry)} versus its benchmark.`
      : `${input.country} is not in the benchmark set; route readiness is ${formatDelta(deltaToTopMarket)} versus the top market.`,
  };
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

function clampReadiness(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(10, round1(value)));
}

function formatDelta(value: number | null): string {
  if (value === null) return "not comparable";
  if (value === 0) return "aligned";
  return value > 0 ? `+${value}` : String(value);
}
