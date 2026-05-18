import { describe, it, expect, beforeEach } from "vitest";
import { AssessmentService } from "@/services/assessment.service";
import { server } from "@/tests/mocks/server";
import { http, HttpResponse } from "msw";

const API = "http://localhost:8000";

describe("AssessmentService", () => {
  let service: AssessmentService;

  beforeEach(() => {
    service = new AssessmentService();
    server.resetHandlers();
  });

  describe("runAssessment", () => {
    it("returns assessment on success", async () => {
      const result = await service.runAssessment("test-itinerary-001");
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.data.risk_level).toBe("高风险");
        expect(result.data.overall_score).toBe(65);
      }
    });

    it("returns error on API failure", async () => {
      server.use(
        http.post(`${API}/api/risk-analysis/fail-id`, () =>
          HttpResponse.json(
            { success: false, data: null, error: "评估失败: 规则引擎异常", meta: null },
            { status: 500 }
          )
        )
      );
      const result = await service.runAssessment("fail-id");
      expect(result.ok).toBe(false);
      expect(result.ok ? null : result.error).toBeTruthy();
    });
  });

  describe("getAssessment", () => {
    it("returns assessment", async () => {
      const result = await service.getAssessment("test-itinerary-001");
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.data?.overall_score).toBe(65);
      }
    });

    it("returns null data when assessment not found", async () => {
      server.use(
        http.get(`${API}/api/risk-analysis/none`, () =>
          HttpResponse.json({ success: true, data: null, error: null, meta: null })
        )
      );
      const result = await service.getAssessment("none");
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.data).toBeNull();
      }
    });
  });
});
