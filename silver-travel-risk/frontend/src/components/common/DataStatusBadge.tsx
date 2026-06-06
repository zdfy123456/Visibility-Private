import { Info } from "lucide-react";
import { DATA_STATUS_META, type DataStatus } from "@/lib/data-status";

interface DataStatusBadgeProps {
  status: DataStatus;
  size?: "sm" | "md";
  showIcon?: boolean;
}

export default function DataStatusBadge({
  status,
  size = "sm",
  showIcon = true,
}: DataStatusBadgeProps) {
  const meta = DATA_STATUS_META[status];
  const sizeClass = size === "md" ? "px-2.5 py-1 text-xs" : "px-2 py-0.5 text-[11px]";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border font-medium ${sizeClass} ${meta.className}`}
      title={`${meta.label}：${meta.description} ${meta.deliveryUse}`}
    >
      {showIcon ? <Info className="h-3 w-3" aria-hidden="true" /> : null}
      {meta.label}
    </span>
  );
}
