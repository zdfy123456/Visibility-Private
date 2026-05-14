"use client";

import { Progress } from "@/components/ui/progress";
import type { DimensionScores } from "@/lib/types";

const DIM_LABELS: Record<string, string> = {
  physical: "体力",
  medical: "医疗",
  dignity: "尊严",
  liability: "责任",
  experience: "体验",
};

const DIM_COLORS: Record<string, string> = {
  physical: "bg-green-500",
  medical: "bg-red-500",
  dignity: "bg-purple-500",
  liability: "bg-orange-500",
  experience: "bg-blue-500",
};

interface Props {
  scores: DimensionScores | null;
}

export default function DimensionChart({ scores }: Props) {
  if (!scores) return null;

  const entries = Object.entries(scores) as [string, number][];

  return (
    <div className="space-y-3">
      {entries.map(([key, value]) => (
        <div key={key} className="flex items-center gap-3">
          <span className="w-12 text-sm font-medium text-muted-foreground">
            {DIM_LABELS[key] || key}
          </span>
          <Progress
            value={Math.min(value, 100)}
            className={`flex-1 h-3 [&>div]:${DIM_COLORS[key] || "bg-green-500"}`}
          />
          <span className="w-10 text-right text-sm font-bold tabular-nums">
            {Math.round(value)}
          </span>
        </div>
      ))}
    </div>
  );
}
