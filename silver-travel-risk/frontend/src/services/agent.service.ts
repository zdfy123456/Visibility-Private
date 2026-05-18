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
  async getAgentTrace(itineraryId: string): Promise<ServiceResult<AgentTrace>> {
    // First, get the itinerary to determine its status
    const itineraryRes = await apiClient.getItinerary(itineraryId);
    if (!itineraryRes.success || !itineraryRes.data) {
      return { ok: false, error: itineraryRes.error || "获取行程信息失败" };
    }

    const itinerary = itineraryRes.data;
    let assessment: AssessmentResult | null = null;

    // Try to get assessment if available
    const assessRes = await apiClient.getAssessment(itineraryId);
    if (assessRes.success && assessRes.data) {
      assessment = assessRes.data;
    }

    // Derive pipeline steps from itinerary status
    const steps = this.deriveSteps(itinerary.status, assessment);

    const overallStatus = this.deriveOverallStatus(itinerary.status, assessment);

    return {
      ok: true,
      data: {
        itinerary_id: itineraryId,
        overall_status: overallStatus,
        steps,
        result: assessment,
      },
    };
  }

  private deriveSteps(status: string, assessment: AssessmentResult | null): AgentPipelineStep[] {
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
          stepStatus = assessment
            ? "completed"
            : index < PIPELINE_STEPS.length - 1
              ? "completed"
              : "pending";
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

  private deriveOverallStatus(
    status: string,
    assessment: AssessmentResult | null
  ): AgentTrace["overall_status"] {
    switch (status) {
      case "uploaded":
        return "idle";
      case "processing":
        return "running";
      case "completed":
        return assessment ? "completed" : "running";
      case "failed":
        return "failed";
      default:
        return "idle";
    }
  }
}

export const agentService = new AgentService();
