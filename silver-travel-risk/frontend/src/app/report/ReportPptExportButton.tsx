"use client";

import { FileDown, Loader2 } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

interface Props {
  templateVersion: string;
}

export default function ReportPptExportButton({ templateVersion }: Props) {
  const defaultFilename = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return `silvershield-executive-advisory-${templateVersion}-${today}.pptx`;
  }, [templateVersion]);
  const [filename, setFilename] = useState(defaultFilename);
  const [isExporting, setIsExporting] = useState(false);
  const [artifactUrl, setArtifactUrl] = useState<string | null>(null);

  async function handleExport() {
    setIsExporting(true);
    setArtifactUrl(null);
    const toastId = toast.loading("正在生成 30 页 Executive Advisory PPTX");

    try {
      const response = await fetch(`/api/report/pptx?filename=${encodeURIComponent(filename)}`, {
        method: "GET",
      });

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
    } catch (error) {
      toast.error("PPTX 导出失败", {
        id: toastId,
        description: error instanceof Error ? error.message : "请稍后重试。",
      });
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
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
