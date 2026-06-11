import type { Metadata } from "next";
import { ExportCenterShell } from "@/components/export/ExportCenterShell";

export const metadata: Metadata = {
  title: "Sales Asset Export Center | Silver Travel Risk",
  description:
    "Generate client-ready documents, pilot materials, whitepaper previews, and authority content from the Silver Travel Risk system.",
};

export default function ExportCenterPage() {
  return <ExportCenterShell />;
}
