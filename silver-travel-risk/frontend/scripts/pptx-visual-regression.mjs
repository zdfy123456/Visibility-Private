import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const pptxPath = resolve(process.argv[2] || "../outputs/phase4-report-preview.pptx");
const outputDir = resolve(process.argv[3] || "../outputs/pptx-visual-regression");
const baselineDir = process.argv[4]
  ? resolve(process.argv[4])
  : process.env.PPTX_VISUAL_BASELINE_DIR
    ? resolve(process.env.PPTX_VISUAL_BASELINE_DIR)
    : null;
const mode = process.env.PPTX_VISUAL_MODE || (baselineDir ? "strict" : "smoke");

const office = findOfficeBinary();

if (!office) {
  console.log(
    JSON.stringify(
      {
        status: "skipped",
        mode,
        reason: "LibreOffice or soffice was not found via SOFFICE_PATH, PATH, or common Windows install paths.",
        pptxPath,
      },
      null,
      2
    )
  );
  process.exit(0);
}

if (!existsSync(pptxPath)) {
  console.error(`PPTX file not found: ${pptxPath}`);
  process.exit(1);
}

if (mode === "strict" && (!baselineDir || !existsSync(baselineDir))) {
  console.error(
    `PPTX visual strict mode requires a baseline directory. Set PPTX_VISUAL_BASELINE_DIR or pass it as the third argument.`
  );
  process.exit(1);
}

rmSync(outputDir, { recursive: true, force: true });
mkdirSync(outputDir, { recursive: true });

const result = spawnSync(
  office,
  ["--headless", "--convert-to", "png", "--outdir", outputDir, pptxPath],
  { encoding: "utf8", timeout: 120000 }
);

if (result.status !== 0) {
  console.error(
    result.error?.message || result.stderr || result.stdout || "LibreOffice conversion failed."
  );
  process.exit(result.status || 1);
}

const generated = listPng(outputDir);
const report = {
  status: "completed",
  mode,
  pptxPath,
  outputDir,
  generatedCount: generated.length,
  generated: generated.map((file) => ({
    file,
    sha256: sha256(join(outputDir, file)),
  })),
  diff: baselineDir && existsSync(baselineDir) ? diffAgainstBaseline(generated, baselineDir) : null,
};

console.log(JSON.stringify(report, null, 2));

if (mode === "strict" && report.diff && !report.diff.pass) {
  process.exit(1);
}

function findOfficeBinary() {
  if (process.env.SOFFICE_PATH) {
    const probe = spawnSync(process.env.SOFFICE_PATH, ["--version"], { encoding: "utf8" });
    if (probe.status === 0) return process.env.SOFFICE_PATH;
  }

  for (const command of ["soffice", "libreoffice"]) {
    const probe = spawnSync(command, ["--version"], { encoding: "utf8" });
    if (probe.status === 0) return command;
  }

  for (const command of [
    "C:\\Program Files\\LibreOffice\\program\\soffice.exe",
    "C:\\Program Files (x86)\\LibreOffice\\program\\soffice.exe",
  ]) {
    const probe = spawnSync(command, ["--version"], { encoding: "utf8" });
    if (probe.status === 0) return command;
  }

  return null;
}

function listPng(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((file) => extname(file).toLowerCase() === ".png")
    .sort();
}

function sha256(filePath) {
  return createHash("sha256").update(readFileSync(filePath)).digest("hex");
}

function diffAgainstBaseline(files, baseline) {
  const baselineFiles = listPng(baseline);
  const changed = [];
  const missing = [];
  const added = [];

  for (const file of baselineFiles) {
    if (!files.includes(file)) {
      missing.push(file);
    } else if (sha256(join(outputDir, file)) !== sha256(join(baseline, file))) {
      changed.push(file);
    }
  }

  for (const file of files) {
    if (!baselineFiles.includes(file)) added.push(file);
  }

  return {
    baselineDir: baseline,
    changed,
    missing,
    added,
    pass: changed.length === 0 && missing.length === 0 && added.length === 0,
  };
}
