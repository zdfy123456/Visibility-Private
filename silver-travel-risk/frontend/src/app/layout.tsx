import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "银发行程风险裁判系统",
  description: "AI 驱动的银发旅游行程风险评估平台",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
        <header className="border-b bg-white shadow-sm">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
            <h1 className="text-xl font-bold tracking-tight">
              银发行程风险裁判系统
            </h1>
            <span className="text-sm text-gray-500">Silver Travel Risk Assessment</span>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
