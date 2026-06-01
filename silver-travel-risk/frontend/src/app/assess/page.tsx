"use client";

import { ShieldQuestion } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";

export default function AssessIndexPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <EmptyState
        icon={<ShieldQuestion className="h-8 w-8 text-muted-foreground" />}
        title="请选择要评估的行程"
        description="评估结果需要绑定具体行程。请先上传行程并完成风险评估，再查看评估详情。"
        action={{ label: "返回上传", onClick: () => (window.location.href = "/") }}
      />
    </div>
  );
}
