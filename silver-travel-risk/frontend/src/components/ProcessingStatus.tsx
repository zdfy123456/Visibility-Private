"use client";

import { CheckCircle2, Loader2, Circle } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface Props {
  status: "idle" | "uploading" | "assessing" | "done" | "error";
  error: string | null;
  itineraryId: string | null;
}

const STEPS = [
  { key: "uploading", label: "上传文件" },
  { key: "assessing", label: "AI 解析与风险评估" },
  { key: "done", label: "完成" },
];

export default function ProcessingStatus({ status, error, itineraryId }: Props) {
  const currentIdx = STEPS.findIndex((s) => s.key === status);
  const isError = status === "error";
  const progress = isError ? 0 : ((currentIdx + 1) / STEPS.length) * 100;

  return (
    <div className="mx-auto max-w-lg space-y-6 text-center">
      <h2 className="text-xl font-semibold">
        {isError ? "处理出错" : status === "done" ? "评估完成" : "正在处理..."}
      </h2>

      <Progress value={progress} className="h-2" />

      <div className="space-y-2">
        {STEPS.map((step, i) => {
          const isPast = i < currentIdx;
          const isCurrent = i === currentIdx;

          return (
            <div key={step.key} className="flex items-center gap-3">
              {isPast ? (
                <CheckCircle2 className="h-8 w-8 text-green-500" />
              ) : isCurrent && !isError ? (
                <Loader2 className="h-8 w-8 text-primary animate-spin" />
              ) : (
                <Circle className="h-8 w-8 text-muted-foreground/30" />
              )}
              <span className={isPast || isCurrent ? "font-medium" : "text-muted-foreground"}>
                {step.label}
              </span>
            </div>
          );
        })}
      </div>

      {isError && error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {itineraryId && <p className="text-sm text-muted-foreground">行程 ID: {itineraryId}</p>}
    </div>
  );
}
