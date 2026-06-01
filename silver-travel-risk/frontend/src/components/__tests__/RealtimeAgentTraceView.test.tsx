import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@/tests/utils/test-utils";
import { RealtimeAgentTraceView } from "@/components/RealtimeAgentTraceView";
import { mockAgentTrace, mockSteps } from "@/tests/utils/mock-data";
import type { EventEnvelope } from "@/lib/types";

// Mock the useAgentEvents hook
const mockUseAgentEvents = vi.fn();
vi.mock("@/lib/useAgentEvents", () => ({
  useAgentEvents: (opts: unknown) => mockUseAgentEvents(opts),
}));

const mockEvents: EventEnvelope[] = [
  {
    event_id: "evt-001",
    event_type: "agent.step",
    itinerary_id: "test-itinerary-001",
    trace_id: "trace-001",
    timestamp: "2026-01-01T00:00:01Z",
    payload: {},
    retry_count: 0,
  },
  {
    event_id: "evt-002",
    event_type: "assessment.completed",
    itinerary_id: "test-itinerary-001",
    trace_id: "trace-001",
    timestamp: "2026-01-01T00:00:05Z",
    payload: {},
    retry_count: 0,
  },
];

describe("RealtimeAgentTraceView", () => {
  it("renders connection status when connected", () => {
    mockUseAgentEvents.mockReturnValue({
      trace: mockAgentTrace,
      connected: true,
      events: mockEvents,
      error: null,
    });

    render(
      <RealtimeAgentTraceView traceId="trace-001" itineraryId="test-itinerary-001" />
    );

    expect(screen.getByText("实时连接")).toBeInTheDocument();
  });

  it("renders trace ID badge", () => {
    mockUseAgentEvents.mockReturnValue({
      trace: mockAgentTrace,
      connected: true,
      events: mockEvents,
      error: null,
    });

    render(
      <RealtimeAgentTraceView traceId="trace-001" itineraryId="test-itinerary-001" />
    );

    expect(screen.getByText("trace-001")).toBeInTheDocument();
  });

  it("renders disconnected state", () => {
    mockUseAgentEvents.mockReturnValue({
      trace: { ...mockAgentTrace, steps: [], overall_status: "pending" },
      connected: false,
      events: [],
      error: null,
    });

    render(
      <RealtimeAgentTraceView traceId="trace-002" itineraryId="test-itinerary-002" />
    );

    expect(screen.getByText("未连接")).toBeInTheDocument();
  });

  it("renders disconnected with error message", () => {
    mockUseAgentEvents.mockReturnValue({
      trace: { ...mockAgentTrace, steps: [], overall_status: "pending" },
      connected: false,
      events: [],
      error: "WebSocket 连接失败",
    });

    render(
      <RealtimeAgentTraceView traceId="trace-003" itineraryId="test-itinerary-003" />
    );

    expect(screen.getByText("WebSocket 连接失败")).toBeInTheDocument();
  });

  it("renders agent trace steps", () => {
    mockUseAgentEvents.mockReturnValue({
      trace: mockAgentTrace,
      connected: true,
      events: [],
      error: null,
    });

    render(
      <RealtimeAgentTraceView traceId="trace-001" itineraryId="test-itinerary-001" />
    );

    for (const step of mockSteps) {
      expect(screen.getByText(step.label)).toBeInTheDocument();
    }
  });

  it("renders event stream", () => {
    mockUseAgentEvents.mockReturnValue({
      trace: mockAgentTrace,
      connected: true,
      events: mockEvents,
      error: null,
    });

    render(
      <RealtimeAgentTraceView traceId="trace-001" itineraryId="test-itinerary-001" />
    );

    expect(screen.getByText("实时事件流")).toBeInTheDocument();
    expect(screen.getByText("Agent 步骤")).toBeInTheDocument();
    expect(screen.getByText("评估完成")).toBeInTheDocument();
  });

  it("renders event count badge", () => {
    mockUseAgentEvents.mockReturnValue({
      trace: mockAgentTrace,
      connected: true,
      events: mockEvents,
      error: null,
    });

    render(
      <RealtimeAgentTraceView traceId="trace-001" itineraryId="test-itinerary-001" />
    );

    expect(screen.getByText("2")).toBeInTheDocument();
  });

  it("does not render event stream when events empty", () => {
    mockUseAgentEvents.mockReturnValue({
      trace: mockAgentTrace,
      connected: false,
      events: [],
      error: null,
    });

    render(
      <RealtimeAgentTraceView traceId="trace-001" itineraryId="test-itinerary-001" />
    );

    expect(screen.queryByText("实时事件流")).not.toBeInTheDocument();
  });
});
