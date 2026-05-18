import { describe, it, expect } from "vitest";
import { render, screen } from "@/tests/utils/test-utils";
import { AgentTraceView } from "@/components/AgentTraceView";
import { mockAgentTrace, mockCompletedTrace, mockFailedTrace } from "@/tests/utils/mock-data";

describe("AgentTraceView", () => {
  describe("skeleton (loading) state", () => {
    it("renders skeleton when loading=true", () => {
      render(<AgentTraceView trace={mockAgentTrace} loading={true} />);
      // skeleton elements have animate-pulse class
      const skeletons = document.querySelectorAll(".animate-pulse");
      expect(skeletons.length).toBeGreaterThan(0);
    });

    it("does not render trace content while loading", () => {
      render(<AgentTraceView trace={mockAgentTrace} loading={true} />);
      expect(screen.queryByText("AI Agent 追踪")).not.toBeInTheDocument();
    });
  });

  describe("running state", () => {
    it("shows itinerary ID", () => {
      render(<AgentTraceView trace={mockAgentTrace} />);
      expect(screen.getByText(/行程ID: test-itinerary-001/)).toBeInTheDocument();
    });

    it("displays all pipeline step labels", () => {
      render(<AgentTraceView trace={mockAgentTrace} />);
      expect(screen.getByText("文档解析")).toBeInTheDocument();
      expect(screen.getByText("LLM 提取")).toBeInTheDocument();
      expect(screen.getByText("风险评估")).toBeInTheDocument();
      expect(screen.getByText("报告生成")).toBeInTheDocument();
    });

    it("shows '运行中' status badge", () => {
      render(<AgentTraceView trace={mockAgentTrace} />);
      expect(screen.getByText("运行中")).toBeInTheDocument();
    });
  });

  describe("completed state", () => {
    it("shows '已完成' status badge", () => {
      render(<AgentTraceView trace={mockCompletedTrace} />);
      expect(screen.getByText("已完成")).toBeInTheDocument();
    });

    it("renders the result summary card", () => {
      render(<AgentTraceView trace={mockCompletedTrace} />);
      expect(screen.getByText("评估结果")).toBeInTheDocument();
      expect(screen.getByText("高风险")).toBeInTheDocument();
    });
  });

  describe("failed state", () => {
    it("shows '失败' status badge", () => {
      render(<AgentTraceView trace={mockFailedTrace} />);
      const badges = screen.getAllByText("失败");
      expect(badges.length).toBeGreaterThanOrEqual(1);
    });

    it("shows step error message", () => {
      render(<AgentTraceView trace={mockFailedTrace} />);
      expect(screen.getByText("LLM API 超时")).toBeInTheDocument();
    });

    it("does not render result card when failed", () => {
      render(<AgentTraceView trace={mockFailedTrace} />);
      expect(screen.queryByText("评估结果")).not.toBeInTheDocument();
    });
  });
});
