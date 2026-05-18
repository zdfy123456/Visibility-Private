"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { agentService } from "@/services/agent.service";
import type { AgentTrace } from "@/lib/types";

interface UseAgentTraceOptions {
  itineraryId: string;
  pollIntervalMs?: number;
}

interface UseAgentTraceReturn {
  trace: AgentTrace | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useAgentTrace({
  itineraryId,
  pollIntervalMs = 5000,
}: UseAgentTraceOptions): UseAgentTraceReturn {
  const [trace, setTrace] = useState<AgentTrace | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchTrace = useCallback(async () => {
    setError(null);
    const res = await agentService.getAgentTrace(itineraryId);
    if (!res.ok) {
      setError(res.error);
      setIsLoading(false);
      return;
    }
    setTrace(res.data);
    setIsLoading(false);
  }, [itineraryId]);

  useEffect(() => {
    fetchTrace();
  }, [fetchTrace]);

  useEffect(() => {
    if (!trace || trace.overall_status === "completed" || trace.overall_status === "failed") {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
        pollingRef.current = null;
      }
      return;
    }
    pollingRef.current = setInterval(fetchTrace, pollIntervalMs);
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [trace, fetchTrace, pollIntervalMs]);

  return { trace, isLoading, error, refetch: fetchTrace };
}
