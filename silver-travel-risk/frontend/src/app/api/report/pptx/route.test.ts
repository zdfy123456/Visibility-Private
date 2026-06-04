import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { NextRequest } from "next/server";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildBenchmarking } from "@/lib/benchmark";
import { buildInsuranceLiability } from "@/lib/insurance";
import { generateReportData, type ReportTemplate } from "@/lib/report-generator";
import { buildSRIProfile } from "@/lib/sri";
import { GET as GET_ARTIFACT_LIST } from "../artifacts/route";
import { GET as GET_ARTIFACT } from "../artifacts/[...key]/route";
import { GET, POST } from "./route";

let artifactDir: string;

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

beforeAll(async () => {
  artifactDir = await mkdtemp(path.join(tmpdir(), "silver-risk-artifacts-"));
  process.env.ARTIFACT_STORAGE_PROVIDER = "local";
  process.env.SILVER_ARTIFACT_STORAGE_DIR = artifactDir;
});

afterAll(async () => {
  delete process.env.ARTIFACT_STORAGE_PROVIDER;
  delete process.env.SILVER_ARTIFACT_STORAGE_DIR;
  if (artifactDir) await rm(artifactDir, { recursive: true, force: true });
});

describe("GET /api/report/pptx", () => {
  it("returns a downloadable Phase 4 preview pptx for browser verification", async () => {
    const request = new NextRequest(
      "http://localhost/api/report/pptx?filename=board-pack-2026-06-03.pptx",
      { headers: { "x-user-id": "test-user" } }
    );

    const response = await GET(request);
    const bytes = new Uint8Array(await response.arrayBuffer());

    expect(response.status, new TextDecoder().decode(bytes)).toBe(200);
    expect(response.headers.get("Content-Type")).toContain(
      "application/vnd.openxmlformats-officedocument.presentationml.presentation"
    );
    expect(response.headers.get("Content-Disposition")).toContain("board-pack-2026-06-03.pptx");
    expect(response.headers.get("X-Artifact-Format")).toBe("pptx");
    expect(response.headers.get("X-Artifact-Storage-Strategy")).toBe("local");
    expect(response.headers.get("X-Artifact-Created-By")).toBe("test-user");
    expect(response.headers.get("X-Artifact-User-Source")).toBe("header-fallback");
    expect(response.headers.get("X-Artifact-Record-Id")).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    );
    expect(response.headers.get("X-Artifact-Key")).toContain("board-pack-2026-06-03.pptx");
    expect(response.headers.get("X-Artifact-Url")).toContain("/api/report/artifacts/pptx/");
    expect(response.headers.get("X-Page-Count")).toBe("30");
    expect(response.headers.get("X-Artifact-Checksum")).toMatch(/^[a-f0-9]{64}$/);
    expect(bytes[0]).toBe(0x50);
    expect(bytes[1]).toBe(0x4b);

    const artifactKey = response.headers.get("X-Artifact-Key");
    expect(artifactKey).toBeTruthy();

    const artifactResponse = await GET_ARTIFACT(
      new NextRequest(`http://localhost/api/report/artifacts/${artifactKey}`, {
        headers: { "x-user-id": "test-user" },
      }),
      { params: Promise.resolve({ key: artifactKey!.split("/") }) }
    );
    const artifactBytes = new Uint8Array(await artifactResponse.arrayBuffer());

    expect(artifactResponse.status).toBe(200);
    expect(artifactResponse.headers.get("X-Artifact-Checksum")).toBe(
      response.headers.get("X-Artifact-Checksum")
    );
    expect(artifactBytes[0]).toBe(0x50);
    expect(artifactBytes[1]).toBe(0x4b);

    const listResponse = await GET_ARTIFACT_LIST(
      new NextRequest("http://localhost/api/report/artifacts?reportId=phase-4-preview&limit=5", {
        headers: { "x-user-id": "test-user" },
      })
    );
    const listPayload = await listResponse.json();

    expect(listResponse.status).toBe(200);
    expect(listPayload.success).toBe(true);
    expect(listPayload.data.artifacts[0]).toMatchObject({
      filename: "board-pack-2026-06-03.pptx",
      artifactType: "pptx",
      storageProvider: "local",
      objectKey: artifactKey,
      checksum: response.headers.get("X-Artifact-Checksum"),
    });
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
