"use client";

import { AlertCircle, Clock3, Download, FileDown, Loader2, RefreshCcw } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

interface Props {
  templateVersion: string;
}

interface ArtifactRecord {
  id: string;
  artifactType: string;
  filename: string;
  downloadUrl: string;
  contentType: string;
  sizeBytes: number;
  checksum: string;
  createdAt: string;
  storageProvider: string;
  generatedBy?: {
    userId?: string;
    email?: string;
    name?: string;
    source: string;
  };
}

const TOKEN_KEY = "silver_travel_auth_token";
const USER_KEY = "silver_travel_auth_user";
const REPORT_ID = "phase-4-preview";

export default function ReportPptExportButton({ templateVersion }: Props) {
  const defaultFilename = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return `silvershield-executive-advisory-${templateVersion}-${today}.pptx`;
  }, [templateVersion]);
  const [filename, setFilename] = useState(defaultFilename);
  const [isExporting, setIsExporting] = useState(false);
  const [isLoadingArtifacts, setIsLoadingArtifacts] = useState(true);
  const [artifactError, setArtifactError] = useState<string | null>(null);
  const [artifactUrl, setArtifactUrl] = useState<string | null>(null);
  const [artifacts, setArtifacts] = useState<ArtifactRecord[]>([]);

  const refreshArtifacts = useCallback(async () => {
    setIsLoadingArtifacts(true);
    setArtifactError(null);

    try {
      const response = await fetch(`/api/report/artifacts?reportId=${REPORT_ID}&limit=5`, {
        headers: getAuthHeaders(),
      });
      const payload = await response.json();
      if (!response.ok || !payload?.success) {
        throw new Error(payload?.error || `Artifact list failed with status ${response.status}`);
      }
      setArtifacts(payload.data.artifacts || []);
    } catch (error) {
      setArtifactError(error instanceof Error ? error.message : "最近导出记录加载失败");
    } finally {
      setIsLoadingArtifacts(false);
    }
  }, []);

  useEffect(() => {
    void refreshArtifacts();
  }, [refreshArtifacts]);

  async function handleExport() {
    setIsExporting(true);
    setArtifactUrl(null);
    const toastId = toast.loading("正在生成 30 页 Executive Advisory PPTX");

    try {
      const response = await fetch(
        `/api/report/pptx?filename=${encodeURIComponent(filename)}&reportId=${REPORT_ID}`,
        {
          method: "GET",
          headers: getAuthHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error(`PPTX export failed with status ${response.status}`);
      }

      const blob = await response.blob();
      const disposition = response.headers.get("Content-Disposition") || "";
      const downloadName = parseFilename(disposition) || filename;
      const persistedUrl = response.headers.get("X-Artifact-Url");
      triggerDownload(blob, downloadName);

      if (persistedUrl) setArtifactUrl(persistedUrl);
      toast.success("PPTX 已生成并下载", {
        id: toastId,
        description: persistedUrl ? "Artifact 已保存，可用于后续回溯下载。" : undefined,
      });
      await refreshArtifacts();
    } catch (error) {
      toast.error("PPTX 导出失败", {
        id: toastId,
        description: error instanceof Error ? error.message : "请稍后重试。",
      });
    } finally {
      setIsExporting(false);
    }
  }

  async function handleDownload(artifact: ArtifactRecord) {
    if (!artifact.downloadUrl.startsWith("/")) {
      window.open(artifact.downloadUrl, "_blank", "noopener,noreferrer");
      return;
    }

    try {
      const response = await fetch(artifact.downloadUrl, {
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error(`Download failed with status ${response.status}`);
      triggerDownload(await response.blob(), artifact.filename);
    } catch (error) {
      toast.error("Artifact 下载失败", {
        description: error instanceof Error ? error.message : "请稍后重试。",
      });
    }
  }

  return (
    <section className="grid gap-4 lg:grid-cols-[1fr_1.25fr]">
      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:items-stretch">
          <div className="min-w-0 flex-1">
            <label
              htmlFor="ppt-filename"
              className="text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              PPT 文件名
            </label>
            <input
              id="ppt-filename"
              value={filename}
              onChange={(event) => setFilename(event.target.value)}
              className="mt-2 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-400 focus:bg-white focus:ring-2 focus:ring-slate-200"
              placeholder={defaultFilename}
              disabled={isExporting}
            />
          </div>
          <Button
            type="button"
            onClick={handleExport}
            disabled={isExporting || filename.trim().length === 0}
            className="gap-2 bg-slate-950 text-white hover:bg-slate-800 active:translate-y-px"
          >
            {isExporting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FileDown className="h-4 w-4" />
            )}
            {isExporting ? "生成中" : "导出 PPT"}
          </Button>
        </div>
        {artifactUrl && (
          <p className="mt-3 break-all text-xs leading-5 text-slate-500">
            Artifact URL：<span className="font-medium text-slate-700">{artifactUrl}</span>
          </p>
        )}
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-950">最近导出记录</h2>
            <p className="mt-1 text-sm text-slate-600">
              显示当前 reportId 下最近 5 个可回溯 PPTX artifact。
            </p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={refreshArtifacts}>
            <RefreshCcw className="mr-2 h-4 w-4" />
            刷新
          </Button>
        </div>

        <div className="mt-4 space-y-2">
          {isLoadingArtifacts && (
            <div className="flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-600">
              <Loader2 className="h-4 w-4 animate-spin" />
              正在读取 artifact index
            </div>
          )}
          {!isLoadingArtifacts && artifactError && (
            <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-3 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4" />
              {artifactError}
            </div>
          )}
          {!isLoadingArtifacts && !artifactError && artifacts.length === 0 && (
            <div className="rounded-md border border-dashed border-slate-300 bg-slate-50 px-3 py-5 text-sm text-slate-500">
              暂无可回溯导出。生成一次 PPTX 后，记录会自动出现在这里。
            </div>
          )}
          {!isLoadingArtifacts &&
            !artifactError &&
            artifacts.map((artifact) => (
              <article
                key={artifact.id}
                className="grid gap-3 rounded-md border border-slate-200 bg-slate-50 p-3 sm:grid-cols-[1fr_auto]"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-slate-900 px-2 py-0.5 text-xs font-semibold uppercase text-white">
                      {artifact.artifactType}
                    </span>
                    <span className="rounded border border-slate-200 bg-white px-2 py-0.5 text-xs text-slate-600">
                      {artifact.storageProvider}
                    </span>
                  </div>
                  <h3 className="mt-2 truncate text-sm font-semibold text-slate-950">
                    {artifact.filename}
                  </h3>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Clock3 className="h-3.5 w-3.5" />
                      {formatDate(artifact.createdAt)}
                    </span>
                    <span>{formatBytes(artifact.sizeBytes)}</span>
                    <span>
                      {artifact.generatedBy?.email || artifact.generatedBy?.userId || "anonymous"}
                    </span>
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="gap-2 self-center"
                  onClick={() => void handleDownload(artifact)}
                >
                  <Download className="h-4 w-4" />
                  下载
                </Button>
              </article>
            ))}
        </div>
      </div>
    </section>
  );
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function parseFilename(disposition: string) {
  const match = /filename="([^"]+)"/.exec(disposition);
  return match?.[1];
}

function getAuthHeaders() {
  const headers = new Headers();
  if (typeof window === "undefined") return headers;
  const token = window.localStorage.getItem(TOKEN_KEY);
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const rawUser = window.localStorage.getItem(USER_KEY);
  if (rawUser) {
    try {
      const user = JSON.parse(rawUser) as {
        id?: string;
        user_id?: string;
        email?: string;
        role?: string;
        tenant_id?: string | null;
        agency_id?: string | null;
      };
      const userId = user.user_id || user.id;
      if (userId) headers.set("x-user-id", userId);
      if (user.email) headers.set("x-user-email", user.email);
      if (user.role) headers.set("x-user-role", user.role);
      if (user.tenant_id) headers.set("x-tenant-id", user.tenant_id);
      if (user.agency_id) headers.set("x-agency-id", user.agency_id);
    } catch {
      return headers;
    }
  }

  return headers;
}

function formatBytes(value: number) {
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  return `${(value / 1024 / 1024).toFixed(1)} MB`;
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}
