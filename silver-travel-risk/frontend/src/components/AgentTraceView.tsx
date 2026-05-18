"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import RiskBadge from "@/components/RiskBadge";
import { CheckCircle2, Circle, Loader2, XCircle, AlertTriangle } from "lucide-react";
import type { AgentTrace, AgentPipelineStep } from "@/lib/types";

interface AgentTraceViewProps {
  trace: AgentTrace;
  loading?: boolean;
}

export function AgentTraceView({ trace, loading }: AgentTraceViewProps) {
  if (loading) return <AgentTraceSkeleton />;

  const { steps, overall_status, result } = trace;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold mb-1">AI Agent 追踪</h2>
          <p className="text-sm text-muted-foreground">行程ID: {trace.itinerary_id}</p>
        </div>
        <Badge
          variant={
            overall_status === "completed"
              ? "default"
              : overall_status === "running"
                ? "secondary"
                : overall_status === "failed"
                  ? "destructive"
                  : "outline"
          }
        >
          {overall_status === "completed"
            ? "已完成"
            : overall_status === "running"
              ? "运行中"
              : overall_status === "failed"
                ? "失败"
                : "待启动"}
        </Badge>
      </div>

      <Separator />

      {/* Pipeline Steps */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">执行流水线</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {steps.map((step, index) => (
              <StepRow key={step.step} step={step} isLast={index === steps.length - 1} />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Result Summary (if completed) */}
      {result && (
        <Card className="border-green-200 bg-green-50/50">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              评估结果
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4 mb-4">
              <RiskBadge level={result.risk_level} score={result.overall_score} />
            </div>
            {result.summary_text && (
              <p className="text-sm text-muted-foreground">{result.summary_text}</p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function StepRow({ step, isLast }: { step: AgentPipelineStep; isLast: boolean }) {
  const statusIcon = {
    pending: <Circle className="h-5 w-5 text-muted-foreground" />,
    running: <Loader2 className="h-5 w-5 text-blue-500 animate-spin" />,
    completed: <CheckCircle2 className="h-5 w-5 text-green-500" />,
    failed: <XCircle className="h-5 w-5 text-red-500" />,
  }[step.status];

  return (
    <div className="flex gap-4">
      <div className="flex flex-col items-center">
        {statusIcon}
        {!isLast && <div className="w-px flex-1 bg-border mt-1 mb-1" />}
      </div>
      <div className="flex-1 pb-4">
        <div className="flex items-center justify-between mb-1">
          <span className="font-medium text-sm">{step.label}</span>
          <Badge
            variant={
              step.status === "completed"
                ? "default"
                : step.status === "running"
                  ? "secondary"
                  : step.status === "failed"
                    ? "destructive"
                    : "outline"
            }
            className="text-xs"
          >
            {step.status === "completed"
              ? "完成"
              : step.status === "running"
                ? "执行中"
                : step.status === "failed"
                  ? "失败"
                  : "等待"}
          </Badge>
        </div>
        {step.status === "running" && <Progress value={step.progress || 50} className="h-1" />}
        {step.status === "completed" && (
          <Progress value={100} className="h-1 [&>div]:bg-green-500" />
        )}
        {step.error && (
          <div className="flex items-center gap-1 mt-1 text-xs text-destructive">
            <AlertTriangle className="h-3 w-3" />
            {step.error}
          </div>
        )}
      </div>
    </div>
  );
}

function AgentTraceSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton className="h-6 w-16 rounded-full" />
      </div>
      <Separator />
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-32" />
        </CardHeader>
        <CardContent className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex gap-4">
              <Skeleton className="h-5 w-5 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-1 w-full" />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
