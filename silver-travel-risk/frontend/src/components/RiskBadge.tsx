"use client";

import { RISK_COLORS, RISK_RING_COLORS } from "@/lib/types";

interface Props {
  level: string;
  score: number;
}

export default function RiskBadge({ level, score }: Props) {
  const bg = RISK_COLORS[level] || "bg-gray-500";
  const ring = RISK_RING_COLORS[level] || "ring-gray-500";

  return (
    <div className="flex items-center gap-4">
      <div className={"rounded-full px-4 py-2 text-sm font-bold text-white " + bg}>
        {level}
      </div>
      <div className={"flex h-16 w-16 items-center justify-center rounded-full ring-4 " + ring + " bg-white"}>
        <span className="text-xl font-bold">{score}</span>
      </div>
    </div>
  );
}
