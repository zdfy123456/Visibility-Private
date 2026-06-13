import Link from "next/link";
import { FileText, ShieldCheck } from "lucide-react";
import AuthGate from "@/components/AuthGate";
import DataStatusBadge from "@/components/common/DataStatusBadge";
import { CorePanel, CoreShell } from "@/components/core/CoreLayer";
import { Button } from "@/components/ui/button";

const reportAccess = [
  ["海南冬季旅居 14 日风险报告", "已授权", "中文报告", "可查看"],
  ["新加坡康养考察 5 日风险报告", "待复核", "中文报告", "暂不开放"],
  ["日本关西 7 日银发团风险报告", "待客户授权", "中英双语报告", "待补材料"],
];

export default function ClientReportsPage() {
  return (
    <AuthGate>
      <CoreShell
        eyebrow="核心层 · 客户交付入口"
        title="客户报告访问"
        description="展示已授权、可交付、可追溯的报告入口。当前页面不包含真实客户文件、真实对象存储权限或生产级下载链接。"
        badges={
          <>
            <DataStatusBadge status="client_provided" size="md" />
            <DataStatusBadge status="anonymized" size="md" />
            <DataStatusBadge status="legal_review_required" size="md" />
          </>
        }
        actions={
          <Button asChild>
            <Link href="/report">
              <FileText className="mr-2 h-4 w-4" aria-hidden="true" />
              返回报告导出
            </Link>
          </Button>
        }
      >
        <CorePanel title="交付访问清单" description="客户只能看到已授权且完成边界确认的交付物。">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="border-b border-slate-200 text-left text-xs text-slate-500">
                <tr>
                  <th className="py-3 font-medium">报告名称</th>
                  <th className="py-3 font-medium">授权状态</th>
                  <th className="py-3 font-medium">报告版本</th>
                  <th className="py-3 font-medium">访问状态</th>
                  <th className="py-3 font-medium">动作</th>
                </tr>
              </thead>
              <tbody>
                {reportAccess.map(([name, auth, language, status]) => (
                  <tr key={name} className="border-b border-slate-100">
                    <td className="py-3 font-medium text-slate-950">{name}</td>
                    <td className="py-3 text-slate-700">{auth}</td>
                    <td className="py-3 text-slate-700">{language}</td>
                    <td className="py-3 text-slate-600">{status}</td>
                    <td className="py-3">
                      <Button asChild variant="outline" size="sm">
                        <Link href="/report/demo">查看样例</Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CorePanel>

        <CorePanel title="交付边界">
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              ["访问控制", "当前为受保护客户视图原型，不接入正式对象存储权限策略。"],
              ["数据边界", "不展示真实客户 PDF、PPT、备忘录或 AI 生成原始文件。"],
              ["复核责任", "正式交付前需记录客户授权、数据来源、人工复核和合规边界。"],
            ].map(([title, body]) => (
              <div key={title} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <ShieldCheck className="mb-3 h-5 w-5 text-blue-700" aria-hidden="true" />
                <h2 className="text-sm font-semibold text-slate-950">{title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
              </div>
            ))}
          </div>
        </CorePanel>
      </CoreShell>
    </AuthGate>
  );
}
