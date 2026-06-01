"use client";

import { FormEvent, ReactNode, useEffect, useState } from "react";
import { LogIn, LogOut, ShieldCheck, UserPlus } from "lucide-react";
import { apiClient, type AuthUser } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface AuthGateProps {
  children: ReactNode;
}

type AuthMode = "login" | "register";

export default function AuthGate({ children }: AuthGateProps) {
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;

    const restoreSession = async () => {
      const session = apiClient.getSession();
      if (!session) {
        if (mounted) setReady(true);
        return;
      }

      const result = await apiClient.me();
      if (!mounted) return;
      setUser(result.success && result.data ? result.data : null);
      setReady(true);
    };

    void restoreSession();

    return () => {
      mounted = false;
    };
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const credentials = { email: email.trim().toLowerCase(), password };
    const result =
      mode === "login"
        ? await apiClient.login(credentials)
        : await apiClient.register(credentials);

    setLoading(false);
    if (!result.success || !result.data) {
      setError(result.error || "认证失败");
      return;
    }

    setUser(result.data.user);
    setPassword("");
  };

  const logout = () => {
    apiClient.logout();
    setUser(null);
    setMode("login");
    setPassword("");
    setError(null);
  };

  if (!ready) return null;

  if (user) {
    return (
      <div className="min-h-screen bg-background">
        <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">{user.email}</p>
                <p className="text-xs text-muted-foreground">已启用受保护访问</p>
              </div>
            </div>
            <Button type="button" variant="outline" size="sm" className="h-11" onClick={logout}>
              <LogOut className="mr-2 h-4 w-4" aria-hidden="true" />
              退出
            </Button>
          </div>
        </header>
        {children}
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-background px-4 py-10">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-md items-center">
        <Card className="w-full overflow-hidden rounded-lg border-border/80 shadow-lg">
          <CardHeader className="border-b bg-muted/40">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            </div>
            <CardTitle className="text-xl">银发风险裁判</CardTitle>
            <CardDescription>请先登录后上传行程、生成报告或查看实时状态。</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="mb-5 grid grid-cols-2 rounded-md border bg-muted/30 p-1">
              <Button
                type="button"
                variant={mode === "login" ? "default" : "ghost"}
                size="sm"
                onClick={() => {
                  setMode("login");
                  setError(null);
                }}
              >
                <LogIn className="mr-2 h-4 w-4" aria-hidden="true" />
                登录
              </Button>
              <Button
                type="button"
                variant={mode === "register" ? "default" : "ghost"}
                size="sm"
                onClick={() => {
                  setMode("register");
                  setError(null);
                }}
              >
                <UserPlus className="mr-2 h-4 w-4" aria-hidden="true" />
                注册
              </Button>
            </div>

            <form className="space-y-4" onSubmit={submit}>
              <label className="block space-y-2 text-sm font-medium">
                <span>邮箱</span>
                <input
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none ring-offset-background transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </label>

              <label className="block space-y-2 text-sm font-medium">
                <span>密码</span>
                <input
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none ring-offset-background transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  type="password"
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  minLength={8}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
              </label>

              {error ? (
                <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {error}
                </div>
              ) : null}

              <Button type="submit" className="w-full" disabled={loading}>
                {mode === "login" ? (
                  <LogIn className="mr-2 h-4 w-4" aria-hidden="true" />
                ) : (
                  <UserPlus className="mr-2 h-4 w-4" aria-hidden="true" />
                )}
                {loading ? "处理中..." : mode === "login" ? "登录并继续" : "注册并继续"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
