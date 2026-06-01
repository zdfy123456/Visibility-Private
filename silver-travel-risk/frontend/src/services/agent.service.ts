import { apiClient } from "@/lib/api";
import type { AgentTrace, AgentPipelineStep, AgentStepStatus, AssessmentResult } from "@/lib/types";

export type ServiceResult<T> = { ok: true; data: T } | { ok: false; error: string };

const PIPELINE_STEPS: { step: string; label: string }[] = [
  { step: "document_parser", label: "文件解析" },
  { step: "llm_extractor", label: "LLM 提取" },
  { step: "risk_engine", label: "规则引擎" },
  { step: "report_generator", label: "报告生成" },
];

export class AgentService {
  /**
   * 获取 Agent 执行追踪。
   *
   * 优先从服务端 /api/risk-analysis/{id} 获取真实评估结果推导步骤状态，
   * 而非从 itinerary.status 猜测。实时更新请使用 useAgentEvents WebSocket hook。
   */
  async getAgentTrace(itineraryId: string): Promise<ServiceResult<AgentTrace>> {
    const assessRes = await apiClient.getAssessment(itineraryId);

    if (assessRes.success && assessRes.data) {
      // 有真实的评估结果 → 所有步骤已完成
      const now = new Date().toISOString();
      const steps: AgentPipelineStep[] = PIPELINE_STEPS.map((tpl) => ({
        step: tpl.step,
        label: tpl.label,
        status: "completed" as AgentStepStatus,
        started_at: now,
        completed_at: now,
        error: null,
        progress: 100,
      }));

      return {
        ok: true,
        data: {
          itinerary_id: itineraryId,
          overall_status: "completed",
          steps,
          result: assessRes.data,
        },
      };
    }

    // 无评估结果 → 检查行程状态
    const itineraryRes = await apiClient.getItinerary(itineraryId);
    if (!itineraryRes.success || !itineraryRes.data) {
      return { ok: false, error: itineraryRes.error || "获取行程信息失败" };
    }

    const itinerary = itineraryRes.data;
    const now = new Date().toISOString();
    const steps = this.deriveStepsFromStatus(itinerary.status);

    return {
      ok: true,
      data: {
        itinerary_id: itineraryId,
        overall_status: itinerary.status === "failed" ? "failed"
          : itinerary.status === "completed" ? "completed"
          : "running",
        steps,
        result: null,
      },
    };
  }

  private deriveStepsFromStatus(status: string): AgentPipelineStep[] {
    const now = new Date().toISOString();

    return PIPELINE_STEPS.map((template, index) => {
      let stepStatus: AgentStepStatus = "pending";
      let error: string | null = null;

      switch (status) {
        case "uploaded":
          stepStatus = index === 0 ? "completed" : "pending";
          break;
        case "processing":
          if (index < 2) stepStatus = "completed";
          else if (index === 2) stepStatus = "running";
          else stepStatus = "pending";
          break;
        case "completed":
          stepStatus = "completed";
          break;
        case "failed":
          stepStatus = index < 2 ? "completed" : index === 2 ? "failed" : "pending";
          error = index === 2 ? "评估失败" : null;
          break;
      }

      return {
        step: template.step,
        label: template.label,
        status: stepStatus,
        started_at: stepStatus !== "pending" ? now : null,
        completed_at: stepStatus === "completed" ? now : null,
        error,
        progress: stepStatus === "completed" ? 100 : stepStatus === "running" ? 50 : 0,
      };
    });
  }
}

export const agentService = new AgentService();
