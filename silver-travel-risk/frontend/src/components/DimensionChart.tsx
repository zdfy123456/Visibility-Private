"use client";

import type { DimensionScores } from "@/lib/types";

const DIM_LABELS: Record<string, string> = {
  physical: "体力",
  medical: "医疗",
  dignity: "尊严",
  liability: "责任",
  experience: "体验",
};

const DIM_COLORS: Record<string, string> = {
  physical: "#22c55e",
  medical: "#ef4444",
  dignity: "#8b5cf6",
  liability: "#f97316",
  experience: "#3b82f6",
};

interface Props {
  scores: DimensionScores | null;
}

export default function DimensionChart({ scores }: Props) {
  if (!scores) return null;

  const entries = Object.entries(scores) as [string, number][];

  return (
    <div className="space-y-4 rounded-xl border bg-white p-6">
      <h3 className="text-lg font-semibold">5 维风险评分</h3>
      <div className="space-y-3">
        {entries.map(([key, value]) => (
          <div key={key} className="flex items-center gap-3">
            <span className="w-12 text-sm font-medium text-gray-600">
              {DIM_LABELS[key] || key}
            </span>
            <div className="flex-1">
              <div className="h-4 w-full rounded-full bg-gray-100">
                <div
                  className="h-4 rounded-full transition-all"
                  style={{
                    width: value + "%",
                    backgroundColor: DIM_COLORS[key] || "#888",
                  }}
                />
              </div>
            </div>
            <span className="w-10 text-right text-sm font-bold tabular-nums">
              {Math.round(value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
