import Link from "next/link";
import { Bot, CheckCircle2, Clock3 } from "lucide-react";
import AuthGate from "@/components/AuthGate";
import DataStatusBadge from "@/components/common/DataStatusBadge";
import { CorePanel, CoreShell } from "@/components/core/CoreLayer";
import { Button } from "@/components/ui/button";

const trace = [
  ["输入解析", "已完成", "识别行程天数、目的地、活动强度和保险材料状态。"],
  ["规则裁判", "已完成", "Kill Rules、五维评分和风险叠加均已生成示例结果。"],
  ["报告草稿", "运行中", "正在整理执行摘要、保障缺口和建议动作。"],
  ["人工复核", "待处理", "法务、保险合规与客户授权仍需人工确认。"],
];

export default function AgentDemoPage() {
  return (
    <AuthGate>
      <CoreShell
        title="Agent 演示追踪"
        description="保留 `/agent/demo` 路由用于展示 AI Agent 如何辅助解析、评估和报告草稿生成。规则引擎仍是最终裁判，演示轨迹不代表真实执行记录。"
        badges={
          <>
            <DataStatusBadge status="mock" size="md" />
            <DataStatusBadge status="internal_reference" size="md" />
            <DataStatusBadge status="legal_review_required" size="md" />
          </>
        }
        actions={
          <Button asChild variant="outline">
            <Link href="/workspace">返回工作台</Link>
          </Button>
        }
      >
        <CorePanel title="执行轨迹">
          <div className="space-y-3">
            {trace.map(([title, status, body]) => (
              <article key={title} className="rounded-lg border border-slate-200 bg-white p-4">
                <div className="flex items-start gap-3">
                  {status === "已完成" ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-600" aria-hidden="true" />
                  ) : status === "运行中" ? (
                    <Clock3 className="mt-0.5 h-5 w-5 text-blue-700" aria-hidden="true" />
                  ) : (
                    <Bot className="mt-0.5 h-5 w-5 text-slate-500" aria-hidden="true" />
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-semibold text-slate-950">{title}</h2>
                      <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-700">
                        {status}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </CorePanel>
      </CoreShell>
    </AuthGate>
  );
}
