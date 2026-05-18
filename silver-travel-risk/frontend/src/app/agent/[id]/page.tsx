"use client";

import { useParams } from "next/navigation";
import { AgentTraceView } from "@/components/AgentTraceView";
import { EmptyState } from "@/components/EmptyState";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useAgentTrace } from "@/hooks/useAgentTrace";
import { AlertCircle, Bot } from "lucide-react";

export default function AgentPage() {
  const { id } = useParams<{ id: string }>();
  const { trace, isLoading, error, refetch } = useAgentTrace({
    itineraryId: id,
  });

  if (error) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>加载失败</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <Button variant="outline" onClick={refetch}>
          重试
        </Button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl">
        <AgentTraceView
          trace={{ itinerary_id: id, overall_status: "running", steps: [], result: null }}
          loading
        />
      </div>
    );
  }

  if (!trace) {
    return (
      <div className="mx-auto max-w-3xl">
        <EmptyState
          icon={<Bot className="h-8 w-8 text-muted-foreground" />}
          title="暂无 Agent 执行记录"
          description="该行程尚未由 AI Agent 处理。请先在评估页面发起评估，系统将自动记录 Agent 执行过程。"
          action={{ label: "前往评估", onClick: () => (window.location.href = `/assess/${id}`) }}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <AgentTraceView trace={trace} />
    </div>
  );
}
