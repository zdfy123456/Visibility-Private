"use client";

import { useState, useEffect, useCallback } from "react";
import { reportService } from "@/services/report.service";
import type { ReportData } from "@/lib/types";

interface UseReportReturn {
  report: ReportData | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  getHtml: () => Promise<string | null>;
  getPdf: () => Promise<Blob | null>;
}

export function useReport(itineraryId: string): UseReportReturn {
  const [report, setReport] = useState<ReportData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReport = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const res = await reportService.getReport(itineraryId);
    if (!res.ok) {
      setError(res.error);
      setIsLoading(false);
      return;
    }
    setReport(res.data);
    setIsLoading(false);
  }, [itineraryId]);

  const getHtml = useCallback(async (): Promise<string | null> => {
    const res = await reportService.getReportHtml(itineraryId);
    if (!res.ok) {
      setError(res.error);
      return null;
    }
    return res.data;
  }, [itineraryId]);

  const getPdf = useCallback(async (): Promise<Blob | null> => {
    const res = await reportService.getReportPdf(itineraryId);
    if (!res.ok) {
      setError(res.error);
      return null;
    }
    return res.data;
  }, [itineraryId]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  return { report, isLoading, error, refetch: fetchReport, getHtml, getPdf };
}
