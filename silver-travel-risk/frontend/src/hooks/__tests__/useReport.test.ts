import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, waitFor, act } from "@testing-library/react";
import { useReport } from "@/hooks/useReport";
import { server } from "@/tests/mocks/server";
import { http, HttpResponse } from "msw";

const API = "http://localhost:8000";

describe("useReport", () => {
  beforeEach(() => {
    server.resetHandlers();
  });

  it("fetches report on mount", async () => {
    const { result } = renderHook(() => useReport("test-itinerary-001"));

    await waitFor(() => {
      expect(result.current.report).not.toBeNull();
    });

    expect(result.current.report?.risk_level).toBe("高风险");
  }, 10_000);

  it("starts in loading state", () => {
    const { result } = renderHook(() => useReport("test-itinerary-001"));
    expect(result.current.isLoading).toBe(true);
  });

  it("returns error on API failure", async () => {
    server.use(
      http.get(`${API}/api/report/err-id`, () =>
        HttpResponse.json(
          { success: false, data: null, error: "报告不存在", meta: null },
          { status: 404 }
        )
      )
    );

    const { result } = renderHook(() => useReport("err-id"));

    await waitFor(() => {
      expect(result.current.error).toBeTruthy();
    });
  }, 10_000);
});
