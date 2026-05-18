"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { StackingRisk } from "@/lib/types";

interface Props {
  risk: StackingRisk;
}

export default function StackingRiskCard({ risk }: Props) {
  return (
    <Card className="border-yellow-300 bg-yellow-50/50">
      <CardContent className="pt-4">
        <p className="mb-2 font-medium text-yellow-800">{risk.description}</p>
        <div className="flex items-center gap-2 text-sm text-yellow-700">
          <Badge variant="outline" className="font-bold border-yellow-400 text-yellow-700">
            +{risk.bonus_score}
          </Badge>
          <span className="text-yellow-400">|</span>
          <span>组合条件: {risk.conditions.length} 项</span>
        </div>
      </CardContent>
    </Card>
  );
}
