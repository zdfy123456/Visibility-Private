"use client";

import { AlertCircle } from "lucide-react";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import type { KillRule } from "@/lib/types";

interface Props {
  rules: KillRule[];
}

export default function KillRuleAlert({ rules }: Props) {
  return (
    <Alert variant="destructive">
      <AlertCircle className="h-4 w-4" />
      <AlertTitle>否决规则触发 — 不可售</AlertTitle>
      <AlertDescription>
        <ul className="mt-2 space-y-2">
          {rules.map((r) => (
            <li key={r.rule_id} className="rounded bg-background/50 px-3 py-2 text-sm">
              <span className="font-mono font-bold">{r.rule_id}</span>: {r.reason}
            </li>
          ))}
        </ul>
      </AlertDescription>
    </Alert>
  );
}
