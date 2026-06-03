import type { ExportMetadata } from "@/lib/pdf-generator";
import type { GeneratedReportData, ReportTemplate } from "@/lib/report-generator";

export function generatePptDeck(
  template: ReportTemplate,
  data: GeneratedReportData
): ExportMetadata {
  return {
    format: "pptx",
    status: "server-renderer-ready",
    templateId: template.template_id,
    templateVersion: template.version,
    pageCount: data.pages.length,
    renderer: "pptxgenjs-server-route",
    artifactStrategy:
      "POST the template and generated report data to /api/report/pptx to receive a PPTX file.",
    generatedAt: data.generatedAt,
    endpoint: "/api/report/pptx",
    futureIntegration: [
      "Map each ReportPageData item to one pptxgenjs slide through the server route.",
      "Use shared chart data from SRI, benchmark, and insurance models to avoid presentation drift.",
      "Persist generated PPTX artifacts to object storage and keep only metadata, storage key, and checksum in the application database.",
    ],
  };
}
