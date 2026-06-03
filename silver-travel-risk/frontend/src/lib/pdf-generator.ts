import type { GeneratedReportData, ReportTemplate } from "@/lib/report-generator";

export interface ExportMetadata {
  format: "pdf" | "pptx";
  status: "preview-only" | "server-renderer-ready";
  templateId: string;
  templateVersion: string;
  pageCount: number;
  renderer: string;
  artifactStrategy: string;
  generatedAt: string;
  futureIntegration: string[];
  endpoint?: string;
}

export function generatePdfReport(
  template: ReportTemplate,
  data: GeneratedReportData
): ExportMetadata {
  return {
    format: "pdf",
    status: "preview-only",
    templateId: template.template_id,
    templateVersion: template.version,
    pageCount: data.pages.length,
    renderer: "ts-structure-preview",
    artifactStrategy: "No PDF bytes are generated on the TypeScript side in Phase 4.",
    generatedAt: data.generatedAt,
    futureIntegration: [
      "Keep backend Pillow PDF as the current production renderer until a server renderer is chosen.",
      "Add a server-side PDF renderer for the 30-page template when layout is finalized.",
      "Persist generated PDF artifacts to object storage and store metadata, storage key, and checksum only.",
    ],
  };
}
