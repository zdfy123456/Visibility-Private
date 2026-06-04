import { describe, it, expect, beforeEach } from "vitest";
import { ReportService } from "@/services/report.service";
import { server } from "@/tests/mocks/server";
import { http, HttpResponse } from "msw";

const API = "*";

describe("ReportService", () => {
  let service: ReportService;

  beforeEach(() => {
    service = new ReportService();
    server.resetHandlers();
  });

  describe("getReport", () => {
    it("returns report on success", async () => {
      const result = await service.getReport("test-itinerary-001");
      expect(result.ok).toBe(true);
      if (result.ok && result.data) {
        expect(result.data.risk_level).toBe("高风险");
        expect(result.data.trip_name).toBe("九寨沟 5 日游");
      } else {
        throw new Error("Expected report data");
      }
    });

    it("returns error on API failure", async () => {
      server.use(
        http.get(`${API}/api/report/fail-id`, () =>
          HttpResponse.json(
            { success: false, data: null, error: "报告未生成", meta: null },
            { status: 404 }
          )
        )
      );
      const result = await service.getReport("fail-id");
      expect(result.ok).toBe(false);
      expect(result.ok ? null : result.error).toBeTruthy();
    });
  });

  describe("getReportHtml", () => {
    it("returns HTML string on success", async () => {
      const result = await service.getReportHtml("test-itinerary-001");
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.data).toContain("<html>");
      }
    });

    it("returns error when fetch fails", async () => {
      server.use(http.get(`${API}/api/report/fail-id/html`, () => HttpResponse.error()));
      const result = await service.getReportHtml("fail-id");
      expect(result.ok).toBe(false);
    });
  });
});
