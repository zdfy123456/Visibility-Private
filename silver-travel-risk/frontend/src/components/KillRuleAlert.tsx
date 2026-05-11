"use client";

import type { KillRule } from "@/lib/types";

interface Props {
  rules: KillRule[];
}

export default function KillRuleAlert({ rules }: Props) {
  return (
    <div className="rounded-xl border-2 border-red-300 bg-red-50 p-6">
      <div className="flex items-center gap-2">
        <span className="text-2xl">!</span>
        <h3 className="text-lg font-bold text-red-700">否决规则触发 - 不可售</h3>
      </div>
      <ul className="mt-3 space-y-2">
        {rules.map((r) => (
          <li key={r.rule_id} className="rounded-lg bg-white px-4 py-2 text-sm text-red-800">
            <span className="font-mono font-bold">{r.rule_id}</span>: {r.reason}
          </li>
        ))}
      </ul>
    </div>
  );
}
