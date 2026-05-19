"use client";

import type { SupervisorDecision } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import {
  ArrowRight,
  RotateCw,
  SkipForward,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Search,
} from "lucide-react";

const ACTION_ICONS: Record<string, React.ReactNode> = {
  PROCEED: <ArrowRight className="h-4 w-4 text-blue-500" />,
  RETRY: <RotateCw className="h-4 w-4 text-orange-500" />,
  RAG_ENHANCE: <Search className="h-4 w-4 text-purple-500" />,
  SKIP_TO_REPORT: <SkipForward className="h-4 w-4 text-yellow-500" />,
  FALLBACK: <AlertTriangle className="h-4 w-4 text-orange-500" />,
  ABORT: <XCircle className="h-4 w-4 text-red-500" />,
  DONE: <CheckCircle2 className="h-4 w-4 text-green-500" />,
};

const ACTION_COLORS: Record<string, string> = {
  PROCEED: "border-blue-200 bg-blue-50",
  RETRY: "border-orange-200 bg-orange-50",
  RAG_ENHANCE: "border-purple-200 bg-purple-50",
  SKIP_TO_REPORT: "border-yellow-200 bg-yellow-50",
  FALLBACK: "border-orange-200 bg-orange-50",
  ABORT: "border-red-200 bg-red-50",
  DONE: "border-green-200 bg-green-50",
};

const ACTION_LABELS: Record<string, string> = {
  PROCEED: "继续",
  RETRY: "重试",
  RAG_ENHANCE: "RAG 增强",
  SKIP_TO_REPORT: "跳至报告",
  FALLBACK: "降级",
  ABORT: "中止",
  DONE: "完成",
};

interface Props {
  decisions: SupervisorDecision[];
  className?: string;
}

export default function SupervisorDecisionPanel({
  decisions,
  className = "",
}: Props) {
  if (!decisions || decisions.length === 0) return null;

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <span>🧠</span> Supervisor 决策历史 (ReAct 审计)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative">
          {/* 时间线 */}
          <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-muted" />

          <div className="space-y-3">
            {decisions.map((d, i) => (
              <div key={i} className="relative pl-10">
                {/* 时间线节点 */}
                <div className="absolute left-2.5 top-1.5 -translate-x-1/2">
                  {ACTION_ICONS[d.action] || (
                    <div className="h-3 w-3 rounded-full bg-muted-foreground/30" />
                  )}
                </div>

                {/* 决策卡片 */}
                <div
                  className={`border rounded-lg p-3 text-sm ${
                    ACTION_COLORS[d.action] || "border-muted bg-background"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Badge
                      variant="outline"
                      className="text-xs font-mono font-bold"
                    >
                      {d.from}
                    </Badge>
                    <span className="text-muted-foreground">→</span>
                    <span className="font-semibold">
                      {ACTION_LABELS[d.action] || d.action}
                    </span>
                    {d.to && (
                      <>
                        <span className="text-muted-foreground">→</span>
                        <Badge variant="outline" className="text-xs font-mono">
                          {d.to}
                        </Badge>
                      </>
                    )}
                  </div>
                  <p className="text-muted-foreground text-xs">{d.reason}</p>
                  {d.metadata && Object.keys(d.metadata).length > 0 && (
                    <div className="mt-1 text-xs text-muted-foreground/70">
                      {Object.entries(d.metadata).map(([k, v]) => (
                        <span key={k} className="mr-3">
                          {k}: {String(v)}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
