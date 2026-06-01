import { apiClient } from "@/lib/api";
import type { DashboardSummary } from "@/lib/types";

export type DashboardServiceResult<T> = { ok: true; data: T } | { ok: false; error: string };

export class DashboardService {
  async getSummary(limit = 6): Promise<DashboardServiceResult<DashboardSummary>> {
    const res = await apiClient.getDashboardSummary(limit);
    if (!res.success || !res.data) {
      return { ok: false, error: res.error || "获取 Dashboard 聚合数据失败" };
    }
    return { ok: true, data: res.data };
  }
}

export const dashboardService = new DashboardService();
