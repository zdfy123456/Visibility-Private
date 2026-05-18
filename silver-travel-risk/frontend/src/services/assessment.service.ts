import { apiClient } from "@/lib/api";
import type { AssessmentResult } from "@/lib/types";

export type ServiceResult<T> = { ok: true; data: T } | { ok: false; error: string };

export class AssessmentService {
  async runAssessment(itineraryId: string): Promise<ServiceResult<AssessmentResult>> {
    const res = await apiClient.runAssessment(itineraryId);
    if (!res.success || !res.data) return { ok: false, error: res.error || "评估失败" };
    return { ok: true, data: res.data };
  }

  async getAssessment(itineraryId: string): Promise<ServiceResult<AssessmentResult | null>> {
    const res = await apiClient.getAssessment(itineraryId);
    if (!res.success) return { ok: false, error: res.error || "获取评估结果失败" };
    return { ok: true, data: res.data };
  }
}

export const assessmentService = new AssessmentService();
