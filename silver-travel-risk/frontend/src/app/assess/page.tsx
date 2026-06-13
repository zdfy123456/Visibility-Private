import Link from "next/link";
import { AlertTriangle, CheckCircle2, ShieldQuestion } from "lucide-react";
import AuthGate from "@/components/AuthGate";
import DataStatusBadge from "@/components/common/DataStatusBadge";
import DomesticRouteAssessmentButton from "@/components/domestic-routes/DomesticRouteAssessmentButton";
import { CoreMetricCard, CorePanel, CoreShell, CoreWorkflow } from "@/components/core/CoreLayer";
import { Button } from "@/components/ui/button";
import {
  domesticRouteBoundaryDisclaimer,
  domesticRouteRiskDimensionLabels,
  domesticRouteRiskLevelScore,
  domesticRouteScenarioCount,
  domesticRouteTestScenarios,
} from "@/data/domestic-route-test-scenarios";

const steps = [
  { title: "基础校验", description: "字段、日期、目的地和客群约束已识别。", status: "done" as const },
  { title: "规则裁判", description: "Kill Rules 与五维评分正在生成。", status: "running" as const },
  { title: "人工复核", description: "高风险项、责任边界和保障缺口需复核。", status: "todo" as const },
  { title: "报告生成", description: "复核通过后进入导出流程。", status: "todo" as const },
];

const dimensions = [
  ["体力风险", "76", "日均步行、连续换乘、休息窗口不足"],
  ["医疗风险", "82", "既往症披露、急救半径、药品可获得性"],
  ["尊严风险", "58", "无障碍体验、隐私照护、候车安排"],
  ["责任风险", "71", "免责边界、供应商责任、证据留存"],
  ["体验风险", "64", "节奏压缩、等待时长、投诉触发点"],
];

const queue = [
  ["新加坡康养考察 5 日", "评估中", "责任风险待复核", "进入评估详情"],
  ["海南冬季旅居 14 日", "可生成报告", "五维评分已确认", "生成报告"],
  ["日本关西 7 日银发团", "待补材料", "客户授权与保险附件缺失", "返回上传"],
];

export default function AssessIndexPage() {
  return (
    <AuthGate>
      <CoreShell
        title="风险评估流程"
        description="围绕行程数据、规则裁判、风险分级、保障缺口和政策复核形成可追踪的评估任务流。"
        badges={
          <>
            <DataStatusBadge status="real_assessment" size="md" />
            <DataStatusBadge status="internal_reference" size="md" />
            <DataStatusBadge status="legal_review_required" size="md" />
          </>
        }
        actions={
          <>
            <Button asChild>
              <Link href="/upload">补充数据</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/assess/demo">查看演示评估</Link>
            </Button>
          </>
        }
      >
        <CorePanel title="评估工作流" description="真实评估页只展示可执行状态与复核动作。">
          <CoreWorkflow steps={steps} />
        </CorePanel>

        <div className="grid gap-4 md:grid-cols-4">
          <CoreMetricCard label="实测样本" value={`${domesticRouteScenarioCount}`} helper="已通过演示边界标记，等待规则裁判" tone="blue" />
          <CoreMetricCard label="需人工复核" value="4" helper="涉及医疗、责任和保险条款解释" tone="orange" />
          <CoreMetricCard label="不可售片段" value="2" helper="触发高强度活动与保障缺口规则" tone="red" />
          <CoreMetricCard label="已完成" value="18" helper="本周已生成可交付评估结论" tone="green" />
        </div>

        <CorePanel
          title="8 条国内路线评估样本"
          description="以下路线仅用于验证体力、医疗、尊严、责任、体验五维风险呈现，不进入真实客户评估链路。"
        >
          <div className="grid gap-3 xl:grid-cols-2">
            {domesticRouteTestScenarios.map((route) => (
              <article key={route.id} className="rounded-lg border border-slate-200 bg-white p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="font-mono text-xs font-semibold text-blue-700">{route.id}</p>
                    <h2 className="mt-1 text-base font-semibold text-slate-950">{route.name}</h2>
                    <p className="mt-1 text-sm text-slate-600">
                      {route.audience} / {route.travelers} 人 / {route.days} 天
                    </p>
                  </div>
                  <span className="inline-flex w-fit rounded-md border border-blue-200 bg-blue-50 px-2 py-1 text-xs text-blue-800">
                    {route.boundaryLabel} / {route.referenceLabel}
                  </span>
                </div>
                <div className="mt-4 grid gap-2 sm:grid-cols-5">
                  {Object.entries(route.expectedRisk).map(([dimension, level]) => (
                    <div key={dimension} className="rounded-md border border-slate-200 bg-slate-50 p-2">
                      <p className="text-[11px] text-slate-500">
                        {domesticRouteRiskDimensionLabels[dimension as keyof typeof domesticRouteRiskDimensionLabels]}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-950">{level}</p>
                      <div className="mt-2 h-1.5 rounded-full bg-slate-200">
                        <div
                          className="h-1.5 rounded-full bg-blue-700"
                          style={{ width: `${domesticRouteRiskLevelScore[level]}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-xs leading-5 text-slate-500">
                  测试重点：{route.testFocus.slice(0, 4).join("、")}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button asChild variant="outline" size="sm">
                    <Link href="/five-dimension-dashboard">查看风险</Link>
                  </Button>
                  <DomesticRouteAssessmentButton route={route} />
                </div>
              </article>
            ))}
          </div>
          <p className="mt-3 text-xs leading-5 text-slate-500">{domesticRouteBoundaryDisclaimer}</p>
        </CorePanel>

        <div className="grid gap-4 xl:grid-cols-[0.95fr_1.05fr]">
          <CorePanel title="五维评分预览" description="分数为示例任务的当前评估状态，正式结论以报告复核后版本为准。">
            <div className="space-y-3">
              {dimensions.map(([name, score, reason]) => (
                <div key={name} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-medium text-slate-950">{name}</span>
                    <span className="rounded-md bg-slate-950 px-2 py-1 text-sm font-semibold text-white">
                      {score}/100
                    </span>
                  </div>
                  <div className="mt-3 h-2 rounded-full bg-slate-200">
                    <div className="h-2 rounded-full bg-blue-700" style={{ width: `${score}%` }} />
                  </div>
                  <p className="mt-2 text-xs leading-5 text-slate-600">{reason}</p>
                </div>
              ))}
            </div>
          </CorePanel>

          <CorePanel title="评估队列" description="不同状态对应不同下一步动作，不混入展示层叙事。">
            <div className="space-y-3">
              {queue.map(([trip, status, note, action]) => (
                <article key={trip} className="rounded-lg border border-slate-200 bg-white p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="font-medium text-slate-950">{trip}</p>
                      <p className="mt-1 text-sm text-slate-600">{note}</p>
                    </div>
                    <span className="inline-flex w-fit items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-700">
                      {status === "可生成报告" ? <CheckCircle2 className="h-3 w-3" /> : status === "待补材料" ? <AlertTriangle className="h-3 w-3" /> : <ShieldQuestion className="h-3 w-3" />}
                      {status}
                    </span>
                  </div>
                  <Button asChild variant="outline" size="sm" className="mt-4">
                    <Link href={action === "返回上传" ? "/upload" : action === "生成报告" ? "/report" : "/assess/demo"}>
                      {action}
                    </Link>
                  </Button>
                </article>
              ))}
            </div>
          </CorePanel>
        </div>
      </CoreShell>
    </AuthGate>
  );
}
