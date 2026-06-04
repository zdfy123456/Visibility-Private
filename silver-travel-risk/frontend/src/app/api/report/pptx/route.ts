import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import PptxGenJS from "pptxgenjs";
import { buildBenchmarking } from "@/lib/benchmark";
import { buildInsuranceLiability } from "@/lib/insurance";
import { sanitizeFilename, saveReportArtifact, type ArtifactActor } from "@/lib/artifact-storage";
import {
  actorLabel,
  getReportActor,
  getReportAuthorizationHeader,
} from "@/lib/report-auth-context";
import {
  generateReportData,
  reportTemplate,
  type GeneratedReportData,
  type ReportPageData,
  type ReportTemplate,
} from "@/lib/report-generator";
import { buildSRIProfile } from "@/lib/sri";
import type { BenchmarkMarket, HeatmapBand, SRIDimensionRank, SRIHeatmapRow } from "@/lib/types";

export const runtime = "nodejs";

interface PptxExportPayload {
  template: ReportTemplate;
  data: GeneratedReportData;
  filename?: string;
  reportId?: string;
}

interface SlideContext {
  payload: PptxExportPayload;
  page: ReportPageData;
}

interface Insight {
  conclusion: string;
  support: string;
  decision: string;
}

const DESIGN_PHILOSOPHY =
  "Intent: quiet boardroom confidence with dense evidence organized into clear decision zones. Signature: a graphite advisory frame with restrained blue and risk-coded accents. Constraint: no decorative hero art, no marketing gradients, no noisy widgets.";

const SLIDE = {
  width: 13.333,
  height: 7.5,
  marginX: 0.52,
  top: 0.42,
  contentTop: 1.64,
  footerY: 7.05,
};

const THEME = {
  font: {
    display: "Aptos Display",
    body: "Aptos",
    mono: "Aptos Mono",
  },
  color: {
    graphite: "111827",
    graphite2: "1F2937",
    slate: "334155",
    muted: "64748B",
    lightText: "CBD5E1",
    hairline: "CBD5E1",
    line: "E2E8F0",
    paper: "FFFFFF",
    panel: "F8FAFC",
    panel2: "F1F5F9",
    blue: "1D4ED8",
    blueDeep: "1E3A8A",
    blueSoft: "DBEAFE",
    teal: "0F766E",
    green: "15803D",
    greenSoft: "DCFCE7",
    amber: "B45309",
    amberSoft: "FEF3C7",
    red: "B91C1C",
    redSoft: "FEE2E2",
    white: "FFFFFF",
  },
};

