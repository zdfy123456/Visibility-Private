import { describe, expect, it } from "vitest";
import { buildSRIProfile, classifyHeatmapBand, getSRIBaselines } from "@/lib/sri";

describe("SRI model", () => {
  it("builds a stable SRIProfile from strict typed inputs and JSON baselines", () => {
    const input = {
      riskLevel: "高风险",
      overallScore: 72.5,
      totalDays: 2,
      dailyTitles: ["Arrival and city walk", "Mountain sightseeing"],
      dimensionScores: {
        physical: 70,
        medical: 64,
        dignity: 28,
        liability: 44,
        experience: 52,
      },
      coverageGapCount: 3,
      reportCount: 8,
      agencyAverages: {
        physical: 58,
        medical: 50,
        dignity: 24,
        liability: 40,
        experience: 45,
      },
    } as const;

    expect(buildSRIProfile(input)).toEqual(buildSRIProfile(input));
  });

  it("returns fresh structures instead of exposing mutable imported JSON", () => {
    const first = buildSRIProfile({ dimensionScores: { medical: 70 }, totalDays: 1 });
    first.baseline_segmentation?.rationale.push("mutated by caller");
    first.heatmap.rows[0].cells[0].drivers.push("mutated by caller");

    const second = buildSRIProfile({ dimensionScores: { medical: 70 }, totalDays: 1 });

    expect(second.baseline_segmentation?.rationale).not.toContain("mutated by caller");
    expect(second.heatmap.rows[0].cells[0].drivers).not.toContain("mutated by caller");
  });

  it("classifies heatmap bands from imported band data", () => {
    expect(classifyHeatmapBand(20)).toBe("stable");
    expect(classifyHeatmapBand(44)).toBe("guarded");
    expect(classifyHeatmapBand(65)).toBe("elevated");
    expect(classifyHeatmapBand(90)).toBe("critical");
  });

  it("returns copied SRI baseline summaries", () => {
    const baselines = getSRIBaselines();
    baselines[0].rationale.push("mutated by caller");

    expect(getSRIBaselines()[0].rationale).not.toContain("mutated by caller");
  });
});
