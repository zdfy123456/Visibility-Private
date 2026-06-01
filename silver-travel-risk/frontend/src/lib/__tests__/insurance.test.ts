import { describe, expect, it } from "vitest";
import { buildInsuranceLiability, getInsuranceExposureModel } from "@/lib/insurance";

describe("insurance model", () => {
  it("imports insurance JSON and elevates severity from deterministic inputs", () => {
    const liability = buildInsuranceLiability({
      healthTags: ["hypertension"],
      maxAltitude: 3100,
      nearestHospitalKm: 18,
      insuranceIncluded: false,
    });

    expect(liability.exposures.map((exposure) => exposure.severity)).toEqual([
      "High",
      "High",
      "High",
      "High",
    ]);
    expect(buildInsuranceLiability()).toEqual(buildInsuranceLiability());
  });

  it("keeps low policy mismatch severity when insurance is included", () => {
    const liability = buildInsuranceLiability({ insuranceIncluded: true });

    expect(
      liability.exposures.find((exposure) => exposure.title.includes("Policy Mismatch"))?.severity
    ).toBe("Low");
  });

  it("returns fresh exposure structures", () => {
    const first = getInsuranceExposureModel();
    first[0].severity = "mutated by caller";

    expect(getInsuranceExposureModel()[0].severity).toBe("Medium");
  });
});
