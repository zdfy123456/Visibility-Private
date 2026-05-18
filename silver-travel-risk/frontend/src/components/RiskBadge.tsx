"use client";

import { Badge } from "@/components/ui/badge";
import type { RiskLevel } from "@/lib/types";

interface Props {
  level: RiskLevel;
  score: number;
}

const VARIANT_MAP: Record<RiskLevel, "default" | "secondary" | "outline" | "destructive"> = {
  可售: "default",
  风险可控: "secondary",
  高风险: "outline",
  不可售: "destructive",
};

const RING_MAP: Record<RiskLevel, string> = {
  可售: "ring-green-500",
  风险可控: "ring-yellow-500",
  高风险: "ring-orange-500",
  不可售: "ring-red-500",
};

export default function RiskBadge({ level, score }: Props) {
  const ring = RING_MAP[level] || "ring-gray-500";

  return (
    <div className="flex items-center gap-4">
      <Badge variant={VARIANT_MAP[level] || "outline"} className="px-4 py-2 text-sm font-bold">
        {level}
      </Badge>
      <div
        className={`flex h-16 w-16 items-center justify-center rounded-full ring-4 ${ring} bg-white`}
      >
        <span className="text-xl font-bold tabular-nums">{score}</span>
      </div>
    </div>
  );
}
