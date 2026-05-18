import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@/tests/utils/test-utils";
import { EmptyState } from "@/components/EmptyState";

describe("EmptyState", () => {
  it("renders the title", () => {
    render(<EmptyState title="没有数据" />);
    expect(screen.getByText("没有数据")).toBeInTheDocument();
  });

  it("renders the description when provided", () => {
    render(<EmptyState title="没有数据" description="请上传行程文件开始评估" />);
    expect(screen.getByText("请上传行程文件开始评估")).toBeInTheDocument();
  });

  it("does not render description when not provided", () => {
    render(<EmptyState title="没有数据" />);
    const p = screen.queryByRole("paragraph");
    expect(p).not.toBeInTheDocument();
  });

  it("renders an action button when provided", () => {
    const onClick = vi.fn();
    render(<EmptyState title="没有数据" action={{ label: "上传文件", onClick }} />);
    const btn = screen.getByRole("button", { name: "上传文件" });
    expect(btn).toBeInTheDocument();
  });

  it("fires onClick when action button is clicked", async () => {
    const onClick = vi.fn();
    const { user } = render(
      <EmptyState title="没有数据" action={{ label: "上传文件", onClick }} />
    );
    await user.click(screen.getByRole("button", { name: "上传文件" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("renders a default icon when no custom icon provided", () => {
    render(<EmptyState title="没有数据" />);
    // PackageOpen icon renders an SVG
    const svg = document.querySelector("svg");
    expect(svg).toBeInTheDocument();
  });

  it("renders custom icon when provided", () => {
    render(<EmptyState title="Custom" icon={<span data-testid="custom-icon">X</span>} />);
    expect(screen.getByTestId("custom-icon")).toBeInTheDocument();
  });
});
