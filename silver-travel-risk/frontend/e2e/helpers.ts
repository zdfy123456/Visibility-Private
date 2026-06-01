import type { Page, Route } from "@playwright/test";

export const MOCK_ITINERARY_ID = "550e8400-e29b-41d4-a716-446655440000";

const AUTH_USER = {
  id: "user-001",
  email: "qa@example.com",
  role: "operator",
  agency_id: "agency-001",
};

export const MOCK_ASSESS = {
  success: true,
  data: {
    itinerary_id: MOCK_ITINERARY_ID,
    risk_level: "风险可控",
    overall_score: 35.5,
    dimension_scores: {
      physical: 30,
      medical: 25,
      dignity: 20,
      liability: 15,
      experience: 10,
    },
    triggered_kill_rules: [],
    stacking_risks: [],
    fix_suggestions: [
      { target: "medical", suggestion: "配备随行医护人员", expected_score_reduction: 8 },
    ],
    summary_text: "该行程总体风险可控，建议关注医疗和体力安排。",
  },
  error: null,
  meta: null,
};

export const MOCK_REPORT = {
  success: true,
  data: {
    id: "report-001",
    itinerary_id: MOCK_ITINERARY_ID,
    trip_name: "云南五日银发游",
    total_days: 5,
    risk_level: "风险可控",
    overall_score: 35.5,
    dimension_scores: MOCK_ASSESS.data.dimension_scores,
    triggered_kill_rules: [],
    stacking_risks: [],
    fix_suggestions: MOCK_ASSESS.data.fix_suggestions,
    worst_case_warnings: [],
    unsellable_segments: [],
    summary_text: MOCK_ASSESS.data.summary_text,
    created_at: "2026-05-27T00:00:00.000Z",
    generated_at: "2026-05-27T00:00:00.000Z",
  },
  error: null,
  meta: null,
};

const MOCK_ITINERARY = {
  success: true,
  data: {
    id: MOCK_ITINERARY_ID,
    title: "云南五日银发游",
    status: "completed",
    original_filename: "云南五日游.docx",
    age_group: "66-70",
    health_tags: ["高血压"],
    created_at: "2026-05-27T00:00:00.000Z",
  },
  error: null,
  meta: null,
};

const MOCK_LIVE_RESULT = {
  success: true,
  data: {
    snapshot_id: "snap-001",
    itinerary_id: MOCK_ITINERARY_ID,
    timestamp: "2026-05-27T00:00:00.000Z",
    day: 2,
    location: { lat: 26.88, lon: 100.23, altitude: 2450 },
    activity: "玉龙雪山索道",
    dynamic_risk_level: "高风险",
    dynamic_overall_score: 72,
    dimension_scores: {
      physical: 72,
      medical: 64,
      dignity: 22,
      liability: 48,
      experience: 35,
    },
    triggered_kill_rules: [],
    triggered_stacking_risks: [
      { conditions: ["高海拔", "慢病"], bonus_score: 12, description: "高海拔叠加慢病客群" },
    ],
    realtime_data: {
      altitude: { elevation_meters: 2450, source: "fallback" },
      weather: { temperature: 12, humidity: 58, condition: "多云", source: "fallback" },
      hospital: {
        hospitals: [{ name: "丽江市人民医院", distance_km: 18.5, level: "三甲" }],
        source: "fallback",
      },
    },
    fix_suggestions: [{ target: "行程", suggestion: "降低海拔活动强度" }],
    alert_triggered: true,
    alert_message: "检测到高海拔叠加慢病风险，请立即人工复核。",
  },
  error: null,
  meta: null,
};

const MOCK_LIVE_STATUS = {
  success: true,
  data: {
    itinerary_id: MOCK_ITINERARY_ID,
    snapshots: [],
    checkin_count: 0,
    latest: null,
    trend: [],
  },
  error: null,
  meta: null,
};

export async function mockAuthenticatedSession(page: Page) {
  await page.addInitScript((user) => {
    window.localStorage.setItem("silver_travel_auth_token", "qa-token");
    window.localStorage.setItem("silver_travel_auth_user", JSON.stringify(user));
  }, AUTH_USER);
}

export async function setupApiMocks(page: Page) {
  await page.route("**/api/**", async (route: Route) => {
    const url = route.request().url();
    const method = route.request().method();

    if (url.includes("/api/auth/login") || url.includes("/api/auth/register")) {
      return route.fulfill({
        status: 200,
        json: {
          success: true,
          data: {
            access_token: "qa-token",
            token_type: "bearer",
            expires_in: 3600,
            user: AUTH_USER,
          },
          error: null,
          meta: null,
        },
      });
    }

    if (url.includes("/api/auth/me")) {
      return route.fulfill({ status: 200, json: { success: true, data: AUTH_USER, error: null, meta: null } });
    }

    if (method === "POST" && url.includes("/api/risk-analysis/upload-and-assess")) {
      return route.fulfill({ status: 200, json: MOCK_ASSESS });
    }

    if (method === "POST" && url.match(/\/api\/risk-analysis\/[^/]+$/)) {
      return route.fulfill({ status: 200, json: MOCK_ASSESS });
    }

    if (method === "GET" && url.match(/\/api\/risk-analysis\/[^/]+$/)) {
      if (url.includes("empty-itinerary")) {
        return route.fulfill({ status: 200, json: { success: true, data: null, error: null, meta: null } });
      }
      return route.fulfill({ status: 200, json: MOCK_ASSESS });
    }

    if (method === "GET" && url.includes("/api/report/") && url.endsWith("/html")) {
      return route.fulfill({
        status: 200,
        contentType: "text/html;charset=utf-8",
        body: "<!doctype html><title>云南五日银发游</title><h1>风险评估报告</h1>",
      });
    }

    if (method === "GET" && url.includes("/api/report/")) {
      if (url.includes("missing-report")) {
        return route.fulfill({ status: 200, json: { success: true, data: null, error: null, meta: null } });
      }
      return route.fulfill({ status: 200, json: MOCK_REPORT });
    }

    if (method === "GET" && url.includes("/api/itineraries/")) {
      return route.fulfill({ status: 200, json: MOCK_ITINERARY });
    }

    if (method === "POST" && url.includes("/api/live/checkin")) {
      return route.fulfill({ status: 200, json: MOCK_LIVE_RESULT });
    }

    if (method === "POST" && url.includes("/api/live/status/")) {
      return route.fulfill({ status: 200, json: MOCK_LIVE_STATUS });
    }

    return route.fulfill({ status: 404, json: { success: false, data: null, error: "Not mocked", meta: null } });
  });
}

export async function openAsAuthenticatedUser(page: Page, path = "/") {
  await setupApiMocks(page);
  await mockAuthenticatedSession(page);
  await page.goto(path);
}
