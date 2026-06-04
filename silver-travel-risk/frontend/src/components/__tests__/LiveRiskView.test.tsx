import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@/tests/utils/test-utils";
import LiveRiskView from "@/features/live-risk/LiveRiskView";

// Mock useParams from next/navigation (already global-mocked, but we need "id")
vi.mock("next/navigation", () => ({
  useParams: () => ({ id: "test-itinerary-001" }),
  useRouter: () => ({ push: vi.fn(), back: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/live/test-itinerary-001",
}));

// Mock the API module to avoid real network calls
vi.mock("@/lib/api", () => ({
  submitCheckin: vi.fn(),
  getLiveStatus: vi.fn(),
}));

describe("LiveRiskView", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the checkin form", async () => {
    // Dynamically import after mocks are set
    const { getLiveStatus } = await import("@/lib/api");
    vi.mocked(getLiveStatus).mockResolvedValue({
      success: true,
      data: { itinerary_id: "test", snapshots: [], checkin_count: 0, latest: null, trend: [] },
      error: null,
      meta: null,
    });

    render(<LiveRiskView />);
    await screen.findByText("行中动态评估");
    expect(screen.getByText("📍 当前位置打卡")).toBeInTheDocument();
  });

  it("renders empty state when no checkins", async () => {
    const { getLiveStatus } = await import("@/lib/api");
    vi.mocked(getLiveStatus).mockResolvedValue({
      success: true,
      data: { itinerary_id: "test", snapshots: [], checkin_count: 0, latest: null, trend: [] },
      error: null,
      meta: null,
    });

    render(<LiveRiskView />);
    expect(await screen.findByText("行中动态评估")).toBeInTheDocument();
  });

  it("renders checkin form fields", async () => {
    const { getLiveStatus } = await import("@/lib/api");
    vi.mocked(getLiveStatus).mockResolvedValue({
      success: true,
      data: { itinerary_id: "test", snapshots: [], checkin_count: 0, latest: null, trend: [] },
      error: null,
      meta: null,
    });

    render(<LiveRiskView />);
    await screen.findByText("行中动态评估");
    expect(screen.getByText("第几天")).toBeInTheDocument();
    expect(screen.getByText("健康状态")).toBeInTheDocument();
    expect(screen.getByText("纬度")).toBeInTheDocument();
    expect(screen.getByText("经度")).toBeInTheDocument();
    expect(screen.getByText("当前活动")).toBeInTheDocument();
    expect(screen.getByText("备注")).toBeInTheDocument();
  });

  it("renders submit button", async () => {
    const { getLiveStatus } = await import("@/lib/api");
    vi.mocked(getLiveStatus).mockResolvedValue({
      success: true,
      data: { itinerary_id: "test", snapshots: [], checkin_count: 0, latest: null, trend: [] },
      error: null,
      meta: null,
    });

    render(<LiveRiskView />);
    await screen.findByText("行中动态评估");
    expect(screen.getByRole("button", { name: "提交打卡" })).toBeInTheDocument();
  });
});
