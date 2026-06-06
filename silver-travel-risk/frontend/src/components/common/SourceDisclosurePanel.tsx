import DataStatusBadge from "@/components/common/DataStatusBadge";
import ComplianceStatusBadge from "@/components/common/ComplianceStatusBadge";
import type { ComplianceStatus, DataStatus } from "@/lib/data-status";

interface SourceDisclosurePanelProps {
  title: string;
  body: string;
  dataStatuses?: DataStatus[];
  complianceStatuses?: ComplianceStatus[];
  items?: string[];
}

export default function SourceDisclosurePanel({
  title,
  body,
  dataStatuses = [],
  complianceStatuses = [],
  items = [],
}: SourceDisclosurePanelProps) {
  return (
    <section className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-950">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-amber-950">{title}</h2>
          <p className="mt-2 max-w-5xl">{body}</p>
        </div>
        <div className="flex max-w-xl flex-wrap justify-start gap-2 lg:justify-end">
          {dataStatuses.map((status) => (
            <DataStatusBadge key={status} status={status} />
          ))}
          {complianceStatuses.map((status) => (
            <ComplianceStatusBadge key={status} status={status} />
          ))}
        </div>
      </div>
      {items.length > 0 ? (
        <ul className="mt-3 grid gap-2 md:grid-cols-2">
          {items.map((item) => (
            <li key={item} className="rounded-md border border-amber-200 bg-white/60 px-3 py-2">
              {item}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
