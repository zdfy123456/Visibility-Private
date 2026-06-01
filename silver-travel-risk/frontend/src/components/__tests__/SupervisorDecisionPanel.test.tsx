import { describe, it, expect } from "vitest";
import { render, screen } from "@/tests/utils/test-utils";
import SupervisorDecisionPanel from "@/components/SupervisorDecisionPanel";
import type { SupervisorDecision } from "@/lib/types";

const decisions: SupervisorDecision[] = [
  {
    from: "EXTRACTOR",
    action: "PROCEED",
    to: "ASSESSOR",
    reason: "LLM 提取置信度 0.85 → 通过",
    metadata: { confidence: 0.85 },
  },
  {
    from: "EXTRACTOR",
    action: "RETRY",
    to: "EXTRACTOR",
    reason: "置信度 0.45 低于阈值 0.6 → 重试",
    metadata: { confidence: 0.45, retry: 1 },
  },
  {
    from: "ASSESSOR",
    action: "SKIP_TO_REPORT",
    to: null,
    reason: "Kill Rule KR-001 触发 → 跳过评分",
    metadata: {},
  },
];

describe("SupervisorDecisionPanel", () => {
  it("returns null when decisions array is empty", () => {
    const { container } = render(<SupervisorDecisionPanel decisions={[]} />);
    expect(container.innerHTML).toBe("");
  });

  it("returns null when decisions is undefined", () => {
    const { container } = render(
      <SupervisorDecisionPanel decisions={undefined as unknown as SupervisorDecision[]} />
    );
    expect(container.innerHTML).toBe("");
  });

  it("renders the panel title", () => {
    render(<SupervisorDecisionPanel decisions={decisions} />);
    expect(screen.getByText(/Supervisor 决策历史/)).toBeInTheDocument();
  });

  it("renders all decision actions with labels", () => {
    render(<SupervisorDecisionPanel decisions={decisions} />);
    expect(screen.getByText("继续")).toBeInTheDocument();
    expect(screen.getByText("重试")).toBeInTheDocument();
    expect(screen.getByText("跳至报告")).toBeInTheDocument();
  });

  it("renders agent role badges", () => {
    render(<SupervisorDecisionPanel decisions={decisions} />);
    expect(screen.getAllByText("EXTRACTOR")).toHaveLength(3);
    expect(screen.getAllByText("ASSESSOR")).toHaveLength(2);
  });

  it("renders decision reasons", () => {
    render(<SupervisorDecisionPanel decisions={decisions} />);
    expect(screen.getByText(/LLM 提取置信度 0.85/)).toBeInTheDocument();
    expect(screen.getByText(/Kill Rule KR-001/)).toBeInTheDocument();
  });

  it("renders metadata when present", () => {
    render(<SupervisorDecisionPanel decisions={decisions} />);
    expect(screen.getByText(/confidence: 0.85/)).toBeInTheDocument();
    expect(screen.getByText(/confidence: 0.45/)).toBeInTheDocument();
    expect(screen.getByText(/retry: 1/)).toBeInTheDocument();
  });

  it("renders timeline", () => {
    render(<SupervisorDecisionPanel decisions={decisions} />);
    const timelineLine = document.querySelector(".absolute.left-4");
    expect(timelineLine).toBeInTheDocument();
  });

  it("handles unknown action gracefully", () => {
    render(
      <SupervisorDecisionPanel
        decisions={[
          {
            from: "PARSER",
            action: "UNKNOWN",
            to: null,
            reason: "test fallback",
            metadata: {},
          },
        ]}
      />
    );
    expect(screen.getByText("UNKNOWN")).toBeInTheDocument();
    expect(screen.getByText("test fallback")).toBeInTheDocument();
  });
});
