interface MockBadgeProps {
  label?: string;
  testId?: string;
}

export default function MockBadge({ label = "Mock / Placeholder / Internal Reference", testId = "mock-badge" }: MockBadgeProps) {
  return (
    <span
      data-testid={testId}
      className="inline-flex items-center rounded border border-[#b9954b]/40 bg-[#fff8e8] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7a5a1f]"
    >
      {label}
    </span>
  );
}