const SHAPE = {
  rect: "rect",
  line: "line",
  ellipse: "ellipse",
} as const;

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const actor = getReportActor(request);
    return await buildPptxResponse(
      buildPreviewPayload(url.searchParams.get("filename"), url.searchParams.get("reportId")),
      actor,
      getReportAuthorizationHeader(request)
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "PPTX generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const payload = parsePayload(await request.json());
    if (!payload) {
      return NextResponse.json({ error: "Invalid PPT export payload" }, { status: 400 });
    }

    return await buildPptxResponse(
      payload,
      getReportActor(request),
      getReportAuthorizationHeader(request)
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "PPTX generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

async function buildPptxResponse(
  payload: PptxExportPayload,
  actor: ArtifactActor = getDevelopmentActor(),
  authToken?: string | null
) {
  const bytes = await renderPptx(payload);
  const body = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(body).set(bytes);
  const filename = sanitizeFilename(payload.filename || `${payload.template.template_id}.pptx`);
  const checksum = createHash("sha256").update(Buffer.from(bytes)).digest("hex");
  const createdAt = new Date().toISOString();
  const createdBy = actorLabel(actor);
  const artifact = await saveReportArtifact({
    bytes,
    filename,
    metadata: {
      artifactFormat: "pptx",
      artifactType: "pptx",
      checksum,
      contentType: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      createdAt,
      createdBy,
      filename,
      pageCount: payload.data.pages.length,
      reportId: payload.reportId,
      templateId: payload.template.template_id,
      templateVersion: payload.template.version,
      user: actor,
    },
    authToken,
  });

  return new NextResponse(body, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "X-Artifact-Format": "pptx",
      "X-Artifact-Checksum": checksum,
      "X-Artifact-Storage-Strategy": artifact.provider,
      "X-Artifact-Key": artifact.key,
      "X-Artifact-Url": artifact.url,
      "X-Artifact-Path": artifact.path,
      "X-Artifact-Record-Id": artifact.record.id,
      "X-Artifact-Created-At": createdAt,
      "X-Artifact-Created-By": createdBy,
      "X-Artifact-User-Source": actor.source,
      "X-Template-Id": payload.template.template_id,
      "X-Template-Version": payload.template.version,
      "X-Page-Count": String(payload.data.pages.length),
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function parsePayload(value: unknown): PptxExportPayload | null {
  if (!isRecord(value)) return null;

  const template = value.template;
  const data = value.data;
  if (!isRecord(template) || !isRecord(data)) return null;
  if (!Array.isArray(template.pages) || !Array.isArray(data.pages)) return null;
  if (template.pages.length === 0 || data.pages.length === 0) return null;

  return {
    template: template as unknown as ReportTemplate,
    data: data as unknown as GeneratedReportData,
    filename: typeof value.filename === "string" ? value.filename : undefined,
    reportId: typeof value.reportId === "string" ? value.reportId : undefined,
  };
}

function buildPreviewPayload(
  filename?: string | null,
  reportId?: string | null
): PptxExportPayload {
  const dimensionScores = {
    physical: 72,
    medical: 61,
    dignity: 34,
    liability: 58,
    experience: 43,
  };

  const sri = buildSRIProfile({
    riskLevel: "高风险",
    overallScore: 66,
    dimensionScores,
    totalDays: 5,
    dailyTitles: ["产品准入", "高峰转场", "医疗保障", "责任复核", "体验闭环"],
    coverageGapCount: 4,
    reportCount: 12,
  });

  const data = generateReportData(reportTemplate, {
    sri,
    benchmarking: buildBenchmarking({ sortBy: "average_readiness" }),
    insuranceLiability: buildInsuranceLiability({
      riskLevel: sri.risk_level,
      dimensionScores,
      healthTags: ["chronic-condition"],
      maxAltitude: 2600,
      nearestHospitalKm: 18,
      insuranceIncluded: false,
    }),
  });

  return {
    template: reportTemplate,
    data,
    filename:
      filename ||
      `silvershield-executive-advisory-${reportTemplate.version}-${new Date()
        .toISOString()
        .slice(0, 10)}.pptx`,
    reportId: reportId || "phase-4-preview",
  };
}

async function renderPptx(payload: PptxExportPayload): Promise<Uint8Array> {
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";
  pptx.author = "Silver Travel Risk";
  pptx.company = "Silver Travel Risk";
  pptx.subject = "Senior Travel Risk Executive Advisory Report";
  pptx.title = payload.template.name;

  payload.data.pages.forEach((page) => {
    const slide = pptx.addSlide();
    slide.background = { color: THEME.color.paper };
    renderSlide(slide, { payload, page });
  });

  const output = await pptx.write({ outputType: "uint8array", compression: true });
  if (output instanceof Uint8Array) return output;
  if (output instanceof ArrayBuffer) return new Uint8Array(output);
  throw new Error("PPTX renderer returned an unsupported output type");
}

function renderSlide(slide: PptxGenJS.Slide, ctx: SlideContext) {
  if (ctx.page.visualType === "cover" || ctx.page.page === 1) {
    renderCover(slide, ctx);
    return;
  }

  addFrame(slide, ctx);
  addTitleBlock(slide, ctx);
  addDecisionStrip(slide, ctx);

  if (ctx.page.visualType === "executive-summary") {
    renderExecutiveSummary(slide, ctx);
  } else if (ctx.page.visualType === "scorecard") {
    renderScorecard(slide, ctx);
  } else if (ctx.page.visualType === "heatmap") {
    renderHeatmap(slide, ctx);
  } else if (ctx.page.visualType === "benchmark") {
    renderBenchmark(slide, ctx);
  } else if (ctx.page.visualType === "timeline") {
    renderTimeline(slide, ctx);
  } else if (ctx.page.visualType === "matrix") {
    renderMatrix(slide, ctx);
  } else if (ctx.page.visualType === "checklist") {
    renderChecklist(slide, ctx);
  } else if (ctx.page.visualType === "appendix") {
    renderAppendix(slide, ctx);
  } else {
    renderScorecard(slide, ctx);
  }

  addFooter(slide, ctx);
}

function renderCover(slide: PptxGenJS.Slide, ctx: SlideContext) {
  const sri = ctx.payload.data.inputs.sri;
  const insight = splitInsight(ctx.page.keyMessage);

  slide.background = { color: THEME.color.graphite };
  slide.addShape(SHAPE.rect, {
    x: 0,
    y: 0,
    w: SLIDE.width,
    h: SLIDE.height,
    fill: { color: THEME.color.graphite },
    line: { color: THEME.color.graphite },
  });
  slide.addShape(SHAPE.rect, {
    x: 0,
    y: 0,
    w: 0.16,
    h: SLIDE.height,
    fill: { color: THEME.color.blue },
    line: { color: THEME.color.blue },
  });
  slide.addText("SILVERSHIELD", {
    x: 0.72,
    y: 0.56,
    w: 2.2,
    h: 0.18,
    fontFace: THEME.font.body,
    fontSize: 9,
    bold: true,
    color: THEME.color.lightText,
    margin: 0,
  });
  slide.addText("Executive Advisory Report", {
    x: 9.2,
    y: 0.56,
    w: 3.2,
    h: 0.18,
    fontFace: THEME.font.body,
    fontSize: 8,
    color: THEME.color.lightText,
    align: "right",
    margin: 0,
  });

  slide.addText(ctx.payload.template.name, {
    x: 0.72,
    y: 1.38,
    w: 8.1,
    h: 0.52,
    fontFace: THEME.font.display,
    fontSize: 17,
    bold: true,
    color: THEME.color.lightText,
    margin: 0,
    fit: "shrink",
  });
  slide.addText(ctx.page.title, {
    x: 0.72,
    y: 2.02,
    w: 7.55,
    h: 1.05,
    fontFace: THEME.font.display,
    fontSize: 34,
    bold: true,
    color: THEME.color.white,
    margin: 0,
    fit: "shrink",
  });
  slide.addText(insight.conclusion, {
    x: 0.76,
    y: 3.34,
    w: 7.1,
    h: 0.55,
    fontFace: THEME.font.body,
    fontSize: 13,
    color: "E5E7EB",
    margin: 0,
    fit: "shrink",
  });

  addMetricCard(
    slide,
    "SRI",
    String(sri.score),
    "Portfolio posture",
    8.72,
    1.72,
    "0B1220",
    THEME.color.blue
  );
  addMetricCard(
    slide,
    "Risk Level",
    String(sri.risk_level),
    "Management review",
    8.72,
    3.0,
    "151B2D",
    riskColor(String(sri.risk_level))
  );
  addMetricCard(
    slide,
    "Peak Exposure",
    String(sri.portfolio.peak_value),
    sri.portfolio.peak_dimension_label,
    8.72,
    4.28,
    "111827",
    THEME.color.amber
  );

  slide.addShape(SHAPE.rect, {
    x: 0.72,
    y: 5.5,
    w: 7.9,
    h: 0.72,
    fill: { color: "172033", transparency: 8 },
    line: { color: "334155" },
  });
  slide.addText(`Management action: ${insight.decision}`, {
    x: 0.98,
    y: 5.78,
    w: 7.38,
    h: 0.18,
    fontFace: THEME.font.body,
    fontSize: 9.2,
    bold: true,
    color: "E5E7EB",
    margin: 0,
    fit: "shrink",
  });

  slide.addText(
    `Template ${ctx.payload.template.version} · ${ctx.payload.data.pages.length} pages`,
    {
      x: 0.72,
      y: 6.82,
      w: 5.4,
      h: 0.16,
      fontFace: THEME.font.body,
      fontSize: 7,
      color: "94A3B8",
      margin: 0,
    }
  );
  slide.addText(DESIGN_PHILOSOPHY, {
    x: 7.2,
    y: 6.82,
    w: 5.4,
    h: 0.16,
    fontFace: THEME.font.body,
    fontSize: 5.5,
    color: "64748B",
    align: "right",
    margin: 0,
    fit: "shrink",
  });
}

function addFrame(slide: PptxGenJS.Slide, ctx: SlideContext) {
  slide.addShape(SHAPE.rect, {
    x: 0,
    y: 0,
    w: SLIDE.width,
    h: 0.36,
    fill: { color: THEME.color.graphite },
    line: { color: THEME.color.graphite },
  });
  slide.addText("SILVERSHIELD", {
    x: SLIDE.marginX,
    y: 0.11,
    w: 1.75,
    h: 0.12,
    fontFace: THEME.font.body,
    fontSize: 6.8,
    bold: true,
    color: THEME.color.white,
    margin: 0,
  });
  slide.addText(ctx.page.section, {
    x: 8.1,
    y: 0.1,
    w: 4.62,
    h: 0.14,
    fontFace: THEME.font.body,
    fontSize: 6.8,
    color: THEME.color.lightText,
    align: "right",
    margin: 0,
  });
}

function addTitleBlock(slide: PptxGenJS.Slide, ctx: SlideContext) {
  slide.addText(String(ctx.page.page).padStart(2, "0"), {
    x: SLIDE.marginX,
    y: 0.62,
    w: 0.65,
    h: 0.32,
    fontFace: THEME.font.mono,
    fontSize: 14,
    bold: true,
    color: THEME.color.blue,
    margin: 0,
  });
  slide.addText(ctx.page.title, {
    x: 1.25,
    y: 0.54,
    w: 10.95,
    h: 0.38,
    fontFace: THEME.font.display,
    fontSize: 20,
    bold: true,
    color: THEME.color.graphite,
    margin: 0,
    fit: "shrink",
  });
  slide.addText(ctx.page.subtitle, {
    x: 1.25,
    y: 0.98,
    w: 10.95,
    h: 0.22,
    fontFace: THEME.font.body,
    fontSize: 8.6,
    color: THEME.color.muted,
    margin: 0,
    fit: "shrink",
  });
}

function addDecisionStrip(slide: PptxGenJS.Slide, ctx: SlideContext) {
  const insight = splitInsight(ctx.page.keyMessage);
  slide.addShape(SHAPE.rect, {
    x: SLIDE.marginX,
    y: 1.36,
    w: 12.25,
    h: 0.72,
    fill: { color: THEME.color.blueSoft },
    line: { color: "BFDBFE" },
  });
  slide.addShape(SHAPE.rect, {
    x: SLIDE.marginX,
    y: 1.36,
    w: 0.07,
    h: 0.72,
    fill: { color: THEME.color.blue },
    line: { color: THEME.color.blue },
  });
  slide.addText("BOARD MESSAGE", {
    x: 0.78,
    y: 1.58,
    w: 1.35,
    h: 0.12,
    fontFace: THEME.font.body,
    fontSize: 6.4,
    bold: true,
    color: THEME.color.blueDeep,
    margin: 0,
  });
  slide.addText(insight.conclusion, {
    x: 2.15,
    y: 1.49,
    w: 6.95,
    h: 0.28,
    fontFace: THEME.font.body,
    fontSize: 10.6,
    bold: true,
    color: THEME.color.graphite,
    margin: 0,
    fit: "shrink",
  });
  slide.addText(insight.decision, {
    x: 9.3,
    y: 1.5,
    w: 3.05,
    h: 0.24,
    fontFace: THEME.font.body,
    fontSize: 7.8,
    color: THEME.color.slate,
    margin: 0,
    fit: "shrink",
  });
}

function renderExecutiveSummary(slide: PptxGenJS.Slide, ctx: SlideContext) {
  const sri = ctx.payload.data.inputs.sri;
  const drivers = sri.dimension_rank.slice(0, 3);
  const status = sri.score >= 70 ? "HOLD" : sri.score >= 55 ? "CONDITIONAL GO" : "GO";
  const statusColor =
    status === "HOLD"
      ? THEME.color.red
      : status === "CONDITIONAL GO"
        ? THEME.color.amber
        : THEME.color.green;

  addPanel(slide, 0.62, 2.38, 4.25, 3.75, "Decision posture", "Management answer", "F8FAFC");
  slide.addText(status, {
    x: 0.9,
    y: 3.0,
    w: 3.25,
    h: 0.35,
    fontFace: THEME.font.display,
    fontSize: 22,
    bold: true,
    color: statusColor,
    margin: 0,
    fit: "shrink",
  });
  slide.addText(
    "Release is conditioned on closure evidence, accountable ownership, and re-test confirmation.",
    {
      x: 0.9,
      y: 3.58,
      w: 3.45,
      h: 0.65,
      fontFace: THEME.font.body,
      fontSize: 9,
      color: THEME.color.slate,
      margin: 0,
      fit: "shrink",
    }
  );
  addStatusPill(
    slide,
    "Required before launch",
    0.9,
    4.62,
    THEME.color.amber,
    THEME.color.amberSoft
  );

  addPanel(slide, 5.08, 2.38, 7.68, 3.75, "Top risk drivers", "Evidence priority", "FFFFFF");
  drivers.forEach((driver, index) =>
    addDriverCard(slide, driver, index, 5.42, 3.03 + index * 0.84)
  );
  addMiniActions(slide, ctx, 9.6, 3.02);
}

function renderScorecard(slide: PptxGenJS.Slide, ctx: SlideContext) {
  const sri = ctx.payload.data.inputs.sri;
  const ranks = sri.dimension_rank.slice(0, 5);
  const baseline = sri.baseline_segmentation;

  addPanel(slide, 0.62, 2.38, 4.25, 3.75, "SRI scorecard", "Portfolio-level posture", "FFFFFF");
  slide.addText(String(sri.score), {
    x: 0.92,
    y: 2.92,
    w: 1.78,
    h: 0.66,
    fontFace: THEME.font.display,
    fontSize: 42,
    bold: true,
    color: riskColor(String(sri.risk_level)),
    margin: 0,
  });
  slide.addText("/100", {
    x: 2.52,
    y: 3.28,
    w: 0.8,
    h: 0.16,
    fontFace: THEME.font.body,
    fontSize: 9,
    color: THEME.color.muted,
    margin: 0,
  });
  addStatusPill(
    slide,
    String(sri.risk_level),
    0.95,
    3.82,
    riskColor(String(sri.risk_level)),
    riskSoftColor(String(sri.risk_level))
  );
  slide.addText(
    baseline
      ? `${baseline.label}: delta ${signed(baseline.score_delta)} against baseline`
      : "Baseline segmentation pending; use SRI trend as interim signal.",
    {
      x: 0.95,
      y: 4.38,
      w: 3.25,
      h: 0.45,
      fontFace: THEME.font.body,
      fontSize: 8.2,
      color: THEME.color.slate,
      margin: 0,
      fit: "shrink",
    }
  );

  addPanel(
    slide,
    5.08,
    2.38,
    7.68,
    3.75,
    "Dimension dashboard",
    "Relative exposure by management domain",
    "F8FAFC"
  );
  ranks.forEach((rank, index) =>
    addHorizontalBar(
      slide,
      rank.label,
      rank.score,
      5.48,
      3.0 + index * 0.5,
      5.55,
      riskColorByScore(rank.score)
    )
  );
  addInsightBox(slide, "Decision implication", ctx.page.objective, 8.95, 5.08, 3.25, 0.62);
}

function renderHeatmap(slide: PptxGenJS.Slide, ctx: SlideContext) {
  const heatmap = ctx.payload.data.inputs.sri.heatmap;
  const rows = heatmap.rows.slice(0, 5);
  const columns = heatmap.columns.slice(0, 5);

  addPanel(
    slide,
    0.62,
    2.38,
    8.15,
    3.75,
    "Day-level risk heatmap",
    "Risk density by route stage and dimension",
    "FFFFFF"
  );

  columns.forEach((column, index) => {
    slide.addText(column.label, {
      x: 2.22 + index * 1.08,
      y: 2.95,
      w: 0.86,
      h: 0.18,
      fontFace: THEME.font.body,
      fontSize: 6.2,
      bold: true,
      color: THEME.color.muted,
      align: "center",
      margin: 0,
      fit: "shrink",
    });
  });

  rows.forEach((row, rowIndex) => addHeatmapRow(slide, row, rowIndex, columns));
  addLegend(slide, 1.0, 5.78);

  addPanel(
    slide,
    9.04,
    2.38,
    3.72,
    3.75,
    "Heat zone insight",
    "Where leadership attention should concentrate",
    "F8FAFC"
  );
  const peak = ctx.payload.data.inputs.sri.portfolio;
  addInsightBox(
    slide,
    "Peak exposure",
    `${peak.peak_day_title} reaches ${peak.peak_value}/100, led by ${peak.peak_dimension_label}.`,
    9.34,
    3.02,
    3.1,
    0.78
  );
  addInsightBox(
    slide,
    "Control focus",
    `${peak.high_risk_day_count} high-risk day(s) and ${peak.coverage_gap_count} coverage gap(s) require closure evidence.`,
    9.34,
    4.08,
    3.1,
    0.78
  );
}

function renderMatrix(slide: PptxGenJS.Slide, ctx: SlideContext) {
  if (ctx.page.section.includes("Insurance")) {
    renderInsuranceMatrix(slide, ctx);
    return;
  }

  const rows = governanceRows(ctx);
  addPanel(
    slide,
    0.62,
    2.38,
    12.14,
    3.75,
    "Governance evidence matrix",
    "Risk ownership, control evidence and decision gate",
    "FFFFFF"
  );
  addMatrixHeader(slide, 1.0, 2.98, ["Risk domain", "Owner", "Evidence", "Decision gate"]);
  rows.forEach((row, index) => {
    const y = 3.43 + index * 0.58;
    addTableCell(slide, row[0], 1.0, y, 2.3, "F8FAFC", true);
    addTableCell(slide, row[1], 3.42, y, 2.1, "FFFFFF");
    addTableCell(slide, row[2], 5.64, y, 3.22, "FFFFFF");
    addTableCell(slide, row[3], 8.98, y, 2.85, index === 0 ? THEME.color.amberSoft : "F8FAFC");
  });
}

function renderInsuranceMatrix(slide: PptxGenJS.Slide, ctx: SlideContext) {
  const exposures = ctx.payload.data.inputs.insuranceLiability.exposures.slice(0, 4);
  addPanel(
    slide,
    0.62,
    2.38,
    12.14,
    3.75,
    "Insurance exposure matrix",
    "Coverage fit, retained liability and underwriting concern",
    "FFFFFF"
  );
  addMatrixHeader(slide, 1.0, 2.98, ["Exposure", "Severity", "Coverage signal", "Retained action"]);
  exposures.forEach((item, index) => {
    const y = 3.43 + index * 0.58;
    addTableCell(slide, item.title, 1.0, y, 2.55, "F8FAFC", true);
    addSeverityCell(slide, item.severity, 3.68, y, 1.35);
    addTableCell(slide, trimText(item.description, 96), 5.15, y, 3.6, "FFFFFF");
    addTableCell(slide, trimText(item.underwriting_note, 72), 8.88, y, 3.0, "FFFFFF");
  });
}

function renderTimeline(slide: PptxGenJS.Slide, ctx: SlideContext) {
  const rows = ctx.payload.data.inputs.sri.heatmap.rows.slice(0, 5);
  addPanel(
    slide,
    0.62,
    2.38,
    12.14,
    3.75,
    "Exposure timeline",
    "Route sequence with intervention gates",
    "FFFFFF"
  );
  slide.addShape(SHAPE.line, {
    x: 1.22,
    y: 4.18,
    w: 10.65,
    h: 0,
    line: { color: THEME.color.line, width: 2 },
  });
  rows.forEach((row, index) => {
    const x = 1.08 + index * 2.18;
    const color = riskColorByScore(row.max_value);
    slide.addShape(SHAPE.ellipse, {
      x,
      y: 3.95,
      w: 0.48,
      h: 0.48,
      fill: { color },
      line: { color: THEME.color.white, width: 1.2 },
    });
    slide.addText(String(index + 1), {
      x: x + 0.15,
      y: 4.09,
      w: 0.18,
      h: 0.1,
      fontFace: THEME.font.body,
      fontSize: 6.2,
      bold: true,
      color: THEME.color.white,
      margin: 0,
      align: "center",
    });
    slide.addText(trimText(row.title, 42), {
      x: x - 0.35,
      y: 3.02,
      w: 1.25,
      h: 0.38,
      fontFace: THEME.font.body,
      fontSize: 7.2,
      bold: true,
      color: THEME.color.graphite,
      align: "center",
      margin: 0,
      fit: "shrink",
    });
    slide.addText(`${row.max_value}/100`, {
      x: x - 0.28,
      y: 4.68,
      w: 1.05,
      h: 0.14,
      fontFace: THEME.font.mono,
      fontSize: 7.2,
      bold: true,
      color,
      align: "center",
      margin: 0,
    });
    addStatusPill(
      slide,
      index === 0 ? "Gate" : index === rows.length - 1 ? "Close" : "Monitor",
      x - 0.3,
      5.1,
      color,
      riskSoftColorByScore(row.max_value),
      0.98
    );
  });
}

function renderChecklist(slide: PptxGenJS.Slide, ctx: SlideContext) {
  const items = [
    ["Evidence", "Required", "Route risk evidence has named owner and closure artifact."],
    ["Owner", "Open", "Operational owner must confirm senior-specific control readiness."],
    ["Decision", "Pending", "Final approval waits for remediation and re-test result."],
    ["Archive", "Required", "Export artifact metadata should preserve template and checksum."],
  ];
  addPanel(
    slide,
    0.62,
    2.38,
    7.8,
    3.75,
    "Governance control checklist",
    "Closure status before release",
    "FFFFFF"
  );
  items.forEach((item, index) =>
    addChecklistItem(slide, item[0], item[1], item[2], 1.0, 3.02 + index * 0.66)
  );
  addPanel(slide, 8.72, 2.38, 4.04, 3.75, "Required fix plan", "Decision support", "F8FAFC");
  addInsightBox(slide, "Priority", ctx.page.objective, 9.04, 3.05, 3.35, 0.9);
  addInsightBox(
    slide,
    "Audit trail",
    "Keep owner, due date, evidence, and re-test result with each control item.",
    9.04,
    4.35,
    3.35,
    0.9
  );
}

function renderBenchmark(slide: PptxGenJS.Slide, ctx: SlideContext) {
  const markets = ctx.payload.data.inputs.benchmarking.markets.slice(0, 4);
  addPanel(
    slide,
    0.62,
    2.38,
    12.14,
    3.75,
    "Benchmark intelligence",
    "Market readiness and relative operating gap",
    "FFFFFF"
  );
  markets.forEach((market, index) => addBenchmarkRow(slide, market, index, 1.0, 3.0));
  const leader = markets[0];
  if (leader) {
    addInsightBox(
      slide,
      "Benchmark readout",
      `${leader.market} leads the selected market set at ${leader.average_readiness.toFixed(1)}/10; use the gap as a readiness target, not a marketing claim.`,
      8.88,
      5.14,
      3.5,
      0.62
    );
  }
}

function renderAppendix(slide: PptxGenJS.Slide, ctx: SlideContext) {
  addPanel(
    slide,
    0.62,
    2.38,
    12.14,
    3.75,
    "Appendix reference",
    "Assumptions, metadata and data lineage",
    "FFFFFF"
  );
  const blocks = [
    ["Template", `${ctx.payload.template.template_id} · ${ctx.payload.template.version}`],
    [
      "Data lineage",
      "SRI, benchmark, and insurance liability inputs are shared with the preview layer.",
    ],
    [
      "Artifact strategy",
      "Direct download now; object storage metadata and checksum are exposed through response headers.",
    ],
    [
      "Use boundary",
      "Decision-support artifact; rule engine remains the final assessment authority.",
    ],
  ];
  blocks.forEach((block, index) => {
    const x = index % 2 === 0 ? 1.0 : 6.72;
    const y = 3.0 + Math.floor(index / 2) * 1.08;
    addInsightBox(slide, block[0], block[1], x, y, 5.0, 0.78);
  });
}

function addPanel(
  slide: PptxGenJS.Slide,
  x: number,
  y: number,
  w: number,
  h: number,
  title: string,
  subtitle: string,
  fill: string
) {
  slide.addShape(SHAPE.rect, {
    x,
    y,
    w,
    h,
    fill: { color: fill },
    line: { color: THEME.color.line },
  });
  slide.addText(title, {
    x: x + 0.28,
    y: y + 0.24,
    w: w - 0.56,
    h: 0.16,
    fontFace: THEME.font.body,
    fontSize: 8.8,
    bold: true,
    color: THEME.color.graphite,
    margin: 0,
  });
  slide.addText(subtitle, {
    x: x + 0.28,
    y: y + 0.48,
    w: w - 0.56,
    h: 0.14,
    fontFace: THEME.font.body,
    fontSize: 6.7,
    color: THEME.color.muted,
    margin: 0,
    fit: "shrink",
  });
}

function addMetricCard(
  slide: PptxGenJS.Slide,
  label: string,
  value: string,
  note: string,
  x: number,
  y: number,
  fill: string,
  accent: string
) {
  slide.addShape(SHAPE.rect, {
    x,
    y,
    w: 3.55,
    h: 0.96,
    fill: { color: fill },
    line: { color: "334155" },
  });
  slide.addShape(SHAPE.rect, {
    x,
    y,
    w: 0.06,
    h: 0.96,
    fill: { color: accent },
    line: { color: accent },
  });
  slide.addText(label, {
    x: x + 0.22,
    y: y + 0.18,
    w: 1.35,
    h: 0.12,
    fontFace: THEME.font.body,
    fontSize: 6.8,
    bold: true,
    color: "CBD5E1",
    margin: 0,
  });
  slide.addText(value, {
    x: x + 0.22,
    y: y + 0.42,
    w: 1.6,
    h: 0.24,
    fontFace: THEME.font.display,
    fontSize: 14,
    bold: true,
    color: accent,
    margin: 0,
    fit: "shrink",
  });
  slide.addText(note, {
    x: x + 1.9,
    y: y + 0.45,
    w: 1.22,
    h: 0.18,
    fontFace: THEME.font.body,
    fontSize: 6.4,
    color: "94A3B8",
    margin: 0,
    fit: "shrink",
  });
}

function addDriverCard(
  slide: PptxGenJS.Slide,
  driver: SRIDimensionRank,
  index: number,
  x: number,
  y: number
) {
  const color = riskColorByScore(driver.score);
  slide.addShape(SHAPE.rect, {
    x,
    y,
    w: 3.72,
    h: 0.58,
    fill: { color: THEME.color.paper },
    line: { color: THEME.color.line },
  });
  slide.addText(String(index + 1), {
    x: x + 0.16,
    y: y + 0.2,
    w: 0.18,
    h: 0.08,
    fontFace: THEME.font.mono,
    fontSize: 6,
    bold: true,
    color,
    margin: 0,
  });
  slide.addText(driver.label, {
    x: x + 0.48,
    y: y + 0.16,
    w: 1.55,
    h: 0.14,
    fontFace: THEME.font.body,
    fontSize: 7.4,
    bold: true,
    color: THEME.color.graphite,
    margin: 0,
  });
  addBar(slide, x + 2.04, y + 0.2, 1.2, 0.12, driver.score, color);
  slide.addText(String(driver.score), {
    x: x + 3.34,
    y: y + 0.17,
    w: 0.28,
    h: 0.12,
    fontFace: THEME.font.mono,
    fontSize: 6.6,
    bold: true,
    color,
    align: "right",
    margin: 0,
  });
}

function addMiniActions(slide: PptxGenJS.Slide, ctx: SlideContext, x: number, y: number) {
  const actions = ["Close control gaps", "Assign executive owner", "Confirm re-test gate"];
  actions.forEach((action, index) => {
    addStatusPill(
      slide,
      action,
      x,
      y + index * 0.5,
      index === 0 ? THEME.color.amber : THEME.color.blue,
      index === 0 ? THEME.color.amberSoft : THEME.color.blueSoft,
      2.28
    );
  });
  slide.addText(trimText(ctx.page.objective, 130), {
    x,
    y: y + 1.75,
    w: 2.5,
    h: 0.44,
    fontFace: THEME.font.body,
    fontSize: 6.8,
    color: THEME.color.muted,
    margin: 0,
    fit: "shrink",
  });
}

function addHorizontalBar(
  slide: PptxGenJS.Slide,
  label: string,
  value: number,
  x: number,
  y: number,
  width: number,
  color: string
) {
  slide.addText(label, {
    x,
    y,
    w: 1.35,
    h: 0.16,
    fontFace: THEME.font.body,
    fontSize: 7.6,
    bold: true,
    color: THEME.color.graphite,
    margin: 0,
    fit: "shrink",
  });
  addBar(slide, x + 1.55, y + 0.03, width, 0.12, value, color);
  slide.addText(String(value), {
    x: x + 1.55 + width + 0.18,
    y,
    w: 0.32,
    h: 0.12,
    fontFace: THEME.font.mono,
    fontSize: 7,
    bold: true,
    color,
    margin: 0,
  });
}

function addBar(
  slide: PptxGenJS.Slide,
  x: number,
  y: number,
  w: number,
  h: number,
  value: number,
  color: string,
  max = 100
) {
  slide.addShape(SHAPE.rect, {
    x,
    y,
    w,
    h,
    fill: { color: THEME.color.line },
    line: { color: THEME.color.line },
  });
  slide.addShape(SHAPE.rect, {
    x,
    y,
    w: Math.max(0.05, w * Math.min(value / max, 1)),
    h,
    fill: { color },
    line: { color },
  });
}

function addHeatmapRow(
  slide: PptxGenJS.Slide,
  row: SRIHeatmapRow,
  rowIndex: number,
  columns: Array<{ dimension: string; label: string }>
) {
  const y = 3.24 + rowIndex * 0.42;
  slide.addText(trimText(row.title, 30), {
    x: 1.0,
    y: y + 0.04,
    w: 1.05,
    h: 0.12,
    fontFace: THEME.font.body,
    fontSize: 6.1,
    bold: true,
    color: THEME.color.slate,
    margin: 0,
    fit: "shrink",
  });
  columns.forEach((column, index) => {
    const cell = row.cells.find((item) => item.dimension === column.dimension);
    const value = cell?.value ?? 0;
    slide.addShape(SHAPE.rect, {
      x: 2.2 + index * 1.08,
      y,
      w: 0.86,
      h: 0.28,
      fill: { color: heatmapColor(cell?.band, value) },
      line: { color: THEME.color.white, width: 0.6 },
    });
    slide.addText(String(value), {
      x: 2.2 + index * 1.08,
      y: y + 0.09,
      w: 0.86,
      h: 0.08,
      fontFace: THEME.font.mono,
      fontSize: 5.8,
      bold: value >= 65,
      color: value >= 80 ? THEME.color.white : THEME.color.graphite,
      align: "center",
      margin: 0,
    });
  });
}

function addLegend(slide: PptxGenJS.Slide, x: number, y: number) {
  const items: Array<[string, string]> = [
    ["Stable", THEME.color.greenSoft],
    ["Guarded", THEME.color.blueSoft],
    ["Elevated", THEME.color.amberSoft],
    ["Critical", THEME.color.redSoft],
  ];
  items.forEach(([label, color], index) => {
    slide.addShape(SHAPE.rect, {
      x: x + index * 1.15,
      y,
      w: 0.16,
      h: 0.16,
      fill: { color },
      line: { color: THEME.color.line },
    });
    slide.addText(label, {
      x: x + 0.22 + index * 1.15,
      y: y + 0.02,
      w: 0.72,
      h: 0.08,
      fontFace: THEME.font.body,
      fontSize: 5.6,
      color: THEME.color.muted,
      margin: 0,
    });
  });
}

function addMatrixHeader(slide: PptxGenJS.Slide, x: number, y: number, headers: string[]) {
  const widths = [2.3, 2.1, 3.22, 2.85];
  let cursor = x;
  headers.forEach((header, index) => {
    slide.addShape(SHAPE.rect, {
      x: cursor,
      y,
      w: widths[index],
      h: 0.28,
      fill: { color: THEME.color.graphite },
      line: { color: THEME.color.graphite },
    });
    slide.addText(header, {
      x: cursor + 0.1,
      y: y + 0.09,
      w: widths[index] - 0.2,
      h: 0.08,
      fontFace: THEME.font.body,
      fontSize: 5.8,
      bold: true,
      color: THEME.color.white,
      margin: 0,
      fit: "shrink",
    });
    cursor += widths[index] + 0.12;
  });
}

function addTableCell(
  slide: PptxGenJS.Slide,
  text: string,
  x: number,
  y: number,
  w: number,
  fill: string,
  bold = false
) {
  slide.addShape(SHAPE.rect, {
    x,
    y,
    w,
    h: 0.38,
    fill: { color: fill },
    line: { color: THEME.color.line },
  });
  slide.addText(text, {
    x: x + 0.1,
    y: y + 0.12,
    w: w - 0.2,
    h: 0.1,
    fontFace: THEME.font.body,
    fontSize: 5.9,
    bold,
    color: THEME.color.graphite,
    margin: 0,
    fit: "shrink",
  });
}

function addSeverityCell(
  slide: PptxGenJS.Slide,
  severity: string,
  x: number,
  y: number,
  w: number
) {
  const color = riskColor(severity);
  const fill = riskSoftColor(severity);
  slide.addShape(SHAPE.rect, {
    x,
    y,
    w,
    h: 0.38,
    fill: { color: fill },
    line: { color: THEME.color.line },
  });
  slide.addText(severity, {
    x: x + 0.1,
    y: y + 0.12,
    w: w - 0.2,
    h: 0.1,
    fontFace: THEME.font.body,
    fontSize: 6,
    bold: true,
    color,
    margin: 0,
    align: "center",
  });
}

function addBenchmarkRow(
  slide: PptxGenJS.Slide,
  market: BenchmarkMarket,
  index: number,
  x: number,
  yBase: number
) {
  const y = yBase + index * 0.62;
  const color = index === 0 ? THEME.color.teal : THEME.color.blue;
  slide.addText(market.market, {
    x,
    y,
    w: 2.3,
    h: 0.16,
    fontFace: THEME.font.body,
    fontSize: 7,
    bold: index === 0,
    color: THEME.color.graphite,
    margin: 0,
    fit: "shrink",
  });
  addBar(slide, x + 2.6, y + 0.03, 4.2, 0.13, market.average_readiness, color, 10);
  slide.addText(market.average_readiness.toFixed(1), {
    x: x + 6.95,
    y,
    w: 0.35,
    h: 0.12,
    fontFace: THEME.font.mono,
    fontSize: 6.8,
    bold: true,
    color,
    margin: 0,
  });
  if (index === 0)
    addStatusPill(
      slide,
      "Leader",
      x + 7.45,
      y - 0.02,
      THEME.color.teal,
      THEME.color.greenSoft,
      0.7
    );
}

function addChecklistItem(
  slide: PptxGenJS.Slide,
  label: string,
  status: string,
  note: string,
  x: number,
  y: number
) {
  const color =
    status === "Open"
      ? THEME.color.amber
      : status === "Pending"
        ? THEME.color.blue
        : THEME.color.red;
  slide.addShape(SHAPE.rect, {
    x,
    y,
    w: 6.85,
    h: 0.48,
    fill: { color: THEME.color.panel },
    line: { color: THEME.color.line },
  });
  slide.addShape(SHAPE.rect, {
    x,
    y,
    w: 0.06,
    h: 0.48,
    fill: { color },
    line: { color },
  });
  slide.addText(label, {
    x: x + 0.18,
    y: y + 0.14,
    w: 0.92,
    h: 0.12,
    fontFace: THEME.font.body,
    fontSize: 7,
    bold: true,
    color: THEME.color.graphite,
    margin: 0,
  });
  addStatusPill(slide, status, x + 1.22, y + 0.12, color, riskSoftColor(status), 0.78);
  slide.addText(note, {
    x: x + 2.18,
    y: y + 0.14,
    w: 4.28,
    h: 0.12,
    fontFace: THEME.font.body,
    fontSize: 6.2,
    color: THEME.color.slate,
    margin: 0,
    fit: "shrink",
  });
}

function addInsightBox(
  slide: PptxGenJS.Slide,
  label: string,
  text: string,
  x: number,
  y: number,
  w: number,
  h: number
) {
  slide.addShape(SHAPE.rect, {
    x,
    y,
    w,
    h,
    fill: { color: THEME.color.paper },
    line: { color: THEME.color.line },
  });
  slide.addText(label, {
    x: x + 0.16,
    y: y + 0.14,
    w: w - 0.32,
    h: 0.1,
    fontFace: THEME.font.body,
    fontSize: 5.8,
    bold: true,
    color: THEME.color.blueDeep,
    margin: 0,
  });
  slide.addText(trimText(text, 145), {
    x: x + 0.16,
    y: y + 0.34,
    w: w - 0.32,
    h: h - 0.42,
    fontFace: THEME.font.body,
    fontSize: 6.5,
    color: THEME.color.slate,
    margin: 0,
    fit: "shrink",
  });
}

function addStatusPill(
  slide: PptxGenJS.Slide,
  text: string,
  x: number,
  y: number,
  color: string,
  fill: string,
  width = 1.52
) {
  slide.addShape(SHAPE.rect, {
    x,
    y,
    w: width,
    h: 0.22,
    fill: { color: fill },
    line: { color: fill },
  });
  slide.addText(text, {
    x: x + 0.08,
    y: y + 0.065,
    w: width - 0.16,
    h: 0.06,
    fontFace: THEME.font.body,
    fontSize: 5.2,
    bold: true,
    color,
    align: "center",
    margin: 0,
    fit: "shrink",
  });
}

function addFooter(slide: PptxGenJS.Slide, ctx: SlideContext) {
  slide.addShape(SHAPE.line, {
    x: SLIDE.marginX,
    y: 6.78,
    w: 12.25,
    h: 0,
    line: { color: THEME.color.line, width: 0.6 },
  });
  slide.addText(`Page ${String(ctx.page.page).padStart(2, "0")} · ${ctx.page.section}`, {
    x: SLIDE.marginX,
    y: SLIDE.footerY,
    w: 4.2,
    h: 0.1,
    fontFace: THEME.font.body,
    fontSize: 5.8,
    color: THEME.color.muted,
    margin: 0,
  });
  slide.addText(`Template ${ctx.payload.template.version} · ${ctx.payload.template.template_id}`, {
    x: 8.4,
    y: SLIDE.footerY,
    w: 4.35,
    h: 0.1,
    fontFace: THEME.font.body,
    fontSize: 5.5,
    color: "94A3B8",
    align: "right",
    margin: 0,
    fit: "shrink",
  });
}

function governanceRows(ctx: SlideContext): string[][] {
  const ranks = ctx.payload.data.inputs.sri.dimension_rank.slice(0, 3);
  return ranks.map((rank, index) => [
    rank.label,
    index === 0 ? "Executive sponsor" : "Functional owner",
    `${rank.score}/100 exposure with control evidence required`,
    index === 0 ? "Approval gate" : "Monitor gate",
  ]);
}

function splitInsight(text: string): Insight {
  const clauses = text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+|;\s+|,\s+(?=and|with|while|but|so)/i)
    .map((item) => item.trim())
    .filter(Boolean);
  const conclusion = trimText(clauses[0] || text, 150);
  const support = trimText(
    clauses[1] || "Evidence should be read through SRI, benchmark, and insurance exposure.",
    130
  );
  const decision = trimText(
    clauses[2] || "Translate exposure into owner, control, and release gate.",
    120
  );
  return { conclusion, support, decision };
}

function heatmapColor(band: HeatmapBand | undefined, value: number) {
  if (band === "critical" || value >= 80) return "991B1B";
  if (band === "elevated" || value >= 65) return "F97316";
  if (band === "guarded" || value >= 40) return "FDE68A";
  return "BBF7D0";
}

function riskColor(label: string) {
  if (/critical|high|高|不可售|hold|open/i.test(label)) return THEME.color.red;
  if (/medium|amber|中|风险可控|pending|required/i.test(label)) return THEME.color.amber;
  if (/low|green|低|可售|closed/i.test(label)) return THEME.color.green;
  return THEME.color.blue;
}

function riskSoftColor(label: string) {
  if (/critical|high|高|不可售|hold|open/i.test(label)) return THEME.color.redSoft;
  if (/medium|amber|中|风险可控|pending|required/i.test(label)) return THEME.color.amberSoft;
  if (/low|green|低|可售|closed/i.test(label)) return THEME.color.greenSoft;
  return THEME.color.blueSoft;
}

function riskColorByScore(score: number) {
  if (score >= 80) return THEME.color.red;
  if (score >= 65) return THEME.color.amber;
  if (score >= 45) return THEME.color.blue;
  return THEME.color.green;
}

function riskSoftColorByScore(score: number) {
  if (score >= 80) return THEME.color.redSoft;
  if (score >= 65) return THEME.color.amberSoft;
  if (score >= 45) return THEME.color.blueSoft;
  return THEME.color.greenSoft;
}

function signed(value: number) {
  return value > 0 ? `+${value}` : String(value);
}

function trimText(value: string, maxLength: number) {
  if (value.length <= maxLength) return value;
  return `${value.slice(0, maxLength - 1)}…`;
}

function getDevelopmentActor(): ArtifactActor {
  return {
    userId: "development-user",
    email: "development@local",
    role: "anonymous",
    agencyId: null,
    source: "development" as const,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
