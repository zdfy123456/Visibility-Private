import type {
  APIResponse,
  UploadResult,
  UploadAndAssessResult,
  AssessmentResult,
  DashboardSummary,
  ReportData,
  ItineraryListItem,
  PaginatedItineraries,
  LiveCheckinRequest,
  LiveCheckinResult,
  LiveStatus,
  UploadInputResult,
} from "./types";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "/api";
const TOKEN_KEY = "silver_travel_auth_token";
const USER_KEY = "silver_travel_auth_user";

export interface AuthUser {
  id?: string;
  user_id?: string;
  email: string;
  role: string;
  agency_id?: string | null;
}

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface AuthSession {
  access_token: string;
  token_type: string;
  expires_in: number;
  user: AuthUser;
}

export class RiskApiClient {
  readonly baseUrl: string;

  constructor(baseUrl?: string) {
    this.baseUrl = baseUrl || BASE_URL;
  }

  private buildUrl(url: string): string {
    if (this.baseUrl.endsWith("/api") && url.startsWith("/api/")) {
      return this.baseUrl + url.slice(4);
    }
    return this.baseUrl + url;
  }

  private getToken(): string | null {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(TOKEN_KEY);
  }

  getSession(): AuthSession | null {
    if (typeof window === "undefined") return null;
    const token = window.localStorage.getItem(TOKEN_KEY);
    const rawUser = window.localStorage.getItem(USER_KEY);
    if (!token || !rawUser) return null;

    try {
      return {
        access_token: token,
        token_type: "bearer",
        expires_in: 0,
        user: JSON.parse(rawUser) as AuthUser,
      };
    } catch {
      this.clearSession();
      return null;
    }
  }

  private setSession(session: AuthSession): void {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(TOKEN_KEY, session.access_token);
    window.localStorage.setItem(USER_KEY, JSON.stringify(session.user));
  }

  clearSession(): void {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(USER_KEY);
  }

  private buildHeaders(headers?: HeadersInit): Headers {
    const nextHeaders = new Headers(headers);
    const token = this.getToken();
    if (token && !nextHeaders.has("Authorization")) {
      nextHeaders.set("Authorization", `Bearer ${token}`);
    }
    return nextHeaders;
  }

  private async parseError(res: Response): Promise<string> {
    let detail = "";
    try {
      const payload = await res.json();
      const rawDetail = payload?.detail || payload?.message || payload?.error;
      if (Array.isArray(rawDetail)) {
        detail = rawDetail
          .map((item) => item?.msg || item?.message || String(item))
          .filter(Boolean)
          .join("；");
      } else if (rawDetail) {
        detail = String(rawDetail);
      }
    } catch {
      detail = "";
    }

    if (res.status === 401) {
      this.clearSession();
      return detail ? `请先登录或登录已过期：${detail} (401)` : "请先登录或登录已过期 (401)";
    }
    if (res.status === 403) {
      return detail ? `没有权限访问该资源：${detail} (403)` : "没有权限访问该资源 (403)";
    }
    if (res.status >= 500) {
      return `服务器错误 (${res.status})`;
    }
    return detail ? `请求参数错误：${detail} (${res.status})` : `请求参数错误 (${res.status})`;
  }

  private async request<T>(url: string, options?: RequestInit): Promise<APIResponse<T>> {
    try {
      const res = await fetch(this.buildUrl(url), {
        ...options,
        headers: this.buildHeaders(options?.headers),
      });
      if (!res.ok) {
        return { success: false, data: null, error: await this.parseError(res), meta: null };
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

  async login(credentials: AuthCredentials): Promise<APIResponse<AuthSession>> {
    const result = await this.request<AuthSession>("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });
    if (result.success && result.data) this.setSession(result.data);
    return result;
  }

  async register(credentials: AuthCredentials): Promise<APIResponse<AuthSession>> {
    const result = await this.request<AuthSession>("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });
    if (result.success && result.data) this.setSession(result.data);
    return result;
  }

  async me(): Promise<APIResponse<AuthUser>> {
    return this.request<AuthUser>("/api/auth/me");
  }

  logout(): void {
    this.clearSession();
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
      const res = await fetch(this.buildUrl(`/api/report/${itineraryId}/html`), {
        headers: this.buildHeaders(),
      });
      if (!res.ok) throw new Error(await this.parseError(res));
      return await res.text();
    } catch (e) {
      throw new Error(e instanceof Error ? e.message : "获取报告HTML失败");
    }
  }

  /** GET /api/report/{id}/pdf — returns blob */
  async getReportPdf(itineraryId: string): Promise<Blob> {
    try {
      const res = await fetch(this.buildUrl(`/api/report/${itineraryId}/pdf`), {
        headers: this.buildHeaders(),
      });
      if (!res.ok) throw new Error(await this.parseError(res));
      return await res.blob();
    } catch (e) {
      throw new Error(e instanceof Error ? e.message : "获取PDF报告失败");
    }
  }

  /** GET /api/dashboard/summary */
  async getDashboardSummary(limit = 6): Promise<APIResponse<DashboardSummary>> {
    return this.request<DashboardSummary>(`/api/dashboard/summary?limit=${limit}`);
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

  /** POST /api/live/checkin */
  async submitCheckin(data: LiveCheckinRequest): Promise<APIResponse<LiveCheckinResult>> {
    return this.request<LiveCheckinResult>("/api/live/checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  }

  /** POST /api/live/status/{itineraryId} */
  async getLiveStatus(itineraryId: string): Promise<APIResponse<LiveStatus>> {
    return this.request<LiveStatus>(`/api/live/status/${itineraryId}`);
  }

  /** POST /api/upload-input — 纯文本输入 */
  async uploadInputText(inputText: string): Promise<APIResponse<UploadInputResult>> {
    return this.request<UploadInputResult>("/api/upload-input", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ input_text: inputText }),
    });
  }

  /** POST /api/upload-input — Word 文件上传 */
  async uploadInputFile(file: File): Promise<APIResponse<UploadInputResult>> {
    const form = new FormData();
    form.append("file", file);
    return this.request<UploadInputResult>("/api/upload-input", {
      method: "POST",
      body: form,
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

export async function getDashboardSummary(limit = 6): Promise<APIResponse<DashboardSummary>> {
  return apiClient.getDashboardSummary(limit);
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

export async function submitCheckin(
  data: LiveCheckinRequest
): Promise<APIResponse<LiveCheckinResult>> {
  return apiClient.submitCheckin(data);
}

export async function getLiveStatus(itineraryId: string): Promise<APIResponse<LiveStatus>> {
  return apiClient.getLiveStatus(itineraryId);
}

export async function uploadInputText(inputText: string): Promise<APIResponse<UploadInputResult>> {
  return apiClient.uploadInputText(inputText);
}

export async function uploadInputFile(file: File): Promise<APIResponse<UploadInputResult>> {
  return apiClient.uploadInputFile(file);
}
