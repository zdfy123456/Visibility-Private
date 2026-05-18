"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { uploadService, type UploadOptions } from "@/services/upload.service";
import type { UploadStatus, UploadAndAssessResult } from "@/lib/types";

interface UseUploadReturn {
  status: UploadStatus;
  error: string | null;
  result: UploadAndAssessResult | null;
  itineraryId: string | null;
  upload: (options: UploadOptions) => Promise<void>;
  reset: () => void;
  isIdle: boolean;
  isProcessing: boolean;
  isDone: boolean;
  isError: boolean;
  progress: number;
}

export function useUpload(): UseUploadReturn {
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<UploadAndAssessResult | null>(null);
  const [itineraryId, setItineraryId] = useState<string | null>(null);
  const router = useRouter();

  const upload = useCallback(
    async (options: UploadOptions) => {
      setStatus("uploading");
      setError(null);

      const promise = uploadService.uploadAndAssess(options);
      toast.promise(
        promise.then((res) => {
          if (!res.ok) throw new Error(res.error);
          return res.data;
        }),
        {
          loading: "正在上传并评估行程...",
          success: "评估完成！",
          error: (err: Error) => `处理失败: ${err.message}`,
        }
      );

      const uploadResult = await uploadService.upload(options);
      if (!uploadResult.ok) {
        setStatus("error");
        setError(uploadResult.error);
        return;
      }

      setItineraryId(uploadResult.data.itinerary_id);
      setStatus("assessing");

      const assessResult = await uploadService.uploadAndAssess(options);
      if (!assessResult.ok) {
        setStatus("error");
        setError(assessResult.error);
        return;
      }

      setResult(assessResult.data);
      setStatus("done");

      // Navigate to report page
      router.push(`/report/${assessResult.data.itinerary_id}`);
    },
    [router]
  );

  const reset = useCallback(() => {
    setStatus("idle");
    setError(null);
    setResult(null);
    setItineraryId(null);
  }, []);

  return {
    status,
    error,
    result,
    itineraryId,
    upload,
    reset,
    isIdle: status === "idle",
    isProcessing: status === "uploading" || status === "assessing",
    isDone: status === "done",
    isError: status === "error",
    progress:
      status === "idle"
        ? 0
        : status === "uploading"
          ? 25
          : status === "assessing"
            ? 75
            : status === "done"
              ? 100
              : 0,
  };
}
