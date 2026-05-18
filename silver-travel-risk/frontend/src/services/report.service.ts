import { apiClient } from "@/lib/api";
import type { ReportData } from "@/lib/types";

export type ServiceResult<T> = { ok: true; data: T } | { ok: false; error: string };

export class ReportService {
  async getReport(itineraryId: string): Promise<ServiceResult<ReportData>> {
    const res = await apiClient.getReport(itineraryId);
    if (!res.success || !res.data) return { ok: false, error: res.error || "获取报告失败" };
    return { ok: true, data: res.data };
  }

  async getReportHtml(itineraryId: string): Promise<ServiceResult<string>> {
    try {
      const html = await apiClient.getReportHtml(itineraryId);
      return { ok: true, data: html };
    } catch (e) {
      return { ok: false, error: e instanceof Error ? e.message : "获取HTML报告失败" };
    }
  }
}

export const reportService = new ReportService();
