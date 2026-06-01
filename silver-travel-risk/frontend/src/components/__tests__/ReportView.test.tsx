import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@/tests/utils/test-utils";
import ReportView from "@/features/report/ReportView";
import { mockReport } from "@/tests/utils/mock-data";
import { server } from "@/tests/mocks/server";

describe("ReportView", () => {
  it("renders loading skeleton initially", () => {
    render(<ReportView itineraryId="test-itinerary-001" />);
    const skeletons = document.querySelectorAll(".animate-pulse");
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it("renders report data after loading", async () => {
    render(<ReportView itineraryId="test-itinerary-001" />);

    await waitFor(() => {
      expect(screen.getByText(mockReport.trip_name!)).toBeInTheDocument();
    });

    expect(screen.getByText(/5 天行程/)).toBeInTheDocument();
    expect(screen.getByText(mockReport.risk_level)).toBeInTheDocument();
    expect(screen.getByText(String(mockReport.overall_score))).toBeInTheDocument();
  });

  it("renders dimension chart", async () => {
    render(<ReportView itineraryId="test-itinerary-001" />);

    await waitFor(() => {
      expect(screen.getByText("Five-Dimension Dashboard")).toBeInTheDocument();
    });
  });

  it("renders executive summary and KRI panel", async () => {
    render(<ReportView itineraryId="test-itinerary-001" />);

    await waitFor(() => {
      expect(screen.getByText("Executive Summary")).toBeInTheDocument();
      expect(screen.getByText("KRI Monitoring Panel")).toBeInTheDocument();
    });
  });

  it("renders worst case warnings when present", async () => {
    render(<ReportView itineraryId="test-itinerary-001" />);

    await waitFor(() => {
      expect(screen.getByText("最坏情况预警")).toBeInTheDocument();
      expect(screen.getByText(/海拔 3200m 过夜/)).toBeInTheDocument();
    });
  });

  it("renders stacking risks", async () => {
    render(<ReportView itineraryId="test-itinerary-001" />);

    await waitFor(() => {
      expect(screen.getByText("风险叠加")).toBeInTheDocument();
      expect(screen.getByText(/高海拔 \+ 长步行/)).toBeInTheDocument();
    });
  });

  it("renders fix suggestions", async () => {
    render(<ReportView itineraryId="test-itinerary-001" />);

    await waitFor(() => {
      expect(screen.getByText("改进建议")).toBeInTheDocument();
      expect(screen.getAllByText(/减少步行时间至 3 小时以内/).length).toBeGreaterThan(0);
    });
  });

  it("renders summary text", async () => {
    render(<ReportView itineraryId="test-itinerary-001" />);

    await waitFor(() => {
      expect(screen.getByText("Advisory Narrative")).toBeInTheDocument();
      expect(screen.getByText(/该行程总体风险较高/)).toBeInTheDocument();
    });
  });

  it("renders export actions", async () => {
    render(<ReportView itineraryId="test-itinerary-001" />);

    await waitFor(() => {
      expect(screen.getByText("导出 PDF")).toBeInTheDocument();
      expect(screen.getByText("导出 HTML")).toBeInTheDocument();
    });
  });

  it("renders scenario analysis and benchmarking", async () => {
    render(<ReportView itineraryId="test-itinerary-001" />);

    await waitFor(() => {
      expect(screen.getByText("Scenario Analysis")).toBeInTheDocument();
      expect(screen.getByText("Benchmarking")).toBeInTheDocument();
    });
  });

  it("renders kill rule alert when rules present", async () => {
    // Override handler for this specific test to return kill result
    const { http, HttpResponse } = await import("msw");
    server.use(
      http.get("*/api/report/:id", () =>
        HttpResponse.json({
          success: true,
          data: {
            ...mockReport,
            triggered_kill_rules: [
              { rule_id: "KILL-001", reason: "海拔 4000m 以上，高龄旅客不可售" },
            ],
          },
          error: null,
          meta: null,
        })
      )
    );

    render(<ReportView itineraryId="test-kill-001" />);

    await waitFor(() => {
      expect(screen.getByText(/KILL-001/)).toBeInTheDocument();
    });
  });

  it("shows error state on API failure", async () => {
    const { http, HttpResponse } = await import("msw");
    server.use(
      http.get("*/api/report/:id", () =>
        HttpResponse.json(
          { success: false, data: null, error: "报告未生成", meta: null },
          { status: 404 }
        )
      )
    );

    render(<ReportView itineraryId="test-nonexistent" />);

    await waitFor(() => {
      expect(screen.getByText("加载报告失败")).toBeInTheDocument();
    });
  });
});
