import type { Metadata } from "next";
import type { Viewport } from "next";
import Link from "next/link";
import { BarChart3, BriefcaseBusiness, CalendarCheck, FileText, Home, Layers, Map, Newspaper } from "lucide-react";
import { Toaster } from "@/components/ui/sonner";
import { MobileNav } from "@/components/MobileNav";
import "./globals.css";

export const metadata: Metadata = {
  title: "银发护航 · 银发出行风险智能平台",
  description: "银发出行风险智能平台",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#070b12",
};

const prototypeNav = [
  { href: "/", label: "首页", icon: Home },
  { href: "/solutions", label: "解决方案", icon: Layers },
  { href: "/scenarios", label: "行业场景", icon: Map },
  { href: "/insights", label: "洞察报告", icon: Newspaper },
  { href: "/cases", label: "案例", icon: BriefcaseBusiness },
  { href: "/pricing", label: "报价合作", icon: FileText },
  { href: "/book-demo", label: "预约演示", icon: CalendarCheck },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="flex min-h-screen flex-col bg-[#07111f] text-foreground antialiased">
        <header className="sticky top-0 z-50 border-b border-slate-800 bg-[#07111f]/95 shadow-sm backdrop-blur">
          <div className="mx-auto flex max-w-[1760px] items-center justify-between gap-4 px-3 py-3 sm:px-6">
            <Link
              href="/"
              className="shrink-0 text-left transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
            >
              <span className="block font-mono text-[11px] font-semibold tracking-[0.24em] text-[#d6bd7f]">
                银发护航
              </span>
              <span className="block text-sm font-semibold tracking-tight text-white sm:text-base">
                银发出行风险智能平台
              </span>
            </Link>
            <nav className="hidden max-w-full items-center gap-1 overflow-x-auto lg:flex">
              {prototypeNav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded border border-transparent px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-white/10 hover:bg-white/[0.06] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 active:translate-y-px"
                >
                  <item.icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {item.label}
                </Link>
              ))}
              <Link
                href="/executive-dashboard"
                className="ml-1 inline-flex min-h-9 items-center rounded border border-white/10 px-3 py-2 text-xs font-medium text-slate-400 transition hover:bg-white/[0.06] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 active:translate-y-px"
              >
                展示中心
              </Link>
              <Link
                href="/workspace"
                className="inline-flex min-h-9 items-center gap-1.5 rounded border border-[#d6bd7f]/40 px-3 py-2 text-xs font-medium text-[#d6bd7f] transition hover:bg-[#d6bd7f]/10 hover:text-[#f1dfa8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 active:translate-y-px"
              >
                <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
                核心工作台
              </Link>
            </nav>
            <div className="lg:hidden">
              <MobileNav />
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1760px] flex-1 px-3 py-4 pb-20 sm:px-6 sm:py-8 sm:pb-8">
          {children}
        </main>
        <footer className="border-t border-slate-800 bg-[#07111f] py-3 text-center text-xs text-slate-500 sm:py-4">
          银发护航 v0.3 演示系统 · AI 辅助风险识别，最终结论需人工复核
        </footer>
        <Toaster />
      </body>
    </html>
  );
}
