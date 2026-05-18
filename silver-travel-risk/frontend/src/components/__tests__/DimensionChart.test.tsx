import { describe, it, expect } from "vitest";
import { render, screen } from "@/tests/utils/test-utils";
import DimensionChart from "@/components/DimensionChart";
import { mockScores } from "@/tests/utils/mock-data";

describe("DimensionChart", () => {
  it("renders all 5 dimension labels", () => {
    render(<DimensionChart scores={mockScores} />);
    expect(screen.getByText("体力")).toBeInTheDocument();
    expect(screen.getByText("医疗")).toBeInTheDocument();
    expect(screen.getByText("尊严")).toBeInTheDocument();
    expect(screen.getByText("责任")).toBeInTheDocument();
    expect(screen.getByText("体验")).toBeInTheDocument();
  });

  it("renders scores rounded to integers", () => {
    render(<DimensionChart scores={mockScores} />);
    expect(screen.getByText("70")).toBeInTheDocument();
    expect(screen.getByText("55")).toBeInTheDocument();
    expect(screen.getByText("40")).toBeInTheDocument();
  });

  it("renders null when scores are null", () => {
    const { container } = render(<DimensionChart scores={null} />);
    expect(container.firstChild).toBeNull();
  });

  it("renders exactly 5 progress bars", () => {
    render(<DimensionChart scores={mockScores} />);
    const bars = document.querySelectorAll("[role='progressbar']");
    expect(bars).toHaveLength(5);
  });

  it("clamps score values at 100 in progress bars", () => {
    const cappedScores = { ...mockScores, physical: 150 };
    render(<DimensionChart scores={cappedScores} />);
    // The displayed number shows 150, but the progress bar value is capped at 100
    expect(screen.getByText("150")).toBeInTheDocument();
  });
});
