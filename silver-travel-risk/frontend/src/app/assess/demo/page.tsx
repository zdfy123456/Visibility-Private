import Link from "next/link";
import AuthGate from "@/components/AuthGate";
import DataStatusBadge from "@/components/common/DataStatusBadge";
import { CoreMetricCard, CorePanel, CoreShell, CoreWorkflow } from "@/components/core/CoreLayer";
import { Button } from "@/components/ui/button";

const steps = [
  { title: "演示数据载入", description: "使用脱敏示例行程，不含真实客户信息。", status: "done" as const },
  { title: "规则评估", description: "展示规则裁判与五维评分流程。", status: "done" as const },
  { title: "人工复核", description: "标注待法务和保险合规复核项。", status: "running" as const },
  { title: "生成样例报告", description: "仅用于内部演示和客户讲解。", status: "todo" as const },
];

export default function AssessDemoPage() {
  return (
    <AuthGate>
      <CoreShell
        title="演示评估流程"
        description="该页面保留 demo 路由能力，用于讲解风险评估流程。所有数据均为示例或内部参考，不进入正式客户结论。"
        badges={
          <>
            <DataStatusBadge status="mock" size="md" />
            <DataStatusBadge status="internal_reference" size="md" />
            <DataStatusBadge status="legal_review_required" size="md" />
          </>
        }
        actions={
          <Button asChild variant="outline">
            <Link href="/assess">返回评估流程</Link>
          </Button>
        }
      >
        <CorePanel title="演示工作流">
          <CoreWorkflow steps={steps} />
        </CorePanel>

        <div className="grid gap-4 md:grid-cols-4">
          <CoreMetricCard label="SRI™ 示例分" value="76" helper="内部参考评分，不是正式结论" tone="orange" />
          <CoreMetricCard label="触发规则" value="9" helper="含 2 条高风险叠加规则" tone="red" />
          <CoreMetricCard label="保障缺口" value="4" helper="既往症、急救半径、免责条款需复核" tone="blue" />
          <CoreMetricCard label="复核状态" value="待复核" helper="演示内容不得直接交付客户" tone="slate" />
        </div>

        <CorePanel title="演示结论">
          <div className="grid gap-3 md:grid-cols-3">
            {[
              ["体力风险", "连续步行和换乘强度偏高，需调整休息窗口。"],
              ["医疗风险", "急救半径与既往症披露不足，需补充保障方案。"],
              ["责任风险", "供应商免责、证据留存和应急升级责任需明确。"],
            ].map(([title, body]) => (
              <article key={title} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <h2 className="text-sm font-semibold text-slate-950">{title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
              </article>
            ))}
          </div>
        </CorePanel>
      </CoreShell>
    </AuthGate>
  );
}
