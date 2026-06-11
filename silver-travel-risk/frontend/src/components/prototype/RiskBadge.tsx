import type { DecisionPosture, RiskLevel } from "@/data/silvershield-prototype";

const riskClass: Record<RiskLevel, string> = {
  LOW: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200",
  MODERATE: "border-emerald-300/25 bg-emerald-300/10 text-emerald-100",
  HIGH: "border-amber-400/35 bg-amber-400/10 text-amber-100",
  SEVERE: "border-orange-400/35 bg-orange-500/10 text-orange-100",
  CRITICAL: "border-red-300/45 bg-red-600/16 text-red-50",
};

const decisionClass: Record<DecisionPosture, string> = {
  Go: "border-emerald-400/30 bg-emerald-400/10 text-emerald-100",
  "Conditional Go": "border-amber-400/35 bg-amber-400/10 text-amber-100",
  Hold: "border-orange-400/35 bg-orange-500/10 text-orange-100",
  "No-Go": "border-red-300/45 bg-red-600/16 text-red-50",
};

export function RiskBadge({ level }: { level: RiskLevel }) {
  return (
    <span className={`inline-flex rounded border px-2 py-1 font-mono text-[11px] font-semibold ${riskClass[level]}`}>
      {level}
    </span>
  );
}

export function DecisionBadge({ decision }: { decision: DecisionPosture }) {
  return (
    <span className={`inline-flex rounded border px-2 py-1 font-mono text-[11px] font-semibold ${decisionClass[decision]}`}>
      {decision}
    </span>
  );
}

export function riskTone(level: RiskLevel) {
  if (level === "LOW" || level === "MODERATE") return "bg-emerald-400";
  if (level === "HIGH") return "bg-amber-400";
  if (level === "SEVERE") return "bg-orange-400";
  return "bg-red-500";
}
