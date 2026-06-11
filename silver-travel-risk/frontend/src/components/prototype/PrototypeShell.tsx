import Link from "next/link";
import type { ReactNode } from "react";
import { Activity, BarChart3, FileText, Flame, Landmark, Shield, Siren } from "lucide-react";

const navItems = [
  { href: "/executive-dashboard", label: "Executive", icon: Activity },
  { href: "/sri-scorecard", label: "SRI", icon: BarChart3 },
  { href: "/risk-heatmap", label: "Heatmap", icon: Flame },
  { href: "/benchmark", label: "Benchmark", icon: BarChart3 },
  { href: "/insurance", label: "Insurance", icon: Shield },
  { href: "/government", label: "Governance", icon: Landmark },
  { href: "/emergency-response", label: "Emergency", icon: Siren },
  { href: "/report", label: "Report", icon: FileText },
];

interface PrototypeShellProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  conclusion: string;
  children: ReactNode;
  rightRail?: ReactNode;
  disclosure?: ReactNode;
}

export default function PrototypeShell({
  eyebrow,
  title,
  subtitle,
  conclusion,
  children,
  rightRail,
  disclosure,
}: PrototypeShellProps) {
  return (
    <div className="relative -mx-3 -my-4 min-h-[calc(100dvh-120px)] overflow-hidden bg-[#070b12] px-3 py-4 text-slate-100 sm:-mx-6 sm:-my-8 sm:px-6 sm:py-6">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.05)_1px,transparent_1px)] bg-[size:32px_32px]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(circle_at_top_left,rgba(8,145,178,0.16),transparent_34%),radial-gradient(circle_at_top_right,rgba(214,189,127,0.18),transparent_32%)]" />
      <div className="relative mx-auto w-full max-w-[1760px]">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-slate-500">SILVERSHIELD</p>
            <h1 className="mt-1 text-lg font-semibold tracking-tight text-white">Senior Mobility Risk Intelligence Platform</h1>
          </div>
          <nav className="flex max-w-full gap-1 overflow-x-auto rounded border border-white/10 bg-white/[0.03] p-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex min-h-9 items-center gap-1.5 rounded px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 active:translate-y-px"
              >
                <item.icon className="h-3.5 w-3.5" aria-hidden="true" />
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <section className="grid gap-4 border-b border-white/10 pb-6 xl:grid-cols-[minmax(0,1.2fr)_440px]">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.24em] text-[#d6bd7f]">{eyebrow}</p>
            <h2 className="mt-3 max-w-6xl text-4xl font-semibold leading-tight tracking-tight text-white xl:text-5xl 2xl:text-6xl">
              {title}
            </h2>
            <p className="mt-4 max-w-5xl text-sm leading-7 text-slate-300">{subtitle}</p>
            {disclosure ? <div className="mt-4">{disclosure}</div> : null}
          </div>
          <aside className="rounded-lg border border-[#d6bd7f]/30 bg-[linear-gradient(145deg,rgba(214,189,127,0.16),rgba(15,23,42,0.68))] p-5 shadow-2xl shadow-black/20">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#d6bd7f]">Management conclusion</p>
            <p className="mt-3 text-base leading-7 text-slate-50">{conclusion}</p>
            {rightRail ? <div className="mt-4 border-t border-[#d6bd7f]/20 pt-4">{rightRail}</div> : null}
          </aside>
        </section>

        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}
