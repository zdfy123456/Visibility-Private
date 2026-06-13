import Link from "next/link";
import { FileSpreadsheet, FileUp, ShieldCheck, UploadCloud } from "lucide-react";
import AuthGate from "@/components/AuthGate";
import DataStatusBadge from "@/components/common/DataStatusBadge";
import { CoreMetricCard, CorePanel, CoreShell, CoreWorkflow } from "@/components/core/CoreLayer";
import { Button } from "@/components/ui/button";

const steps = [
  { title: "选择文件", description: "支持 CSV、XLSX、XLS 或脱敏文本。", status: "running" as const },
  { title: "字段识别", description: "校验日期、目的地、活动、年龄和保障字段。", status: "todo" as const },
  { title: "数据复核", description: "标记客户授权、脱敏、缺失和占位内容。", status: "todo" as const },
  { title: "进入评估", description: "通过校验后进入规则裁判流程。", status: "todo" as const },
];

const recentUploads = [
  ["海南冬季旅居 14 日", "客户提供", "字段完整，可进入评估", "今天 10:24"],
  ["新加坡康养考察 5 日", "已脱敏", "缺少保险条款附件", "昨天 17:12"],
  ["日本关西 7 日银发团", "占位内容", "仅用于流程演示，不可正式评估", "昨天 09:40"],
];

export default function UploadPage() {
  return (
    <AuthGate>
      <CoreShell
        title="数据上传工作台"
        description="接收行程文件、脱敏文本和客户授权材料，并在进入风险评估前完成字段校验、数据状态标记和敏感信息边界确认。"
        badges={
          <>
            <DataStatusBadge status="client_provided" size="md" />
            <DataStatusBadge status="anonymized" size="md" />
            <DataStatusBadge status="placeholder" size="md" />
          </>
        }
        actions={
          <Button asChild variant="outline">
            <Link href="/assess">查看评估队列</Link>
          </Button>
        }
      >
        <div className="grid gap-4 md:grid-cols-4">
          <CoreMetricCard label="今日上传" value="6" helper="4 个文件、2 条脱敏文本" tone="blue" />
          <CoreMetricCard label="字段完整率" value="82%" helper="年龄、目的地、医疗字段仍需复核" tone="green" />
          <CoreMetricCard label="待授权材料" value="3" helper="客户确认前不进入正式评估" tone="orange" />
          <CoreMetricCard label="敏感字段命中" value="0" helper="当前示例未检测到明文身份证号" tone="slate" />
        </div>

        <CorePanel title="上传流程" description="上传只负责数据进入与校验，正式风险结论在评估流程中生成。">
          <CoreWorkflow steps={steps} />
        </CorePanel>

        <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <CorePanel title="导入行程数据">
            <div className="rounded-lg border border-dashed border-blue-300 bg-blue-50/50 p-8 text-center">
              <UploadCloud className="mx-auto h-10 w-10 text-blue-700" aria-hidden="true" />
              <h2 className="mt-4 text-base font-semibold text-slate-950">拖拽文件到此处，或选择本地文件</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                支持 CSV、XLSX、XLS。上传后先进行字段识别、敏感信息检查和授权状态标记。
              </p>
              <label className="mt-5 inline-flex cursor-pointer items-center rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800">
                <FileUp className="mr-2 h-4 w-4" aria-hidden="true" />
                选择文件
                <input className="sr-only" type="file" accept=".csv,.xlsx,.xls" />
              </label>
            </div>
            <div className="mt-4 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <FileSpreadsheet className="mb-2 h-4 w-4 text-slate-700" />
                模板字段：日期、目的地、活动、交通、年龄段、医疗限制、保险条款。
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <ShieldCheck className="mb-2 h-4 w-4 text-slate-700" />
                所有客户材料进入评估前需确认授权、脱敏和使用边界。
              </div>
            </div>
          </CorePanel>

          <CorePanel title="最近上传任务" description="示例任务仅展示操作结构，不包含真实客户文件。">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-sm">
                <thead className="border-b border-slate-200 text-left text-xs text-slate-500">
                  <tr>
                    <th className="py-3 font-medium">行程</th>
                    <th className="py-3 font-medium">数据状态</th>
                    <th className="py-3 font-medium">校验结果</th>
                    <th className="py-3 font-medium">时间</th>
                  </tr>
                </thead>
                <tbody>
                  {recentUploads.map(([trip, status, result, time]) => (
                    <tr key={trip} className="border-b border-slate-100">
                      <td className="py-3 font-medium text-slate-950">{trip}</td>
                      <td className="py-3 text-slate-700">{status}</td>
                      <td className="py-3 text-slate-600">{result}</td>
                      <td className="py-3 text-slate-500">{time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CorePanel>
        </div>
      </CoreShell>
    </AuthGate>
  );
}
