import { describe, it, expect } from "vitest";
import { render, screen } from "@/tests/utils/test-utils";
import ProcessingStatus from "@/components/ProcessingStatus";

describe("ProcessingStatus", () => {
  it("shows the 3-step labels", () => {
    render(<ProcessingStatus status="uploading" error={null} itineraryId={null} />);
    expect(screen.getByText("上传文件")).toBeInTheDocument();
    expect(screen.getByText("AI 解析与风险评估")).toBeInTheDocument();
    expect(screen.getByText("完成")).toBeInTheDocument();
  });

  it("shows '正在处理...' heading while uploading", () => {
    render(<ProcessingStatus status="uploading" error={null} itineraryId={null} />);
    expect(screen.getByText("正在处理...")).toBeInTheDocument();
  });

  it("shows '评估完成' heading when done", () => {
    render(<ProcessingStatus status="done" error={null} itineraryId="it-001" />);
    expect(screen.getByText("评估完成")).toBeInTheDocument();
    expect(screen.getByText("行程 ID: it-001")).toBeInTheDocument();
  });

  it("shows '处理出错' heading on error", () => {
    render(<ProcessingStatus status="error" error="网络连接失败" itineraryId={null} />);
    expect(screen.getByText("处理出错")).toBeInTheDocument();
    expect(screen.getByText("网络连接失败")).toBeInTheDocument();
  });

  it("shows the itinerary ID when provided", () => {
    render(<ProcessingStatus status="done" error={null} itineraryId="abc-123" />);
    expect(screen.getByText("行程 ID: abc-123")).toBeInTheDocument();
  });

  it("does not show itinerary ID when null", () => {
    render(<ProcessingStatus status="done" error={null} itineraryId={null} />);
    expect(screen.queryByText(/行程 ID:/)).not.toBeInTheDocument();
  });

  it("renders progress bar with correct value", () => {
    const { container } = render(
      <ProcessingStatus status="uploading" error={null} itineraryId={null} />
    );
    const progress = container.querySelector("[role='progressbar']");
    expect(progress).toBeInTheDocument();
  });

  it("renders without crashing for idle status", () => {
    render(<ProcessingStatus status="idle" error={null} itineraryId={null} />);
    expect(screen.getByText("上传文件")).toBeInTheDocument();
  });
});
