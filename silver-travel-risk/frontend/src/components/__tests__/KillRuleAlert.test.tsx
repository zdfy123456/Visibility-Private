import { describe, it, expect } from "vitest";
import { render, screen } from "@/tests/utils/test-utils";
import KillRuleAlert from "@/components/KillRuleAlert";
import { mockKillRules, mockEmptyKillRules } from "@/tests/utils/mock-data";

describe("KillRuleAlert", () => {
  it("renders the destructive alert title", () => {
    render(<KillRuleAlert rules={mockKillRules} />);
    expect(screen.getByText("否决规则触发 — 不可售")).toBeInTheDocument();
  });

  it("renders each rule with its id and reason", () => {
    render(<KillRuleAlert rules={mockKillRules} />);
    expect(screen.getByText(/KILL-001/)).toBeInTheDocument();
    expect(screen.getByText(/海拔 4000m/)).toBeInTheDocument();
    expect(screen.getByText(/KILL-005/)).toBeInTheDocument();
    expect(screen.getByText(/6 小时/)).toBeInTheDocument();
  });

  it("renders correctly with a single rule", () => {
    render(<KillRuleAlert rules={[mockKillRules[0]]} />);
    expect(screen.getByText("否决规则触发 — 不可售")).toBeInTheDocument();
    expect(screen.getByText(/KILL-001/)).toBeInTheDocument();
  });

  it("renders correctly with empty rules array", () => {
    render(<KillRuleAlert rules={mockEmptyKillRules} />);
    expect(screen.getByText("否决规则触发 — 不可售")).toBeInTheDocument();
    const list = screen.getByRole("list");
    expect(list.children).toHaveLength(0);
  });

  it("uses destructive alert variant", () => {
    render(<KillRuleAlert rules={mockKillRules} />);
    const alert = screen.getByRole("alert");
    expect(alert).toHaveClass("text-destructive");
  });
});
