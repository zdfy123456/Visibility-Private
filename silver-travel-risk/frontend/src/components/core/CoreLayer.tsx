import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock3,
  FileText,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";

type CoreShellProps = {
  eyebrow?: string;
  title: string;
  description: string;
  badges?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
};

const coreNav = [
  { href: "/workspace", label: "工作台" },
  { href: "/upload", label: "数据上传" },
  { href: "/assess", label: "风险评估" },
  { href: "/report", label: "报告导出" },
  { href: "/client/reports", label: "客户交付" },
];

export function CoreShell({
  eyebrow = "核心层 · 真实产品工作台",
  title,
  description,
  badges,
  actions,
  children,
}: CoreShellProps) {
  return (
    <section className="mx-auto max-w-7xl space-y-6">
      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-semibold tracking-[0.18em] text-slate-500">{eyebrow}</p>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
              {title}
            </h1>
            <p className="text-sm leading-6 text-slate-600">{description}</p>
            {badges ? <div className="flex flex-wrap gap-2">{badges}</div> : null}
          </div>
          {actions ? <div className="flex flex-wrap gap-2 xl:justify-end">{actions}</div> : null}
        </div>
        <nav className="mt-5 flex flex-wrap gap-2 border-t border-slate-200 pt-4">
          {coreNav.map((item) => (
            <Button key={item.href} asChild variant="outline" size="sm">
              <Link href={item.href}>{item.label}</Link>
            </Button>
          ))}
        </nav>
      </div>
      {children}
    </section>
  );
}

type CoreMetricProps = {
  label: string;
  value: string;
  helper: string;
  tone?: "blue" | "green" | "orange" | "red" | "slate";
};

const metricTone = {
  blue: "border-blue-200 bg-blue-50 text-blue-900",
  green: "border-emerald-200 bg-emerald-50 text-emerald-900",
  orange: "border-orange-200 bg-orange-50 text-orange-900",
  red: "border-red-200 bg-red-50 text-red-900",
  slate: "border-slate-200 bg-slate-50 text-slate-900",
};

export function CoreMetricCard({ label, value, helper, tone = "slate" }: CoreMetricProps) {
  return (
    <article className={`rounded-lg border p-4 ${metricTone[tone]}`}>
      <p className="text-xs font-medium text-current/70">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight">{value}</p>
      <p className="mt-2 text-xs leading-5 text-current/75">{helper}</p>
    </article>
  );
}

type CorePanelProps = {
  title: string;
  description?: string;
  children: ReactNode;
  action?: ReactNode;
};

export function CorePanel({ title, description, children, action }: CorePanelProps) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-950">{title}</h2>
          {description ? <p className="mt-1 text-sm leading-6 text-slate-600">{description}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

type WorkflowStep = {
  title: string;
  description: string;
  status: "done" | "running" | "todo";
};

const stepIcon = {
  done: CheckCircle2,
  running: Clock3,
  todo: Circle,
};

const stepClass = {
  done: "border-emerald-200 bg-emerald-50 text-emerald-800",
  running: "border-blue-200 bg-blue-50 text-blue-800",
  todo: "border-slate-200 bg-slate-50 text-slate-600",
};

export function CoreWorkflow({ steps }: { steps: WorkflowStep[] }) {
  return (
    <ol className="grid gap-3 lg:grid-cols-4">
      {steps.map((step) => {
        const Icon = stepIcon[step.status];
        return (
          <li key={step.title} className={`rounded-lg border p-4 ${stepClass[step.status]}`}>
            <div className="flex items-center gap-2">
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span className="text-sm font-semibold">{step.title}</span>
            </div>
            <p className="mt-2 text-xs leading-5 text-current/75">{step.description}</p>
          </li>
        );
      })}
    </ol>
  );
}

export function CoreQuickAction({
  href,
  icon,
  title,
  description,
}: {
  href: string;
  icon?: "upload" | "assess" | "report" | "shield";
  title: string;
  description: string;
}) {
  const Icon =
    icon === "upload" ? Upload : icon === "report" ? FileText : icon === "shield" ? ShieldCheck : ArrowRight;

  return (
    <Link
      href={href}
      className="group rounded-lg border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-blue-300 hover:bg-blue-50/40"
    >
      <div className="flex items-start justify-between gap-4">
        <Icon className="mt-0.5 h-5 w-5 text-blue-700" aria-hidden="true" />
        <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-blue-700" />
      </div>
      <h3 className="mt-4 text-sm font-semibold text-slate-950">{title}</h3>
      <p className="mt-2 text-xs leading-5 text-slate-600">{description}</p>
    </Link>
  );
}
