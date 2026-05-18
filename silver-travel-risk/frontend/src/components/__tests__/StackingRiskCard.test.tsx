import { describe, it, expect } from "vitest";
import { render, screen } from "@/tests/utils/test-utils";
import StackingRiskCard from "@/components/StackingRiskCard";
import { mockStackingRisks } from "@/tests/utils/mock-data";

describe("StackingRiskCard", () => {
  it("renders the risk description", () => {
    render(<StackingRiskCard risk={mockStackingRisks[0]} />);
    expect(screen.getByText(mockStackingRisks[0].description)).toBeInTheDocument();
  });

  it("renders the bonus score with + prefix", () => {
    render(<StackingRiskCard risk={mockStackingRisks[0]} />);
    expect(screen.getByText("+25")).toBeInTheDocument();
  });

  it("renders the conditions count", () => {
    render(<StackingRiskCard risk={mockStackingRisks[0]} />);
    expect(screen.getByText("组合条件: 2 项")).toBeInTheDocument();
  });

  it("has yellow-themed styling", () => {
    render(<StackingRiskCard risk={mockStackingRisks[0]} />);
    const card = document.querySelector(".border-yellow-300");
    expect(card).toBeInTheDocument();
  });
});
