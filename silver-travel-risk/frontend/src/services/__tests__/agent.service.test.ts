import { describe, it, expect, beforeEach } from "vitest";
import { AgentService } from "@/services/agent.service";
import { server } from "@/tests/mocks/server";
import { http, HttpResponse } from "msw";

const API = "http://localhost:8000";

describe("AgentService", () => {
  let service: AgentService;

  beforeEach(() => {
    service = new AgentService();
    server.resetHandlers();
  });

  describe("getAgentTrace", () => {
    it("returns trace with completed status", async () => {
      const result = await service.getAgentTrace("test-itinerary-001");
      expect(result.ok).toBe(true);
      if (result.ok) {
        // itinerary status "completed" + assessment exists → overall "completed"
        expect(result.data.overall_status).toBe("completed");
        expect(result.data.steps).toHaveLength(4);
        expect(result.data.steps[0].label).toBe("文件解析");
        expect(result.data.result).toBeTruthy();
      }
    });

    it("returns error when itinerary fetch fails", async () => {
      server.use(
        http.get(`${API}/api/risk-analysis/xxx`, () =>
          HttpResponse.json({ success: true, data: null, error: null, meta: null })
        ),
        http.get(`${API}/api/itineraries/xxx`, () =>
          HttpResponse.json(
            { success: false, data: null, error: "行程不存在", meta: null },
            { status: 404 }
          )
        )
      );
      const result = await service.getAgentTrace("xxx");
      expect(result.ok).toBe(false);
      expect(result.ok ? null : result.error).toBeTruthy();
    });

    it("handles uploaded status correctly", async () => {
      server.use(
        http.get(`${API}/api/itineraries/uploaded-001`, () =>
          HttpResponse.json({
            success: true,
            data: {
              id: "uploaded-001",
              status: "uploaded",
              title: null,
              original_filename: null,
              age_group: null,
              health_tags: [],
              created_at: "2026-01-01T00:00:00Z",
            },
            error: null,
            meta: null,
          })
        ),
        http.get(`${API}/api/risk-analysis/uploaded-001`, () =>
          HttpResponse.json({ success: true, data: null, error: null, meta: null })
        )
      );
      const result = await service.getAgentTrace("uploaded-001");
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.data.overall_status).toBe("running");
        expect(result.data.steps[0].status).toBe("completed");
        expect(result.data.steps[1].status).toBe("pending");
      }
    });

    it("handles processing status correctly", async () => {
      server.use(
        http.get(`${API}/api/itineraries/proc-001`, () =>
          HttpResponse.json({
            success: true,
            data: {
              id: "proc-001",
              status: "processing",
              title: null,
              original_filename: null,
              age_group: null,
              health_tags: [],
              created_at: "2026-01-01T00:00:00Z",
            },
            error: null,
            meta: null,
          })
        ),
        http.get(`${API}/api/risk-analysis/proc-001`, () =>
          HttpResponse.json({ success: true, data: null, error: null, meta: null })
        )
      );
      const result = await service.getAgentTrace("proc-001");
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.data.overall_status).toBe("running");
      }
    });

    it("handles failed status correctly", async () => {
      server.use(
        http.get(`${API}/api/itineraries/fail-001`, () =>
          HttpResponse.json({
            success: true,
            data: {
              id: "fail-001",
              status: "failed",
              title: null,
              original_filename: null,
              age_group: null,
              health_tags: [],
              created_at: "2026-01-01T00:00:00Z",
            },
            error: null,
            meta: null,
          })
        ),
        http.get(`${API}/api/risk-analysis/fail-001`, () =>
          HttpResponse.json({ success: true, data: null, error: null, meta: null })
        )
      );
      const result = await service.getAgentTrace("fail-001");
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.data.overall_status).toBe("failed");
        const failStep = result.data.steps.find((s) => s.status === "failed");
        expect(failStep).toBeTruthy();
      }
    });
  });
});
