import Link from "next/link";
import { AlertTriangle, CheckCircle2, Clock3, FileText, Upload } from "lucide-react";
import AuthGate from "@/components/AuthGate";
import DataStatusBadge from "@/components/common/DataStatusBadge";
import DomesticRouteAssessmentButton from "@/components/domestic-routes/DomesticRouteAssessmentButton";
import {
  CoreMetricCard,
  CorePanel,
  CoreQuickAction,
  CoreShell,
  CoreWorkflow,
} from "@/components/core/CoreLayer";
import { Button } from "@/components/ui/button";
import {
  domesticRouteBoundaryDisclaimer,
  domesticRouteScenarioCount,
  domesticRouteTestScenarios,
} from "@/data/domestic-route-test-scenarios";

const workflowSteps = [
  { title: "行程数据上传", description: "接收客户授权文件或脱敏文本。", status: "done" as const },
  { title: "规则校验", description: "识别缺失字段、敏感信息和不可售触发项。", status: "running" as const },
  { title: "风险评估", description: "输出体力、医疗、尊严、责任、体验五维评分。", status: "todo" as const },
  { title: "报告交付", description: "复核后生成中文、英文或中英双语报告。", status: "todo" as const },
];

const tasks = [
  ["待补授权", "日本关西 7 日银发团", "缺少客户授权确认与健康字段脱敏记录", "高"],
  ["评估中", "新加坡康养考察 5 日", "规则引擎已完成，等待人工复核责任维度", "中"],
  ["可导出", "海南冬季旅居 14 日", "报告内容已复核，可进入交付导出流程", "低"],
];

export default function WorkspacePage() {
  return (
    <AuthGate>
      <CoreShell
        title="核心工作台"
        description="面向真实操作、评估、上传、报告生成和任务流转的产品工作台。页面默认中文，所有示例与内部参考均以状态标签明确标识。"
        badges={
          <>
            <DataStatusBadge status="real_assessment" size="md" />
            <DataStatusBadge status="client_provided" size="md" />
            <DataStatusBadge status="legal_review_required" size="md" />
          </>
        }
        actions={
          <>
            <Button asChild>
              <Link href="/upload">
                <Upload className="mr-2 h-4 w-4" />
                上传行程
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/report">
                <FileText className="mr-2 h-4 w-4" />
                报告导出
              </Link>
            </Button>
          </>
        }
      >
        <div className="grid gap-4 md:grid-cols-4">
          <CoreMetricCard label="待处理任务" value="12" helper="含 3 个授权缺口和 2 个法务复核项" tone="orange" />
          <CoreMetricCard label="实测路线样本" value={`${domesticRouteScenarioCount}`} helper="国内热门路线演示样本已载入核心层" tone="blue" />
          <CoreMetricCard label="可交付报告" value="5" helper="已完成复核，可进入导出流程" tone="green" />
          <CoreMetricCard label="高风险预警" value="2" helper="涉及不可售片段与医疗保障缺口" tone="red" />
        </div>

        <CorePanel title="当前工作流" description="核心层强调可执行状态，不将展示页叙事混入操作台。">
          <CoreWorkflow steps={workflowSteps} />
        </CorePanel>

        <CorePanel
          title="国内热门路线实测样本"
          description="8 条路线均为演示样本和内部参考，用于验证核心层工作流，不包含真实客户数据。"
          action={
            <Button asChild variant="outline" size="sm">
              <Link href="/assess">进入样本评估</Link>
            </Button>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-sm">
              <thead className="border-b border-slate-200 text-left text-xs text-slate-500">
                <tr>
                  <th className="py-3 font-medium">编号</th>
                  <th className="py-3 font-medium">路线任务</th>
                  <th className="py-3 font-medium">客群</th>
                  <th className="py-3 font-medium">天数 / 人数</th>
                  <th className="py-3 font-medium">重点验证</th>
                  <th className="py-3 font-medium">状态</th>
                  <th className="py-3 font-medium">动作</th>
                </tr>
              </thead>
              <tbody>
                {domesticRouteTestScenarios.map((route) => (
                  <tr key={route.id} className="border-b border-slate-100">
                    <td className="py-3 font-mono text-xs text-slate-500">{route.id}</td>
                    <td className="py-3 font-medium text-slate-950">{route.name}</td>
                    <td className="py-3 text-slate-700">{route.audience}</td>
                    <td className="py-3 text-slate-700">
                      {route.days} 天 / {route.travelers} 人
                    </td>
                    <td className="py-3 text-slate-600">{route.testFocus.slice(0, 3).join("、")}</td>
                    <td className="py-3">
                      <span className="rounded-md border border-blue-200 bg-blue-50 px-2 py-1 text-xs text-blue-800">
                        {route.boundaryLabel} / {route.referenceLabel}
                      </span>
                    </td>
                    <td className="py-3">
                      <DomesticRouteAssessmentButton
                        route={route}
                        variant="outline"
                        idleLabel="开始真实评估"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs leading-5 text-slate-500">{domesticRouteBoundaryDisclaimer}</p>
        </CorePanel>

        <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <CorePanel title="任务队列" description="优先处理阻塞评估、复核和交付的任务。">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead className="border-b border-slate-200 text-left text-xs text-slate-500">
                  <tr>
                    <th className="py-3 font-medium">状态</th>
                    <th className="py-3 font-medium">行程</th>
                    <th className="py-3 font-medium">阻塞点</th>
                    <th className="py-3 font-medium">优先级</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map(([status, trip, blocker, priority]) => (
                    <tr key={trip} className="border-b border-slate-100">
                      <td className="py-3">
                        <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-700">
                          {status}
                        </span>
                      </td>
                      <td className="py-3 font-medium text-slate-950">{trip}</td>
                      <td className="py-3 text-slate-600">{blocker}</td>
                      <td className="py-3 text-slate-700">{priority}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CorePanel>

          <CorePanel title="快捷入口">
            <div className="grid gap-3">
              <CoreQuickAction href="/upload" icon="upload" title="上传行程数据" description="导入 CSV/XLSX/XLS 或粘贴脱敏行程文本。" />
              <CoreQuickAction href="/assess" icon="shield" title="进入风险评估" description="查看规则校验、五维评分和人工复核进度。" />
              <CoreQuickAction href="/report" icon="report" title="生成交付报告" description="选择报告版本、复核记录和导出语言。" />
            </div>
          </CorePanel>
        </div>

        <CorePanel title="边界声明">
          <div className="grid gap-3 text-sm leading-6 text-slate-600 md:grid-cols-3">
            <div className="flex gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
              <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600" />
              <span>真实客户数据进入评估前必须保留授权、脱敏和来源记录。</span>
            </div>
            <div className="flex gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
              <Clock3 className="mt-0.5 h-4 w-4 text-blue-600" />
              <span>系统输出为规则引擎和人工复核工作流，不替代最终业务判断。</span>
            </div>
            <div className="flex gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
              <AlertTriangle className="mt-0.5 h-4 w-4 text-orange-600" />
              <span>示例数据、内部参考和占位内容不得用于正式客户结论。</span>
            </div>
          </div>
        </CorePanel>
      </CoreShell>
    </AuthGate>
  );
}
