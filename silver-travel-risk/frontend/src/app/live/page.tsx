"use client";

import { MapPin } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";

export default function LiveIndexPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <EmptyState
        icon={<MapPin className="h-8 w-8 text-muted-foreground" />}
        title="请选择行中评估的行程"
        description="行中动态评估需要具体行程 ID。请先从已评估报告或运营入口进入对应行程的实时打卡页面。"
        action={{ label: "返回上传", onClick: () => (window.location.href = "/") }}
      />
    </div>
  );
}
