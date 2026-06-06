import { ShieldAlert } from "lucide-react";
import { COMPLIANCE_STATUS_META, type ComplianceStatus } from "@/lib/data-status";

interface ComplianceStatusBadgeProps {
  status: ComplianceStatus;
  size?: "sm" | "md";
}

export default function ComplianceStatusBadge({
  status,
  size = "sm",
}: ComplianceStatusBadgeProps) {
  const meta = COMPLIANCE_STATUS_META[status];
  const sizeClass = size === "md" ? "px-2.5 py-1 text-xs" : "px-2 py-0.5 text-[11px]";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border font-medium ${sizeClass} ${meta.className}`}
      title={`${meta.label}：${meta.description}`}
    >
      <ShieldAlert className="h-3 w-3" aria-hidden="true" />
      {meta.label}
    </span>
  );
}
