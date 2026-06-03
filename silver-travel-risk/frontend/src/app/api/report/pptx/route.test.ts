import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { buildBenchmarking } from "@/lib/benchmark";
import { buildInsuranceLiability } from "@/lib/insurance";
import { generateReportData, type ReportTemplate } from "@/lib/report-generator";
import { buildSRIProfile } from "@/lib/sri";
import { GET, POST } from "./route";

const template: ReportTemplate = {
  template_id: "test-pptx-route",
  name: "Test PPTX Route",
  version: "test",
  page_count: 1,
  pages: [
    {
      page: 1,
      section: "Executive Advisory",
      title: "Executive Advisory Snapshot",
      subtitle: "Management-level risk posture",
      objective: "Confirm the report contract can be rendered as a PPTX artifact.",
      keyMessage: "The server renderer should produce a downloadable PPTX from report data.",
      visualType: "executive-summary",
      suggestedChart: "Executive scorecard",
    },
  ],
};

describe("GET /api/report/pptx", () => {
  it("returns a downloadable Phase 4 preview pptx for browser verification", async () => {
    const response = await GET();
    const bytes = new Uint8Array(await response.arrayBuffer());

    expect(response.status, new TextDecoder().decode(bytes)).toBe(200);
    expect(response.headers.get("Content-Type")).toContain(
      "application/vnd.openxmlformats-officedocument.presentationml.presentation"
    );
    expect(response.headers.get("Content-Disposition")).toContain("phase-4-report-preview.pptx");
    expect(response.headers.get("X-Artifact-Format")).toBe("pptx");
    expect(response.headers.get("X-Artifact-Storage-Strategy")).toBe(
      "direct-download-now/object-storage-later"
    );
    expect(response.headers.get("X-Page-Count")).toBe("30");
    expect(response.headers.get("X-Artifact-Checksum")).toMatch(/^[a-f0-9]{64}$/);
    expect(bytes[0]).toBe(0x50);
    expect(bytes[1]).toBe(0x4b);
  });
});

describe("POST /api/report/pptx", () => {
  it("returns a pptx binary response for a valid report payload", async () => {
    const data = generateReportData(template, {
      sri: buildSRIProfile(),
      benchmarking: buildBenchmarking(),
      insuranceLiability: buildInsuranceLiability(),
    });

    const request = new NextRequest("http://localhost/api/report/pptx", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ template, data, filename: "phase-4-test.pptx" }),
    });

    const response = await POST(request);
    const bytes = new Uint8Array(await response.arrayBuffer());

    expect(response.status, new TextDecoder().decode(bytes)).toBe(200);
    expect(response.headers.get("Content-Type")).toContain(
      "application/vnd.openxmlformats-officedocument.presentationml.presentation"
    );
    expect(response.headers.get("Content-Disposition")).toContain("phase-4-test.pptx");
    expect(bytes[0]).toBe(0x50);
    expect(bytes[1]).toBe(0x4b);
  });

  it("rejects invalid payloads", async () => {
    const request = new NextRequest("http://localhost/api/report/pptx", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });

    const response = await POST(request);

    expect(response.status).toBe(400);
  });
});
