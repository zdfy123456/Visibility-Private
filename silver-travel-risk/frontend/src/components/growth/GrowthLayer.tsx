"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Landmark,
  Mail,
  Map,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import DataStatusBadge from "@/components/common/DataStatusBadge";

export const growthNav = [
  { href: "/", label: "首页" },
  { href: "/solutions", label: "解决方案" },
  { href: "/scenarios", label: "行业场景" },
  { href: "/insights", label: "洞察报告" },
  { href: "/cases", label: "案例" },
  { href: "/pricing", label: "报价合作" },
  { href: "/book-demo", label: "预约演示" },
];

const iconMap = {
  risk: ShieldCheck,
  benchmark: BarChart3,
  report: FileText,
  policy: Landmark,
  scenario: Map,
  insight: BookOpen,
  client: Building2,
  delivery: ClipboardCheck,
};

type GrowthShellProps = {
  eyebrow?: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
  primaryCta?: string;
  primaryHref?: string;
  secondaryCta?: string;
  secondaryHref?: string;
  visual?: boolean;
};

export function GrowthShell({
  eyebrow = "传播层 · 获客与转化",
  title,
  subtitle,
  children,
  primaryCta = "预约演示",
  primaryHref = "/book-demo",
  secondaryCta = "查看展示层",
  secondaryHref = "/executive-dashboard",
  visual = false,
}: GrowthShellProps) {
  return (
    <div className="mx-auto max-w-7xl space-y-8 text-slate-950">
      <GrowthHero
        eyebrow={eyebrow}
        title={title}
        subtitle={subtitle}
        primaryCta={primaryCta}
        primaryHref={primaryHref}
        secondaryCta={secondaryCta}
        secondaryHref={secondaryHref}
        visual={visual}
      />
      {children}
      <GrowthCTA />
    </div>
  );
}

