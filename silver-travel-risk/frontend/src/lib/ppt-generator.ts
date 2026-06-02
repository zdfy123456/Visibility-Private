import type { ExportMetadata } from "@/lib/pdf-generator";
import type { GeneratedReportData, ReportTemplate } from "@/lib/report-generator";

export function generatePptDeck(
  template: ReportTemplate,
  data: GeneratedReportData
): ExportMetadata {
  return {
    format: "pptx",
    status: "preview-only",
    templateId: template.template_id,
    templateVersion: template.version,
    pageCount: data.pages.length,
    renderer: "ts-structure-preview",
    artifactStrategy: "No PPTX bytes are generated in Phase 4.",
    generatedAt: data.generatedAt,
    futureIntegration: [
      "Map each ReportPageData item to one pptxgenjs slide after visual specifications stabilize.",
      "Use shared chart data from SRI, benchmark, and insurance models to avoid presentation drift.",
      "Persist generated PPTX artifacts to object storage and keep only metadata, storage key, and checksum in the application database.",
    ],
  };
}
