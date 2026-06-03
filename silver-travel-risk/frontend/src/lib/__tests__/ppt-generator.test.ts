import { describe, expect, it } from "vitest";
import { buildBenchmarking } from "@/lib/benchmark";
import { buildInsuranceLiability } from "@/lib/insurance";
import { generatePptDeck } from "@/lib/ppt-generator";
import { generateReportData, type ReportTemplate } from "@/lib/report-generator";
import { buildSRIProfile } from "@/lib/sri";

const template: ReportTemplate = {
  template_id: "test-advisory-template",
  name: "Test Advisory Template",
  version: "test",
  page_count: 1,
  pages: [
    {
      page: 1,
      section: "Executive Advisory",
      title: "Executive Decision Frame",
      subtitle: "Board-level decision context",
      objective: "Align the senior travel risk position with executive governance.",
      keyMessage:
        "Executive attention should focus on residual exposure and go-live accountability.",
      visualType: "executive-summary",
      suggestedChart: "Executive scorecard",
    },
  ],
};

describe("PPT generator", () => {
  it("exposes the server renderer endpoint and stable export metadata", () => {
    const reportData = generateReportData(template, {
      sri: buildSRIProfile(),
      benchmarking: buildBenchmarking(),
      insuranceLiability: buildInsuranceLiability(),
    });

    expect(generatePptDeck(template, reportData)).toMatchObject({
      format: "pptx",
      status: "server-renderer-ready",
      renderer: "pptxgenjs-server-route",
      endpoint: "/api/report/pptx",
      pageCount: 1,
    });
  });
});
