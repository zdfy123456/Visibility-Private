"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import RiskBadge from "@/components/RiskBadge";
import DimensionChart from "@/components/DimensionChart";
import KillRuleAlert from "@/components/KillRuleAlert";
import StackingRiskCard from "@/components/StackingRiskCard";
import { Skeleton } from "@/components/ui/skeleton";
import type { AssessmentResult } from "@/lib/types";

interface AssessmentViewProps {
  assessment: AssessmentResult;
  loading?: boolean;
}

export function AssessmentView({ assessment, loading }: AssessmentViewProps) {
  if (loading) return <AssessmentSkeleton />;

  const {
    risk_level,
    overall_score,
    dimension_scores,
    triggered_kill_rules,
    stacking_risks,
    fix_suggestions,
    summary_text,
  } = assessment;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold mb-1">风险评估结果</h2>
          <p className="text-sm text-muted-foreground">行程ID: {assessment.itinerary_id}</p>
        </div>
        <RiskBadge level={risk_level} score={overall_score} />
      </div>

      <Separator />

      {/* Dimension Scores */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">5 维风险评分</CardTitle>
        </CardHeader>
        <CardContent>
          <DimensionChart scores={dimension_scores} />
        </CardContent>
      </Card>

      {/* Kill Rules */}
      {triggered_kill_rules && triggered_kill_rules.length > 0 && (
        <KillRuleAlert rules={triggered_kill_rules} />
      )}

      {/* Stacking Risks */}
      {stacking_risks && stacking_risks.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold">风险叠加</h3>
          {stacking_risks.map((risk, i) => (
            <StackingRiskCard key={i} risk={risk} />
          ))}
        </div>
      )}

      {/* Fix Suggestions */}
      {fix_suggestions && fix_suggestions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">改进建议</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {fix_suggestions.map((s, i) => (
              <div key={i} className="flex items-start gap-3">
                <Badge variant="outline" className="mt-0.5 shrink-0">
                  {s.target}
                </Badge>
                <p className="text-sm text-muted-foreground">{s.suggestion}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Summary */}
      {summary_text && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">综合评估</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">
              {summary_text}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function AssessmentSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton className="h-16 w-32 rounded-full" />
      </div>
      <Separator />
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-32 mb-2" />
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
      <Skeleton className="h-24 w-full rounded-lg" />
      <Skeleton className="h-32 w-full rounded-lg" />
    </div>
  );
}
