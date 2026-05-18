import { describe, it, expect } from "vitest";
import { render, screen } from "@/tests/utils/test-utils";
import RiskBadge from "@/components/RiskBadge";

describe("RiskBadge", () => {
  it("renders the risk level text", () => {
    render(<RiskBadge level="高风险" score={65} />);
    expect(screen.getByText("高风险")).toBeInTheDocument();
  });

  it("renders the score number", () => {
    render(<RiskBadge level="可售" score={15} />);
    expect(screen.getByText("15")).toBeInTheDocument();
  });

  it("uses destructive variant for 不可售", () => {
    render(<RiskBadge level="不可售" score={90} />);
    const badge = screen.getByText("不可售");
    expect(badge).toHaveClass("bg-destructive");
  });

  it("applies green ring for 可售", () => {
    render(<RiskBadge level="可售" score={10} />);
    const circle = screen.getByText("10").parentElement;
    expect(circle).toHaveClass("ring-green-500");
  });

  it("applies red ring for 不可售", () => {
    render(<RiskBadge level="不可售" score={90} />);
    const circle = screen.getByText("90").parentElement;
    expect(circle).toHaveClass("ring-red-500");
  });

  it("applies yellow ring for 风险可控", () => {
    render(<RiskBadge level="风险可控" score={35} />);
    const circle = screen.getByText("35").parentElement;
    expect(circle).toHaveClass("ring-yellow-500");
  });

  it("applies orange ring for 高风险", () => {
    render(<RiskBadge level="高风险" score={65} />);
    const circle = screen.getByText("65").parentElement;
    expect(circle).toHaveClass("ring-orange-500");
  });

  it("renders correctly for each risk level", () => {
    const levels = ["可售", "风险可控", "高风险", "不可售"] as const;
    for (const level of levels) {
      const { unmount } = render(<RiskBadge level={level} score={42} />);
      expect(screen.getByText(level)).toBeInTheDocument();
      expect(screen.getByText("42")).toBeInTheDocument();
      unmount();
    }
  });
});
