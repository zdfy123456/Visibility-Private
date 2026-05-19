"use client";

import { AgentTraceView } from "@/components/AgentTraceView";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useAgentEvents } from "@/lib/useAgentEvents";
import type { EventEnvelope } from "@/lib/types";
import { Wifi, WifiOff } from "lucide-react";

interface RealtimeAgentTraceViewProps {
  traceId: string;
  itineraryId: string;
}

/** 事件流展示面板 */
function EventStream({ events }: { events: EventEnvelope[] }) {
  if (events.length === 0) return null;

  const recent = events.slice(-20).reverse();

  const eventLabel: Record<string, string> = {
    "agent.step": "Agent 步骤",
    "agent.error": "Agent 错误",
    "agent.trace": "追踪更新",
    "assessment.completed": "评估完成",
    "report.ready": "报告就绪",
    "kill_rule.triggered": "否决触发",
  };

  const eventColor: Record<string, string> = {
    "agent.step": "bg-blue-50 text-blue-700 border-blue-200",
    "agent.error": "bg-red-50 text-red-700 border-red-200",
    "agent.trace": "bg-slate-50 text-slate-700 border-slate-200",
    "assessment.completed": "bg-green-50 text-green-700 border-green-200",
    "report.ready": "bg-emerald-50 text-emerald-700 border-emerald-200",
    "kill_rule.triggered": "bg-orange-50 text-orange-700 border-orange-200",
  };

  return (
    <Card>
      <CardContent className="p-4">
        <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
          实时事件流
          <Badge variant="secondary" className="text-xs">
            {events.length}
          </Badge>
        </h3>
        <div className="space-y-1 max-h-48 overflow-y-auto">
          {recent.map((evt) => (
            <div
              key={evt.event_id}
              className={`text-xs rounded border px-2 py-1 flex items-center justify-between ${
                eventColor[evt.event_type] || "bg-gray-50 text-gray-700 border-gray-200"
              }`}
            >
              <span>{eventLabel[evt.event_type] || evt.event_type}</span>
              <span className="text-muted-foreground font-mono">
                {new Date(evt.timestamp).toLocaleTimeString()}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function RealtimeAgentTraceView({
  traceId,
  itineraryId,
}: RealtimeAgentTraceViewProps) {
  const { trace, connected, events, error } = useAgentEvents({
    traceId,
    itineraryId,
    enabled: true,
  });

  return (
    <div className="space-y-4">
      {/* Connection Status */}
      <div className="flex items-center gap-2 text-sm">
        {connected ? (
          <>
            <Wifi className="h-4 w-4 text-green-500" />
            <span className="text-green-600">实时连接</span>
          </>
        ) : (
          <>
            <WifiOff className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">
              {error || "未连接"}
            </span>
          </>
        )}
        <Badge variant="outline" className="text-xs font-mono ml-auto">
          {traceId}
        </Badge>
      </div>

      {/* Trace View */}
      <AgentTraceView trace={trace} loading={false} />

      {/* Event Stream */}
      <EventStream events={events} />
    </div>
  );
}
