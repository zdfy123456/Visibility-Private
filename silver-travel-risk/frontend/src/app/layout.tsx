import type { Metadata } from "next";
import type { Viewport } from "next";
import Link from "next/link";
import { Toaster } from "@/components/ui/sonner";
import { MobileNav } from "@/components/MobileNav";
import "./globals.css";

export const metadata: Metadata = {
  title: "银发行程风险裁判系统",
  description: "AI 驱动的银发旅游行程风险评估平台",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-gray-50 text-foreground antialiased flex flex-col">
        <header className="border-b bg-background shadow-sm sticky top-0 z-50">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-3 sm:px-4 py-3 sm:py-4">
            <Link
              href="/"
              className="text-lg sm:text-xl font-bold tracking-tight hover:text-primary/80 transition-colors shrink-0"
            >
              银发风险裁判
            </Link>
            <nav className="hidden sm:flex items-center gap-4 text-sm text-muted-foreground">
              <Link href="/" className="hover:text-foreground transition-colors">
                上传
              </Link>
              <span className="text-muted-foreground/30">|</span>
              <span className="text-xs">AI 辅助评估，仅供参考</span>
            </nav>
            {/* 移动端菜单按钮由 MobileNav 管理 */}
            <div className="sm:hidden">
              <MobileNav />
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-3 sm:px-4 py-4 sm:py-8 pb-20 sm:pb-8">
          {children}
        </main>
        <footer className="border-t bg-background py-3 sm:py-4 text-center text-xs text-muted-foreground">
          银发行程风险裁判系统 v0.2.0 · AI 辅助评估，人工复核为准
        </footer>
        <Toaster />
      </body>
    </html>
  );
}
