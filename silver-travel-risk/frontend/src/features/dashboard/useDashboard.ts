"use client";

import { useCallback, useEffect, useState } from "react";
import type { DashboardSummary } from "@/lib/types";
import { dashboardService } from "@/services/dashboard.service";

interface UseDashboardReturn {
  summary: DashboardSummary | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useDashboard(limit = 6): UseDashboardReturn {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSummary = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const result = await dashboardService.getSummary(limit);
    if (!result.ok) {
      setSummary(null);
      setError(result.error);
      setIsLoading(false);
      return;
    }
    setSummary(result.data);
    setIsLoading(false);
  }, [limit]);

  useEffect(() => {
    void fetchSummary();
  }, [fetchSummary]);

  return { summary, isLoading, error, refetch: fetchSummary };
}
