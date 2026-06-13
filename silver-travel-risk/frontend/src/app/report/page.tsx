import Link from "next/link";
import { Download, FileCheck2, Languages } from "lucide-react";
import AuthGate from "@/components/AuthGate";
import DataStatusBadge from "@/components/common/DataStatusBadge";
import DomesticRouteAssessmentButton from "@/components/domestic-routes/DomesticRouteAssessmentButton";
import { CoreMetricCard, CorePanel, CoreShell, CoreWorkflow } from "@/components/core/CoreLayer";
import { Button } from "@/components/ui/button";
import {
  domesticRouteBoundaryDisclaimer,
  domesticRouteScenarioCount,
  domesticRouteTestScenarios,
} from "@/data/domestic-route-test-scenarios";

const steps = [
  { title: "选择评估结果", description: "确认行程、版本和复核记录。", status: "done" as const },
  { title: "报告生成", description: "生成结构化报告与附件清单。", status: "running" as const },
  { title: "语言导出", description: "仅在导出流程选择中文、英文或中英双语。", status: "todo" as const },
  { title: "交付归档", description: "记录交付对象、时间和边界声明。", status: "todo" as const },
];

const languageCards = [
  ["中文报告", "默认交付版本，适用于客户复核、政府沟通和内部运营。"],
  ["英文报告", "仅在客户或合作方明确需要英文材料时导出。"],
  ["中英双语报告", "适用于跨境保险、投资沟通或多方会议材料。"],
];

const reports = domesticRouteTestScenarios.map((route, index) => ({
  id: route.id,
  trip: route.name,
  route,
  review: `${route.boundaryLabel} / ${route.referenceLabel}`,
  language: route.reportLanguageOptions[index % route.reportLanguageOptions.length],
  status: "样本可预览",
}));

export default function ReportPage() {
  return (
    <AuthGate>
      <CoreShell
        title="报告生成与导出"
        description="核心层报告页聚焦评估结果复核、导出语言选择、交付记录和边界声明。网页界面保持中文，语言选择只出现在报告导出流程。"
        badges={
          <>
            <DataStatusBadge status="real_assessment" size="md" />
            <DataStatusBadge status="verified" size="md" />
            <DataStatusBadge status="legal_review_required" size="md" />
          </>
        }
        actions={
          <>
            <Button asChild>
              <Link href="/report/demo">
                <FileCheck2 className="mr-2 h-4 w-4" />
                查看演示报告
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/report-center">展示层报告中心</Link>
            </Button>
          </>
        }
      >
        <div className="grid gap-4 md:grid-cols-4">
          <CoreMetricCard label="路线样本报告" value={`${domesticRouteScenarioCount}`} helper="已记录演示样本和内部参考边界" tone="green" />
          <CoreMetricCard label="待复核报告" value="4" helper="涉及保险、政策或责任解释" tone="orange" />
          <CoreMetricCard label="导出格式" value="PDF / HTML" helper="真实文件生成仍由既有接口处理" tone="blue" />
          <CoreMetricCard label="交付对象" value="3 类" helper="客户、政府沟通、保险合作方" tone="slate" />
        </div>

        <CorePanel title="报告导出流程" description="报告导出是唯一允许选择语言的网页流程。">
          <CoreWorkflow steps={steps} />
        </CorePanel>

        <CorePanel title="导出语言选择" description="选择只影响报告交付物，不改变系统界面语言。">
          <div className="grid gap-3 md:grid-cols-3">
            {languageCards.map(([title, body]) => (
              <article key={title} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <Languages className="h-5 w-5 text-blue-700" aria-hidden="true" />
                <h2 className="mt-3 text-sm font-semibold text-slate-950">{title}</h2>
                <p className="mt-2 text-xs leading-5 text-slate-600">{body}</p>
                <Button variant="outline" size="sm" className="mt-4 w-full">
                  选择{title}
                </Button>
              </article>
            ))}
          </div>
        </CorePanel>

        <CorePanel title="报告队列" description="正式导出前必须确认复核状态、客户授权和数据来源。">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="border-b border-slate-200 text-left text-xs text-slate-500">
                <tr>
                  <th className="py-3 font-medium">编号</th>
                  <th className="py-3 font-medium">行程</th>
                  <th className="py-3 font-medium">复核状态</th>
                  <th className="py-3 font-medium">拟导出版本</th>
                  <th className="py-3 font-medium">操作状态</th>
                  <th className="py-3 font-medium">动作</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((report) => (
                  <tr key={report.id} className="border-b border-slate-100">
                    <td className="py-3 font-mono text-xs text-slate-500">{report.id}</td>
                    <td className="py-3 font-medium text-slate-950">{report.trip}</td>
                    <td className="py-3 text-slate-700">{report.review}</td>
                    <td className="py-3 text-slate-700">{report.language}</td>
                    <td className="py-3 text-slate-600">{report.status}</td>
                    <td className="py-3">
                      <Button asChild variant="outline" size="sm">
                        <Link href="/report/demo">
                          <Download className="mr-2 h-4 w-4" />
                          进入导出
                        </Link>
                      </Button>
                      <div className="mt-2">
                        <DomesticRouteAssessmentButton route={report.route} variant="outline" />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs leading-5 text-slate-500">{domesticRouteBoundaryDisclaimer}</p>
        </CorePanel>
      </CoreShell>
    </AuthGate>
  );
}
