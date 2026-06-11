import type { AuthorityLang } from "./authorityData";

interface MockBadgeProps {
  lang: AuthorityLang;
  label?: string;
  testId?: string;
}

export default function MockBadge({ lang, label, testId = "authority-mock-badge" }: MockBadgeProps) {
  return (
    <span
      data-testid={testId}
      className="inline-flex min-h-7 items-center rounded border border-[#d6bd7f]/45 bg-[#201a10] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#f1d99a]"
    >
      {label ?? (lang === "en" ? "Mock Data / Placeholder Output" : "演示数据 / 占位内容")}
    </span>
  );
}
