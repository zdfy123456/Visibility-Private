"use client";

import { useParams } from "next/navigation";
import { AssessmentView } from "@/components/AssessmentView";
import { EmptyState } from "@/components/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useAssessment } from "@/hooks/useAssessment";
import { AlertCircle, ShieldQuestion } from "lucide-react";

export default function AssessPage() {
  const { id } = useParams<{ id: string }>();
  const { assessment, isLoading, error, refetch, triggerAssessment } = useAssessment({
    itineraryId: id,
    autoFetch: true,
  });

  if (isLoading) return <LoadingSkeleton />;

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

  if (!assessment) {
    return (
      <div className="mx-auto max-w-3xl">
        <EmptyState
          icon={<ShieldQuestion className="h-8 w-8 text-muted-foreground" />}
          title="尚未进行评估"
          description="该行程尚未进行风险评估，点击下方按钮开始评估。AI 将对行程文件进行解析，并通过规则引擎进行 5 维风险评分。"
          action={{ label: "开始评估", onClick: triggerAssessment }}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <AssessmentView assessment={assessment} />
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton className="h-16 w-32 rounded-full" />
      </div>
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-32" />
        </CardHeader>
        <CardContent className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4">
              <Skeleton className="h-4 w-12" />
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-4 w-8" />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
