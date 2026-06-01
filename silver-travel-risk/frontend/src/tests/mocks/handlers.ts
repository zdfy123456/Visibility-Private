import { http, HttpResponse } from "msw";
import {
  mockUploadResult,
  mockUploadAndAssessResult,
  mockAssessmentResult,
  mockDashboardSummary,
  mockReport,
  mockKillResult,
} from "@/tests/utils/mock-data";

const API = "*";

export const successHandlers = [
  // POST /api/upload
  http.post(`${API}/api/upload`, () =>
    HttpResponse.json({ success: true, data: mockUploadResult, error: null, meta: null })
  ),

  // POST /api/risk-analysis/upload-and-assess
  http.post(`${API}/api/risk-analysis/upload-and-assess`, () =>
    HttpResponse.json({ success: true, data: mockUploadAndAssessResult, error: null, meta: null })
  ),

  // POST /api/risk-analysis/:id
  http.post(`${API}/api/risk-analysis/:id`, ({ params }) =>
    HttpResponse.json({
      success: true,
      data: params.id === "test-kill-001" ? mockKillResult : mockAssessmentResult,
      error: null,
      meta: null,
    })
  ),

  // GET /api/risk-analysis/:id
  http.get(`${API}/api/risk-analysis/:id`, ({ params }) =>
    HttpResponse.json({
      success: true,
      data: params.id === "test-kill-001" ? mockKillResult : mockAssessmentResult,
      error: null,
      meta: null,
    })
  ),

  // GET /api/report/:id
  http.get(`${API}/api/report/:id`, () =>
    HttpResponse.json({ success: true, data: mockReport, error: null, meta: null })
  ),

  // GET /api/report/:id/html
  http.get(`${API}/api/report/:id/html`, () =>
    HttpResponse.text("<html><body><h1>风险评估报告</h1></body></html>")
  ),

  // GET /api/dashboard/summary
  http.get(`${API}/api/dashboard/summary`, () =>
    HttpResponse.json({ success: true, data: mockDashboardSummary, error: null, meta: null })
  ),

  // GET /api/itineraries/:id (single — must be before the list endpoint)
  http.get(`${API}/api/itineraries/:id`, ({ params }) => {
    const id = params.id as string;
    return HttpResponse.json({
      success: true,
      data: {
        id,
        title: id === "test-itinerary-001" ? "九寨沟5日游" : "行程",
        original_filename: "行程.docx",
        status: id === "test-itinerary-001" ? "completed" : "processing",
        age_group: id === "test-itinerary-001" ? "66-70" : "71-75",
        health_tags: ["高血压"],
        created_at: "2026-01-01T00:00:00Z",
      },
      error: null,
      meta: null,
    });
  }),

  // GET /api/itineraries
  http.get(`${API}/api/itineraries`, () =>
    HttpResponse.json({
      success: true,
      data: {
        items: [
          {
            id: "test-itinerary-001",
            title: "九寨沟5日游",
            original_filename: "九寨沟.docx",
            status: "completed",
            age_group: "66-70",
            health_tags: ["高血压"],
            created_at: "2026-01-01T00:00:00Z",
          },
          {
            id: "test-itinerary-002",
            title: "黄山3日游",
            original_filename: "黄山.pdf",
            status: "processing",
            age_group: "71-75",
            health_tags: ["糖尿病", "关节炎"],
            created_at: "2026-01-02T00:00:00Z",
          },
        ],
        meta: { page: 1, limit: 20, total: 2 },
      },
      error: null,
      meta: null,
    })
  ),

  // GET /api/agent/trace/:id
  http.get(`${API}/api/agent/trace/:id`, () =>
    HttpResponse.json({
      success: true,
      data: {
        itinerary_id: "test-itinerary-001",
        overall_status: "running",
        steps: [
          {
            step: "document_parser",
            label: "文档解析",
            status: "completed",
            started_at: "2026-01-01T00:00:00Z",
            completed_at: "2026-01-01T00:00:01Z",
            error: null,
            progress: 100,
          },
          {
            step: "llm_extractor",
            label: "LLM 提取",
            status: "running",
            started_at: "2026-01-01T00:00:01Z",
            completed_at: null,
            error: null,
            progress: 60,
          },
          {
            step: "risk_engine",
            label: "风险评估",
            status: "pending",
            started_at: null,
            completed_at: null,
            error: null,
          },
          {
            step: "report_generator",
            label: "报告生成",
            status: "pending",
            started_at: null,
            completed_at: null,
            error: null,
          },
        ],
        result: null,
      },
      error: null,
      meta: null,
    })
  ),

  // DELETE /api/itineraries/:id
  http.delete(`${API}/api/itineraries/:id`, () =>
    HttpResponse.json({ success: true, data: { deleted: true }, error: null, meta: null })
  ),
];

// ── Error-state handlers ──────────────────────────────────────────
export const errorHandlers = [
  http.post(`${API}/api/upload`, () =>
    HttpResponse.json(
      { success: false, data: null, error: "文件解析失败", meta: null },
      { status: 422 }
    )
  ),
  http.post(`${API}/api/risk-analysis/:id`, () =>
    HttpResponse.json(
      { success: false, data: null, error: "规则引擎异常", meta: null },
      { status: 500 }
    )
  ),
  http.get(`${API}/api/report/:id`, () =>
    HttpResponse.json(
      { success: false, data: null, error: "报告未生成", meta: null },
      { status: 404 }
    )
  ),
];

// ── Network-failure handlers ──────────────────────────────────────
export const networkErrorHandlers = [
  http.post(`${API}/api/upload`, () => HttpResponse.error()),
  http.post(`${API}/api/risk-analysis/:id`, () => HttpResponse.error()),
  http.get(`${API}/api/report/:id`, () => HttpResponse.error()),
];
