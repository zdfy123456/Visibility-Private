import Link from "next/link";
import type { ReactNode } from "react";
import type { AuthorityLang, AuthorityPageMeta, LocalizedText } from "./authorityData";
import { getText } from "./authorityData";
import AuthorityDisclaimer from "./AuthorityDisclaimer";
import AuthorityLanguageToggle from "./AuthorityLanguageToggle";
import MockBadge from "./MockBadge";

interface AuthorityMatrixShellProps {
  currentPage: AuthorityPageMeta;
  pages: AuthorityPageMeta[];
  lang: AuthorityLang;
  onLangChange: (lang: AuthorityLang) => void;
  disclaimer: LocalizedText;
  children: ReactNode;
}

export default function AuthorityMatrixShell({
  currentPage,
  pages,
  lang,
  onLangChange,
  disclaimer,
  children,
}: AuthorityMatrixShellProps) {
  return (
    <div
      data-testid="authority-shell"
      className="relative -mx-3 -my-4 min-h-[calc(100dvh-120px)] overflow-hidden bg-[#070b12] text-white sm:-mx-6 sm:-my-8"
    >
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.055)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.045)_1px,transparent_1px)] bg-[size:32px_32px]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(circle_at_top_left,rgba(8,145,178,0.14),transparent_34%),radial-gradient(circle_at_top_right,rgba(214,189,127,0.18),transparent_32%)]" />
      <div className="relative border-b border-[#d6bd7f]/25 bg-[#070b12]/90 px-5 py-4 backdrop-blur">
        <div className="mx-auto flex max-w-[1520px] flex-wrap items-center justify-between gap-4">
          <div>
            <p data-testid="authority-module-label" className="font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-[#d6bd7f]">
              AI Authority Matrix
            </p>
            <h1 data-testid="authority-page-title" className="mt-1 text-xl font-semibold text-white">
              {getText(currentPage.title, lang)}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <MockBadge lang={lang} label={lang === "en" ? "Prototype Only" : "原型阶段"} />
            <AuthorityLanguageToggle lang={lang} onChange={onLangChange} />
          </div>
        </div>
        <nav
          aria-label="AI Authority Matrix"
          className="mx-auto mt-4 flex max-w-[1520px] gap-2 overflow-x-auto pb-1"
        >
          {pages.map((page) => (
            <Link
              key={page.id}
              href={page.href}
              data-testid="authority-nav-link"
              className={`shrink-0 rounded border px-3 py-2 text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f1d99a] active:translate-y-px ${
                page.id === currentPage.id
                  ? "border-[#d6bd7f] bg-[#d6bd7f] text-[#070b12]"
                  : "border-white/10 bg-white/[0.04] text-slate-300 hover:border-[#d6bd7f]/50 hover:text-white"
              }`}
            >
              {getText(page.title, lang)}
            </Link>
          ))}
        </nav>
      </div>
      <main className="relative mx-auto grid max-w-[1520px] gap-8 px-5 py-8 sm:py-10">{children}</main>
      <div className="relative">
        <AuthorityDisclaimer disclaimer={disclaimer} lang={lang} />
      </div>
    </div>
  );
}
