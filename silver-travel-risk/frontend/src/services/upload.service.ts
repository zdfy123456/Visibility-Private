import { apiClient } from "@/lib/api";
import type { UploadResult, UploadAndAssessResult } from "@/lib/types";

export interface UploadOptions {
  file: File;
  ageGroup: string;
  healthTags: string[];
}

export type ServiceResult<T> = { ok: true; data: T } | { ok: false; error: string };

const ALLOWED_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-works",
  "text/plain",
];
const ALLOWED_EXTENSIONS = [".pdf", ".docx", ".wps", ".txt"];
const MAX_SIZE = 10 * 1024 * 1024; // 10MB

function validateFile(file: File): string | null {
  const ext = "." + file.name.split(".").pop()?.toLowerCase();
  if (!ALLOWED_TYPES.includes(file.type) && !ALLOWED_EXTENSIONS.includes(ext)) {
    return `不支持的文件类型: ${ext || "无后缀"}。仅支持 .pdf / .docx / .wps / .txt 格式`;
  }
  if (file.size > MAX_SIZE) {
    return `文件过大 (${(file.size / 1024 / 1024).toFixed(1)}MB)。最大 10MB`;
  }
  if (file.size === 0) {
    return "文件为空，请选择有效的文件";
  }
  return null;
}

/** 将文本内容转为 File 对象，方便走统一的上传链路 */
export function textToFile(text: string, filename = "行程文本输入.txt"): File {
  return new File([text], filename, { type: "text/plain;charset=utf-8" });
}

export class UploadService {
  async upload(options: UploadOptions): Promise<ServiceResult<UploadResult>> {
    const validationError = validateFile(options.file);
    if (validationError) return { ok: false, error: validationError };

    const res = await apiClient.uploadFile(options.file, options.ageGroup, options.healthTags);
    if (!res.success || !res.data) return { ok: false, error: res.error || "上传失败" };
    return { ok: true, data: res.data };
  }

  async uploadAndAssess(options: UploadOptions): Promise<ServiceResult<UploadAndAssessResult>> {
    const validationError = validateFile(options.file);
    if (validationError) return { ok: false, error: validationError };

    const res = await apiClient.uploadAndAssess(options.file, options.ageGroup, options.healthTags);
    if (!res.success || !res.data) return { ok: false, error: res.error || "评估失败" };
    return { ok: true, data: res.data };
  }
}

export const uploadService = new UploadService();
