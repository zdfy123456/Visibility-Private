"use client";

import Link from "next/link";
import AuthGate from "@/components/AuthGate";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const templateSections = [
  {
    title: "整改主题模板",
    description: "维护体力、医疗、尊严、责任、体验五类高频整改动作，供机构组合复用。",
  },
  {
    title: "复测闸门模板",
    description: "定义整改完成后的复测材料、通过标准和审批留痕要求。",
  },
  {
    title: "报告输出模板",
    description: "配置管理层摘要、销售说明和审批附件的默认输出结构。",
  },
];

export default function DashboardTemplatesPage() {
  return (
    <AuthGate>
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-slate-500">Dashboard 模板配置入口</p>
            <h1 className="mt-2 text-2xl font-semibold text-slate-950">机构风控模板</h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
              当前页面先承接权限入口与配置分区，后续可接入模板保存 API；Dashboard 权限策略会决定该入口是否可见。
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href="/dashboard">返回 Dashboard</Link>
          </Button>
        </div>

        <section className="grid gap-4 md:grid-cols-3">
          {templateSections.map((section) => (
            <Card key={section.title} className="rounded-lg border-slate-200 shadow-sm">
              <CardHeader className="border-b border-slate-100 px-4 py-3">
                <CardTitle className="text-base">{section.title}</CardTitle>
              </CardHeader>
              <CardContent className="p-4 text-sm leading-6 text-slate-600">
                {section.description}
              </CardContent>
            </Card>
          ))}
        </section>
      </main>
    </AuthGate>
  );
}
