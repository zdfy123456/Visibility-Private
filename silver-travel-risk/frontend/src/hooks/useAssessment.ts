"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { toast } from "sonner";
import { assessmentService } from "@/services/assessment.service";
import type { AssessmentResult } from "@/lib/types";

interface UseAssessmentOptions {
  itineraryId: string;
  autoFetch?: boolean;
  pollIntervalMs?: number;
}

interface UseAssessmentReturn {
  assessment: AssessmentResult | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  triggerAssessment: () => Promise<void>;
}

export function useAssessment({
  itineraryId,
  autoFetch = true,
  pollIntervalMs = 3000,
}: UseAssessmentOptions): UseAssessmentReturn {
  const [assessment, setAssessment] = useState<AssessmentResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const pollingRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchAssessment = useCallback(async () => {
    const res = await assessmentService.getAssessment(itineraryId);
    if (!res.ok) {
      setError(res.error);
      setIsLoading(false);
      return;
    }
    if (res.data) {
      setAssessment(res.data);
      setIsLoading(false);
    } else {
      // No assessment yet — start polling if processing
      setIsLoading(false);
    }
  }, [itineraryId]);

  const triggerAssessment = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const promise = assessmentService.runAssessment(itineraryId);
    toast.promise(
      promise.then((res) => {
        if (!res.ok) throw new Error(res.error);
        return res.data;
      }),
      {
        loading: "正在评估风险...",
        success: "评估完成！",
        error: (err: Error) => `评估失败: ${err.message}`,
      }
    );

    const res = await promise;
    if (!res.ok) {
      setError(res.error);
      setIsLoading(false);
      return;
    }

    // Start polling for results
    setAssessment(res.data);
    setIsLoading(false);
  }, [itineraryId]);

  useEffect(() => {
    if (!autoFetch) {
      setIsLoading(false);
      return;
    }
    fetchAssessment();
  }, [autoFetch, fetchAssessment]);

  useEffect(() => {
    if (assessment || !autoFetch) return;
    // Poll while no assessment available
    const poll = async () => {
      const res = await assessmentService.getAssessment(itineraryId);
      if (res.ok && res.data) {
        setAssessment(res.data);
        setIsLoading(false);
      }
    };
    pollingRef.current = setInterval(poll, pollIntervalMs);
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [itineraryId, assessment, autoFetch, pollIntervalMs]);

  return { assessment, isLoading, error, refetch: fetchAssessment, triggerAssessment };
}
