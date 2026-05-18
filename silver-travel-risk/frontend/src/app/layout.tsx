import type { Metadata } from "next";
import Link from "next/link";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: "银发行程风险裁判系统",
  description: "AI 驱动的银发旅游行程风险评估平台",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-gray-50 text-foreground antialiased flex flex-col">
        <header className="border-b bg-background shadow-sm">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
            <Link
              href="/"
              className="text-xl font-bold tracking-tight hover:text-primary/80 transition-colors"
            >
              银发行程风险裁判系统
            </Link>
            <nav className="flex items-center gap-4 text-sm text-muted-foreground">
              <Link href="/" className="hover:text-foreground transition-colors">
                上传
              </Link>
              <span className="text-muted-foreground/30">|</span>
              <span className="text-xs">AI 辅助评估，仅供参考</span>
            </nav>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
        <footer className="border-t bg-background py-4 text-center text-xs text-muted-foreground">
          银发行程风险裁判系统 v0.1.0 · AI 辅助评估，人工复核为准 · Silver Travel Risk Assessment
        </footer>
        <Toaster />
      </body>
    </html>
  );
}
