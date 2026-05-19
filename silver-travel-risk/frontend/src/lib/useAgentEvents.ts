"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AgentPipelineStep, AgentTrace, EventEnvelope } from "./types";

const WS_BASE = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8000";

/** 流水线步骤定义 */
const PIPELINE_STEPS: Array<{ step: string; label: string }> = [
  { step: "safety_guard", label: "安全门禁" },
  { step: "extractor", label: "LLM 结构化提取" },
  { step: "assessor", label: "规则引擎评估" },
  { step: "reporter", label: "报告生成" },
];

function buildInitialTrace(itineraryId: string): AgentTrace {
  return {
    itinerary_id: itineraryId,
    overall_status: "idle",
    steps: PIPELINE_STEPS.map((s) => ({
      step: s.step,
      label: s.label,
      status: "pending" as const,
      started_at: null,
      completed_at: null,
      error: null,
      progress: 0,
    })),
    result: null,
  };
}

interface UseAgentEventsOptions {
  traceId: string;
  itineraryId: string;
  enabled?: boolean;
}

interface UseAgentEventsReturn {
  trace: AgentTrace;
  connected: boolean;
  events: EventEnvelope[];
  error: string | null;
}

export function useAgentEvents({
  traceId,
  itineraryId,
  enabled = true,
}: UseAgentEventsOptions): UseAgentEventsReturn {
  const [trace, setTrace] = useState<AgentTrace>(() => buildInitialTrace(itineraryId));
  const [connected, setConnected] = useState(false);
  const [events, setEvents] = useState<EventEnvelope[]>([]);
  const [error, setError] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout>>();

  const updateStep = useCallback(
    (stepKey: string, status: AgentPipelineStep["status"], errMsg?: string) => {
      setTrace((prev) => ({
        ...prev,
        overall_status: "running",
        steps: prev.steps.map((s) => {
          // 找到匹配的步骤
          const matches = s.step === stepKey || s.label.includes(stepKey);
          if (!matches) return s;
          return {
            ...s,
            status,
            error: errMsg || s.error,
            ...(status === "running" && !s.started_at ? { started_at: new Date().toISOString() } : {}),
            ...(status === "completed" || status === "failed"
              ? { completed_at: new Date().toISOString() }
              : {}),
          };
        }),
      }));
    },
    [],
  );

  const connect = useCallback(() => {
    if (!enabled || !traceId) return;

    try {
      const ws = new WebSocket(`${WS_BASE}/ws/events?trace_id=${traceId}`);
      wsRef.current = ws;

      ws.onopen = () => {
        setConnected(true);
        setError(null);
      };

      ws.onmessage = (e) => {
        try {
          const envelope: EventEnvelope = JSON.parse(e.data);
          if (envelope.event_type === "ping") return;

          setEvents((prev) => [...prev.slice(-99), envelope]);

          const payload = envelope.payload as Record<string, unknown>;

          switch (envelope.event_type) {
            case "agent.trace": {
              const p = payload as unknown as {
                current_step: string;
                status: string;
                progress_pct: number;
                events?: Array<{ agent?: string; step?: string; status: string }>;
                errors?: Array<{ step: string; error: string }>;
              };
              if (p.status === "done") {
                setTrace((prev) => ({ ...prev, overall_status: "completed" }));
              } else if (p.status === "error" || p.status === "fallback") {
                setTrace((prev) => ({ ...prev, overall_status: "failed" }));
              }

              // 从 agent.trace 的 events/errors 更新步骤
              if (p.events) {
                for (const evt of p.events) {
                  const stepName = evt.agent || evt.step || "";
                  const st = evt.status === "done" ? "completed" : "running";
                  if (stepName) updateStep(stepName, st as AgentPipelineStep["status"]);
                }
              }
              if (p.errors) {
                for (const err of p.errors) {
                  if (err.step) updateStep(err.step, "failed", err.error);
                }
              }
              break;
            }

            case "agent.step": {
              const stepName = (payload.step as string) || "";
              const status = (payload.status as string) || "";
              const mappedStatus: AgentPipelineStep["status"] =
                status === "done"
                  ? "completed"
                  : status === "started"
                    ? "running"
                    : status === "fallback"
                      ? "failed"
                      : "running";

              // 忽略 pipeline 级别的 started/done
              if (stepName === "pipeline") break;

              updateStep(stepName, mappedStatus);
              break;
            }

            case "agent.error": {
              const stepName = (payload.step as string) || "";
              const errMsg = (payload.error as string) || "";
              if (stepName && stepName !== "pipeline") {
                updateStep(stepName, "failed", errMsg);
              }
              break;
            }

            case "assessment.completed": {
              const ap = payload as unknown as {
                risk_level: string;
                overall_score: number;
                dimension_scores: Record<string, number>;
                triggered_kill_rules: Array<Record<string, unknown>>;
              };
              setTrace((prev) => ({
                ...prev,
                overall_status: "completed",
                result: {
                  itinerary_id: itineraryId,
                  risk_level: ap.risk_level as AgentTrace["result"] extends infer R
                    ? R extends { risk_level: infer L } ? L : never
                    : never,
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  overall_score: ap.overall_score,
                  dimension_scores: ap.dimension_scores as AgentTrace["result"] extends infer R
                    ? R extends { dimension_scores: infer D } ? D : never
                    : never,
                  triggered_kill_rules: ap.triggered_kill_rules as AgentTrace["result"] extends infer R
                    ? R extends { triggered_kill_rules: infer K } ? K : never
                    : never,
                  stacking_risks: [],
                  fix_suggestions: [],
                  summary_text: null,
                } as AgentTrace["result"],
              }));
              break;
            }

            case "kill_rule.triggered":
              // kill rule 触发会在前端以 toast 或其他方式通知
              break;

            case "report.ready":
              // 报告就绪, 可以触发跳转
              break;
          }
        } catch {
          // 忽略解析错误
        }
      };

      ws.onclose = () => {
        setConnected(false);
        // 自动重连 (5s 延迟)
        reconnectTimer.current = setTimeout(() => connect(), 5000);
      };

      ws.onerror = () => {
        setError("WebSocket 连接失败, 将自动重连");
      };
    } catch {
      setError("无法建立 WebSocket 连接");
    }
  }, [enabled, traceId, itineraryId, updateStep]);

  useEffect(() => {
    connect();
    return () => {
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
      wsRef.current?.close();
    };
  }, [connect]);

  return { trace, connected, events, error };
}