export function GrowthHero({
  eyebrow,
  title,
  subtitle,
  primaryCta,
  primaryHref,
  secondaryCta,
  secondaryHref,
  visual = false,
}: Omit<GrowthShellProps, "children">) {
  return (
    <section
      className={`relative min-h-[560px] overflow-hidden rounded-lg border border-slate-800 bg-slate-950 shadow-sm ${visual ? "bg-cover bg-center" : ""}`}
      style={visual ? { backgroundImage: "url('/growth-hero.png')" } : undefined}
    >
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(2,6,23,0.92),rgba(2,6,23,0.66)_48%,rgba(2,6,23,0.22))]" />
      <div className="relative z-10 flex min-h-[560px] flex-col justify-between p-6 text-white sm:p-10 xl:p-12">
        <div className="max-w-4xl">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#d6bd7f]">{eyebrow}</p>
          <h1 className="mt-5 max-w-4xl text-4xl font-semibold leading-tight tracking-tight md:text-6xl">
            {title}
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-8 text-slate-200">{subtitle}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild size="lg" className="bg-[#d6bd7f] text-slate-950 hover:bg-[#ecdca7]">
              <Link href={primaryHref || "/book-demo"}>
                {primaryCta}
                <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20">
              <Link href={secondaryHref || "/report-center"}>{secondaryCta}</Link>
            </Button>
          </div>
          <div className="mt-8 grid max-w-3xl gap-3 text-sm text-slate-100 sm:grid-cols-3">
            {["风险识别", "保障缺口", "报告交付"].map((item) => (
              <div key={item} className="flex items-center gap-2 rounded-md border border-white/15 bg-white/10 px-3 py-2 backdrop-blur">
                <CheckCircle2 className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                {item}
              </div>
            ))}
          </div>
        </div>
        <div className="mt-8 grid max-w-5xl gap-3 lg:grid-cols-3">
          {["传播层获客", "展示层演示", "核心层交付"].map((step, index) => (
            <div key={step} className="rounded-md border border-white/15 bg-slate-950/70 px-4 py-3 backdrop-blur">
              <p className="font-mono text-xs text-[#d6bd7f]">0{index + 1}</p>
              <p className="mt-1 text-sm font-semibold">{step}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function GrowthSection({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="py-2">
      <div className="mb-5 max-w-4xl">
        {eyebrow ? <p className="text-xs font-semibold tracking-[0.2em] text-blue-700">{eyebrow}</p> : null}
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">{title}</h2>
        {description ? <p className="mt-3 text-sm leading-7 text-slate-300">{description}</p> : null}
      </div>
      {children}
    </section>
  );
}

export function GrowthCard({
  icon = "risk",
  title,
  description,
  items = [],
  href,
  cta = "了解更多",
}: {
  icon?: keyof typeof iconMap;
  title: string;
  description: string;
  items?: string[];
  href?: string;
  cta?: string;
}) {
  const Icon = iconMap[icon];
  return (
    <article className="rounded-lg border border-slate-200 bg-slate-50 p-5 transition hover:border-blue-300 hover:bg-blue-50/45">
      <Icon className="h-6 w-6 text-blue-700" aria-hidden="true" />
      <h3 className="mt-4 text-lg font-semibold text-slate-950">{title}</h3>
      <p className="mt-2 text-sm leading-7 text-slate-600">{description}</p>
      {items.length ? (
        <ul className="mt-4 space-y-2">
          {items.map((item) => (
            <li key={item} className="flex gap-2 text-sm leading-6 text-slate-700">
              <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      ) : null}
      {href ? (
        <Button asChild variant="outline" size="sm" className="mt-5">
          <Link href={href}>
            {cta}
            <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
      ) : null}
    </article>
  );
}

export function MethodologySection() {
  return (
    <GrowthSection
      eyebrow="方法论"
      title="五维风险模型"
      description="银发护航把银发出行风险拆成体力、医疗、尊严、责任、体验五个维度，既能服务规则评估，也能转化为客户可理解的交付语言。"
    >
      <div className="grid gap-3 md:grid-cols-5">
        {[
          ["体力", "步行、换乘、休息窗口和行动能力约束。"],
          ["医疗", "慢病、急救半径、用药连续性和医疗协作。"],
          ["尊严", "无障碍体验、隐私照护和适老服务质量。"],
          ["责任", "免责边界、证据留存、供应商和运营方责任。"],
          ["体验", "节奏、等待、投诉触发点和服务预期落差。"],
        ].map(([title, body]) => (
          <div key={title} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-lg font-semibold text-slate-950">{title}</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
          </div>
        ))}
      </div>
    </GrowthSection>
  );
}

export function TrustNotice({
  status = "internal_reference",
  text = "当前传播层内容用于说明产品能力、试点路径和交付边界。演示样例、内部参考和待正式发布内容不得包装为真实客户背书或正式研究成果。",
}: {
  status?: "mock" | "internal_reference" | "placeholder" | "legal_review_required";
  text?: string;
}) {
  return (
    <section className="rounded-lg border border-amber-200 bg-amber-50 p-4">
      <div className="flex flex-wrap gap-2">
        <DataStatusBadge status={status} />
        <DataStatusBadge status="legal_review_required" />
      </div>
      <p className="mt-3 text-sm leading-7 text-amber-900">{text}</p>
    </section>
  );
}

export function PricingTierCard({
  name,
  price,
  fit,
  deliverables,
  boundaries,
  highlighted = false,
}: {
  name: string;
  price: string;
  fit: string;
  deliverables: string[];
  boundaries: string[];
  highlighted?: boolean;
}) {
  return (
    <article className={`rounded-lg border p-5 shadow-sm ${highlighted ? "border-blue-300 bg-blue-50" : "border-slate-200 bg-white"}`}>
      <p className="text-sm text-slate-600">{fit}</p>
      <h3 className="mt-2 text-2xl font-semibold text-slate-950">{name}</h3>
      <p className="mt-4 font-mono text-4xl font-semibold text-slate-950">{price}</p>
      <CardList title="交付物" items={deliverables} />
      <CardList title="边界" items={boundaries} tone="text-rose-700" />
      <Button asChild className="mt-5 w-full bg-blue-700 hover:bg-blue-800">
        <Link href="/book-demo">预约报价沟通</Link>
      </Button>
    </article>
  );
}

function CardList({ title, items, tone = "text-slate-700" }: { title: string; items: string[]; tone?: string }) {
  return (
    <div className="mt-5">
      <h4 className="text-sm font-semibold text-slate-950">{title}</h4>
      <ul className="mt-3 space-y-2">
        {items.map((item) => (
          <li key={item} className={`text-sm leading-6 ${tone}`}>· {item}</li>
        ))}
      </ul>
    </div>
  );
}

export function DemoRequestForm() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <form
      className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(true);
      }}
    >
      <div className="grid gap-4 md:grid-cols-2">
        {["姓名", "公司", "职位", "联系方式"].map((label) => (
          <label key={label} className="text-sm font-medium text-slate-700">
            {label}
            <input className="mt-2 h-11 w-full rounded-md border border-slate-300 px-3 text-sm outline-none focus:border-blue-600" required />
          </label>
        ))}
        <label className="text-sm font-medium text-slate-700">
          合作类型
          <select className="mt-2 h-11 w-full rounded-md border border-slate-300 px-3 text-sm outline-none focus:border-blue-600" required>
            {["企业试点", "保险合作", "政府项目", "投资沟通", "其他"].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-medium text-slate-700">
          预计沟通时间
          <input className="mt-2 h-11 w-full rounded-md border border-slate-300 px-3 text-sm outline-none focus:border-blue-600" placeholder="例如：下周二下午" required />
        </label>
      </div>
      <label className="mt-4 block text-sm font-medium text-slate-700">
        关注场景
        <input className="mt-2 h-11 w-full rounded-md border border-slate-300 px-3 text-sm outline-none focus:border-blue-600" placeholder="例如：保险保障缺口、政府试点、企业客户出行风控" />
      </label>
      <label className="mt-4 block text-sm font-medium text-slate-700">
        补充说明
        <textarea className="mt-2 min-h-28 w-full rounded-md border border-slate-300 px-3 py-3 text-sm outline-none focus:border-blue-600" />
      </label>
      <div className="mt-5 flex flex-wrap gap-3">
        <Button type="submit" className="bg-blue-700 hover:bg-blue-800">
          提交预约
        </Button>
        <Button type="button" variant="outline">
          获取样例报告
        </Button>
      </div>
      {submitted ? (
        <div className="mt-4 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm leading-6 text-emerald-800">
          预约信息已在本页完成静态记录演示；当前未连接真实客户关系管理系统、邮件系统或外部服务。
        </div>
      ) : null}
      <p className="mt-4 text-xs leading-5 text-slate-500">
        当前表单仅为前端静态提交状态，不会发送真实邮件，不会写入生产数据库。
      </p>
    </form>
  );
}

export function GrowthCTA() {
  return (
    <section className="rounded-lg border border-slate-800 bg-slate-950 p-6 text-white shadow-sm sm:p-8">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-[#d6bd7f]">下一步</p>
          <h2 className="mt-2 text-2xl font-semibold">把银发出行风险转化为可交付的评估和报告</h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-300">
            从传播层了解问题，从展示层看到能力，再进入核心层完成真实交付流程。
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild className="bg-[#d6bd7f] text-slate-950 hover:bg-[#ecdca7]">
            <Link href="/book-demo">预约产品演示</Link>
          </Button>
          <Button asChild variant="outline" className="border-slate-600 bg-transparent text-white hover:bg-white/10">
            <Link href="/report-center">获取样例报告</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

export function MiniMetric({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <p className="font-mono text-3xl font-semibold text-slate-950">{value}</p>
      <p className="mt-2 text-sm leading-6 text-slate-600">{label}</p>
    </div>
  );
}

export function InsightBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2 py-1 text-xs font-medium text-blue-800">
      <Sparkles className="h-3 w-3" aria-hidden="true" />
      {children}
    </span>
  );
}

export function ContactHint() {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-600">
      <Mail className="mb-3 h-5 w-5 text-blue-700" aria-hidden="true" />
      当前阶段不接真实邮件系统；请通过预约演示页提交静态表单，后续可按确认接入客户关系管理系统或邮件服务。
    </div>
  );
}
