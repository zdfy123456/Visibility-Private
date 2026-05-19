import type {
  APIResponse,
  UploadResult,
  UploadAndAssessResult,
  AssessmentResult,
  ReportData,
  ItineraryListItem,
  PaginatedItineraries,
} from "./types";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export class RiskApiClient {
  readonly baseUrl: string;

  constructor(baseUrl?: string) {
    this.baseUrl = baseUrl || BASE_URL;
  }

  private async request<T>(url: string, options?: RequestInit): Promise<APIResponse<T>> {
    try {
      const res = await fetch(this.baseUrl + url, {
        ...options,
        headers: {
          ...(options?.headers || {}),
        },
      });
      if (!res.ok) {
        const status = res.status;
        if (status >= 500)
          return { success: false, data: null, error: `服务器错误 (${status})`, meta: null };
        if (status >= 400)
          return { success: false, data: null, error: `请求参数错误 (${status})`, meta: null };
        return { success: false, data: null, error: `HTTP ${status}`, meta: null };
      }
      return await res.json();
    } catch (e) {
      return {
        success: false,
        data: null,
        error: e instanceof Error ? `网络连接失败: ${e.message}` : "网络连接失败",
        meta: null,
      };
    }
  }

  /** POST /api/upload */
  async uploadFile(
    file: File,
    ageGroup: string,
    healthTags: string[]
  ): Promise<APIResponse<UploadResult>> {
    const form = new FormData();
    form.append("file", file);
    form.append("age_group", ageGroup);
    form.append("health_tags", JSON.stringify(healthTags));
    return this.request<UploadResult>("/api/upload", { method: "POST", body: form });
  }

  /** POST /api/risk-analysis/upload-and-assess */
  async uploadAndAssess(
    file: File,
    ageGroup: string,
    healthTags: string[]
  ): Promise<APIResponse<UploadAndAssessResult>> {
    const form = new FormData();
    form.append("file", file);
    form.append("age_group", ageGroup);
    form.append("health_tags", JSON.stringify(healthTags));
    return this.request<UploadAndAssessResult>("/api/risk-analysis/upload-and-assess", {
      method: "POST",
      body: form,
    });
  }

  /** POST /api/risk-analysis/{id} */
  async runAssessment(itineraryId: string): Promise<APIResponse<AssessmentResult>> {
    return this.request<AssessmentResult>(`/api/risk-analysis/${itineraryId}`, {
      method: "POST",
    });
  }

  /** GET /api/risk-analysis/{id} */
  async getAssessment(itineraryId: string): Promise<APIResponse<AssessmentResult>> {
    return this.request<AssessmentResult>(`/api/risk-analysis/${itineraryId}`);
  }

  /** GET /api/report/{id} */
  async getReport(itineraryId: string): Promise<APIResponse<ReportData>> {
    return this.request<ReportData>(`/api/report/${itineraryId}`);
  }

  /** GET /api/report/{id}/html — returns raw HTML string */
  async getReportHtml(itineraryId: string): Promise<string> {
    try {
      const res = await fetch(`${this.baseUrl}/api/report/${itineraryId}/html`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (e) {
      throw new Error(e instanceof Error ? e.message : "获取报告HTML失败");
    }
  }

  /** GET /api/itineraries */
  async listItineraries(page = 1, limit = 20): Promise<APIResponse<PaginatedItineraries>> {
    return this.request<PaginatedItineraries>(`/api/itineraries?page=${page}&limit=${limit}`);
  }

  /** GET /api/itineraries/{id} */
  async getItinerary(itineraryId: string): Promise<APIResponse<ItineraryListItem>> {
    return this.request<ItineraryListItem>(`/api/itineraries/${itineraryId}`);
  }

  /** DELETE /api/itineraries/{id} */
  async deleteItinerary(itineraryId: string): Promise<APIResponse<{ deleted: boolean }>> {
    return this.request<{ deleted: boolean }>(`/api/itineraries/${itineraryId}`, {
      method: "DELETE",
    });
  }
}

export const apiClient = new RiskApiClient();

// Backward-compatible exports
export async function uploadFile(
  file: File,
  ageGroup: string,
  healthTags: string[]
): Promise<APIResponse<UploadResult>> {
  return apiClient.uploadFile(file, ageGroup, healthTags);
}

export async function assessItinerary(itineraryId: string): Promise<APIResponse<AssessmentResult>> {
  return apiClient.runAssessment(itineraryId);
}

export async function uploadAndAssess(
  file: File,
  ageGroup: string,
  healthTags: string[]
): Promise<APIResponse<UploadAndAssessResult>> {
  return apiClient.uploadAndAssess(file, ageGroup, healthTags);
}

export async function getReport(itineraryId: string): Promise<APIResponse<ReportData>> {
  return apiClient.getReport(itineraryId);
}

export async function listItineraries(
  page = 1,
  limit = 20
): Promise<APIResponse<PaginatedItineraries>> {
  return apiClient.listItineraries(page, limit);
}

export async function deleteItinerary(
  itineraryId: string
): Promise<APIResponse<{ deleted: boolean }>> {
  return apiClient.deleteItinerary(itineraryId);
}
