import { describe, it, expect, beforeEach } from "vitest";
import {
  apiClient,
  uploadFile,
  assessItinerary,
  getReport,
  listItineraries,
  deleteItinerary,
} from "@/lib/api";
import type { RiskApiClient } from "@/lib/api";
import { createMockFile } from "@/tests/utils/mock-data";
import { server } from "@/tests/mocks/server";
import { http, HttpResponse } from "msw";

const API = "*";

describe("apiClient (via MSW)", () => {
  beforeEach(() => {
    server.resetHandlers();
  });

  it("uploadFile returns upload result on success", async () => {
    const file = createMockFile();
    const res = await apiClient.uploadFile(file, "66-70", ["高血压"]);
    expect(res.success).toBe(true);
    expect(res.data?.itinerary_id).toBe("test-itinerary-001");
  });

  it("uploadAndAssess returns assessment on success", async () => {
    const file = createMockFile();
    const res = await apiClient.uploadAndAssess(file, "66-70", []);
    expect(res.success).toBe(true);
    expect(res.data?.risk_level).toBe("高风险");
  });

  it("runAssessment returns assessment result", async () => {
    const res = await apiClient.runAssessment("test-itinerary-001");
    expect(res.success).toBe(true);
    expect(res.data?.overall_score).toBe(65);
  });

  it("getAssessment returns assessment via GET", async () => {
    const res = await apiClient.getAssessment("test-itinerary-001");
    expect(res.success).toBe(true);
    expect(res.data?.overall_score).toBe(65);
  });

  it("getReport returns report data", async () => {
    const res = await apiClient.getReport("test-itinerary-001");
    expect(res.success).toBe(true);
    expect(res.data?.trip_name).toBe("九寨沟 5 日游");
  });

  it("getReportHtml returns HTML string", async () => {
    const html = await apiClient.getReportHtml("test-itinerary-001");
    expect(html).toContain("<html>");
  });

  it("listItineraries returns paginated itineraries", async () => {
    const res = await apiClient.listItineraries(1, 10);
    expect(res.success).toBe(true);
    expect(res.data?.items).toHaveLength(2);
  });

  it("deleteItinerary returns confirmation", async () => {
    const res = await apiClient.deleteItinerary("test-itinerary-001");
    expect(res.success).toBe(true);
    expect(res.data?.deleted).toBe(true);
  });

  it("handles 500 server errors", async () => {
    server.use(
      http.get(`${API}/api/report/xxx`, () =>
        HttpResponse.json({ success: false, data: null, error: "boom" }, { status: 500 })
      )
    );
    const res = await apiClient.getReport("xxx");
    expect(res.success).toBe(false);
    expect(res.error).toMatch(/服务器错误/);
  });

  it("handles 400 client errors", async () => {
    server.use(
      http.get(`${API}/api/report/xxx`, () =>
        HttpResponse.json({ success: false, data: null, error: "bad" }, { status: 400 })
      )
    );
    const res = await apiClient.getReport("xxx");
    expect(res.success).toBe(false);
    expect(res.error).toMatch(/请求参数错误/);
  });

  it("handles 401 auth errors as login-required and clears stale session", async () => {
    window.localStorage.setItem("silver_travel_auth_token", "stale-token");
    window.localStorage.setItem(
      "silver_travel_auth_user",
      JSON.stringify({ email: "old@example.com", role: "user" })
    );
    server.use(
      http.get(`${API}/api/report/unauthorized`, () =>
        HttpResponse.json({ success: false, message: "未认证", data: null }, { status: 401 })
      )
    );

    const res = await apiClient.getReport("unauthorized");

    expect(res.success).toBe(false);
    expect(res.error).toMatch(/请先登录/);
    expect(res.error).not.toMatch(/请求参数错误/);
    expect(window.localStorage.getItem("silver_travel_auth_token")).toBeNull();
    expect(window.localStorage.getItem("silver_travel_auth_user")).toBeNull();
  });

  it("handles network failure gracefully", async () => {
    server.use(http.get(`${API}/api/report/xxx`, () => HttpResponse.error()));
    const res = await apiClient.getReport("xxx");
    expect(res.success).toBe(false);
    expect(res.error).toMatch(/网络连接失败/);
  });
});

describe("function exports (backward compatible)", () => {
  beforeEach(() => {
    server.resetHandlers();
  });

  it("uploadFile is callable", async () => {
    const file = createMockFile();
    const res = await uploadFile(file, "66-70", []);
    expect(res.success).toBe(true);
  });

  it("assessItinerary is callable", async () => {
    const res = await assessItinerary("test-itinerary-001");
    expect(res.success).toBe(true);
  });

  it("getReport is callable", async () => {
    const res = await getReport("test-itinerary-001");
    expect(res.success).toBe(true);
  });

  it("listItineraries is callable", async () => {
    const res = await listItineraries();
    expect(res.success).toBe(true);
  });

  it("deleteItinerary is callable", async () => {
    const res = await deleteItinerary("test-itinerary-001");
    expect(res.success).toBe(true);
  });
});
