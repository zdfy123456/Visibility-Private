import { describe, it, expect } from "vitest";
import { render, screen } from "@/tests/utils/test-utils";
import { AssessmentView } from "@/components/AssessmentView";
import { mockAssessmentResult, mockKillResult } from "@/tests/utils/mock-data";

describe("AssessmentView", () => {
  it("renders loading skeleton when loading=true", () => {
    render(<AssessmentView assessment={mockAssessmentResult} loading={true} />);
    const skeletons = document.querySelectorAll(".animate-pulse");
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it("renders the assessment heading", () => {
    render(<AssessmentView assessment={mockAssessmentResult} />);
    expect(screen.getByText("风险评估结果")).toBeInTheDocument();
  });

  it("renders the itinerary ID", () => {
    render(<AssessmentView assessment={mockAssessmentResult} />);
    expect(screen.getByText(/test-itinerary-001/)).toBeInTheDocument();
  });

  it("renders the risk badge with level and score", () => {
    render(<AssessmentView assessment={mockAssessmentResult} />);
    expect(screen.getByText("高风险")).toBeInTheDocument();
    expect(screen.getByText("65")).toBeInTheDocument();
  });

  it("renders the dimension chart section", () => {
    render(<AssessmentView assessment={mockAssessmentResult} />);
    expect(screen.getByText("5 维风险评分")).toBeInTheDocument();
  });

  it("renders KillRuleAlert when triggered_kill_rules exist", () => {
    render(<AssessmentView assessment={mockKillResult} />);
    expect(screen.getByText(/KILL-001/)).toBeInTheDocument();
    expect(screen.getByText(/KILL-005/)).toBeInTheDocument();
  });

  it("does not render kill rules section when rules are empty", () => {
    render(<AssessmentView assessment={mockAssessmentResult} />);
    expect(screen.queryByText(/KILL-001/)).not.toBeInTheDocument();
  });

  it("renders stacking risks when present", () => {
    render(<AssessmentView assessment={mockAssessmentResult} />);
    expect(screen.getByText("风险叠加")).toBeInTheDocument();
    expect(screen.getByText(/高海拔 \+ 长步行/)).toBeInTheDocument();
  });

  it("renders fix suggestions", () => {
    render(<AssessmentView assessment={mockAssessmentResult} />);
    expect(screen.getByText("改进建议")).toBeInTheDocument();
    expect(screen.getByText("第2天 九寨沟")).toBeInTheDocument();
    expect(screen.getByText(/减少步行时间至 3 小时以内/)).toBeInTheDocument();
  });

  it("renders summary text", () => {
    render(<AssessmentView assessment={mockAssessmentResult} />);
    expect(screen.getByText("综合评估")).toBeInTheDocument();
    expect(screen.getByText(/该行程总体风险较高/)).toBeInTheDocument();
  });

  it("does not render summary when not provided", () => {
    const noSummary = { ...mockAssessmentResult, summary_text: "" };
    render(<AssessmentView assessment={noSummary} />);
    expect(screen.queryByText("综合评估")).not.toBeInTheDocument();
  });
});
