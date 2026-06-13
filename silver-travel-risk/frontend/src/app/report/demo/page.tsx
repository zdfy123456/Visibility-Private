import Link from "next/link";
import { Download, Languages } from "lucide-react";
import AuthGate from "@/components/AuthGate";
import DataStatusBadge from "@/components/common/DataStatusBadge";
import { CorePanel, CoreShell, CoreWorkflow } from "@/components/core/CoreLayer";
import { Button } from "@/components/ui/button";

const steps = [
  { title: "样例报告生成", description: "基于示例评估生成报告结构。", status: "done" as const },
  { title: "复核标记", description: "保留待法务、保险和客户授权标记。", status: "running" as const },
  { title: "选择导出语言", description: "中文、英文或中英双语报告。", status: "todo" as const },
  { title: "交付记录", description: "正式交付需记录对象和授权凭证。", status: "todo" as const },
];

const languages = ["中文报告", "英文报告", "中英双语报告"];

export default function ReportDemoPage() {
  return (
    <AuthGate>
      <CoreShell
        title="演示报告导出"
        description="保留 `/report/demo` 路由用于样例报告讲解。页面只展示导出流程、语言选项和交付边界，不包含真实客户报告文件。"
        badges={
          <>
            <DataStatusBadge status="mock" size="md" />
            <DataStatusBadge status="placeholder" size="md" />
            <DataStatusBadge status="legal_review_required" size="md" />
          </>
        }
        actions={
          <Button asChild variant="outline">
            <Link href="/report">返回报告导出</Link>
          </Button>
        }
      >
        <CorePanel title="演示导出流程">
          <CoreWorkflow steps={steps} />
        </CorePanel>

        <CorePanel title="导出语言卡片" description="报告导出流程允许语言选择；系统界面仍保持中文。">
          <div className="grid gap-3 md:grid-cols-3">
            {languages.map((language) => (
              <article key={language} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <Languages className="h-5 w-5 text-blue-700" aria-hidden="true" />
                <h2 className="mt-3 text-sm font-semibold text-slate-950">{language}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  当前为演示导出入口，正式交付前需完成授权、脱敏和人工复核。
                </p>
                <Button variant="outline" size="sm" className="mt-4 w-full">
                  <Download className="mr-2 h-4 w-4" aria-hidden="true" />
                  生成样例
                </Button>
              </article>
            ))}
          </div>
        </CorePanel>
      </CoreShell>
    </AuthGate>
  );
}
