"use client";

import type { StackingRisk } from "@/lib/types";

interface Props {
  risk: StackingRisk;
}

export default function StackingRiskCard({ risk }: Props) {
  return (
    <div className="rounded-xl border border-yellow-300 bg-yellow-50 p-4">
      <p className="mb-2 font-medium text-yellow-800">{risk.description}</p>
      <div className="flex items-center gap-2 text-sm text-yellow-700">
        <span className="font-bold">+{risk.bonus_score}</span>
        <span className="text-yellow-400">|</span>
        <span>组合条件: {risk.conditions.length} 项</span>
      </div>
    </div>
  );
}
