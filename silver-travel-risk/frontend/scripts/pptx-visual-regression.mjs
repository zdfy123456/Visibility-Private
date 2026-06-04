import { createHash } from "node:crypto";
import {
  copyFileSync,
  existsSync,
  mkdtempSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { extname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { spawn, spawnSync } from "node:child_process";

const mode = normalizeMode(process.env.PPTX_VISUAL_MODE || "smoke");
const pptxPath = resolve(process.env.PPTX_VISUAL_INPUT || process.argv[2] || "../outputs/phase4-report-preview.pptx");
const outputDir = resolve(process.env.PPTX_VISUAL_OUTPUT_DIR || process.argv[3] || "../outputs/pptx-visual-regression");
const baselineDir = resolve(
  process.env.PPTX_VISUAL_BASELINE_DIR || process.argv[4] || "../outputs/pptx-visual-baseline"
);
const diffDir = resolve(process.env.PPTX_VISUAL_DIFF_DIR || "../outputs/pptx-visual-diff");
const threshold = parseThreshold(process.env.PPTX_VISUAL_THRESHOLD);
const office = findOfficeBinary();

if (!office) {
  const payload = {
    status: mode === "smoke" ? "skipped" : "failed",
    mode,
    reason: "LibreOffice or soffice was not found.",
    installHints: installHints(),
    pptxPath,
    outputDir,
    baselineDir,
    diffDir,
  };
  console.log(JSON.stringify(payload, null, 2));
  process.exit(mode === "smoke" ? 0 : 1);
}

if (!existsSync(pptxPath)) {
  console.error(`PPTX file not found: ${pptxPath}`);
  process.exit(1);
}

if (mode === "strict" && !hasPngBaseline(baselineDir)) {
  console.error(
    JSON.stringify(
      {
        status: "failed",
        mode,
        reason: "PPTX visual strict mode requires an existing PNG baseline. Run PPTX_VISUAL_MODE=baseline npm run visual:pptx first.",
        soffice: office,
        pptxPath,
        outputDir,
        baselineDir,
        diffDir,
      },
      null,
      2
    )
  );
  process.exit(1);
}

rmSync(outputDir, { recursive: true, force: true });
mkdirSync(outputDir, { recursive: true });
if (mode === "strict") rmSync(diffDir, { recursive: true, force: true });

const officeProfileDir = mkdtempSync(join(tmpdir(), "silver-risk-soffice-"));
const result = await runOfficeConversion(office, [
    "--headless",
    "--nologo",
    "--nodefault",
    "--nofirststartwizard",
    "--nolockcheck",
    `-env:UserInstallation=${pathToFileURL(officeProfileDir).href}`,
    "--convert-to",
    "png",
    "--outdir",
    outputDir,
    pptxPath,
  ]);
rmSync(officeProfileDir, { recursive: true, force: true });

if (result.status !== 0) {
  console.error(
    result.error?.message || result.stderr || result.stdout || "LibreOffice conversion failed."
  );
  process.exit(result.status || 1);
}

const generated = listPng(outputDir);
if (generated.length === 0) {
  console.error(`LibreOffice conversion completed but no PNG files were generated in ${outputDir}.`);
  process.exit(1);
}

let baseline = null;
if (mode === "baseline") {
  rmSync(baselineDir, { recursive: true, force: true });
  mkdirSync(baselineDir, { recursive: true });
  for (const file of generated) {
    copyFileSync(join(outputDir, file), join(baselineDir, file));
  }
  baseline = {
    created: true,
    baselineDir,
    fileCount: generated.length,
    note: "Baseline mode intentionally replaces the PNG baseline with the current render output.",
  };
}

let diff = null;
if (mode === "strict") {
  diff = diffAgainstBaseline(generated, baselineDir);
  mkdirSync(diffDir, { recursive: true });
  writeFileSync(join(diffDir, "pptx-visual-diff.json"), JSON.stringify(diff, null, 2));
}

const report = {
  status: mode === "strict" && diff && !diff.pass ? "failed" : "completed",
  mode,
  soffice: office,
  pptxPath,
  outputDir,
  baselineDir,
  diffDir,
  threshold,
  generatedCount: generated.length,
  generated: generated.map((file) => ({
    file,
    sha256: sha256(join(outputDir, file)),
  })),
  baseline,
  diff,
};

console.log(JSON.stringify(report, null, 2));

if (report.status === "failed") {
  process.exit(1);
}

function findOfficeBinary() {
  for (const envName of ["SOFFICE_PATH", "SOFFICE_BIN"]) {
    const candidate = process.env[envName];
    if (candidate && works(candidate)) return candidate;
  }

  for (const candidate of [
    "C:\\Program Files\\LibreOffice\\program\\soffice.com",
    "C:\\Program Files\\LibreOffice\\program\\soffice.exe",
    "C:\\Program Files (x86)\\LibreOffice\\program\\soffice.com",
    "C:\\Program Files (x86)\\LibreOffice\\program\\soffice.exe",
    "/Applications/LibreOffice.app/Contents/MacOS/soffice",
    "soffice.com",
    "soffice",
    "libreoffice",
  ]) {
    if (works(candidate)) return candidate;
  }

  return null;
}

function works(command) {
  const probe = spawnSync(command, ["--version"], { encoding: "utf8" });
  return probe.status === 0;
}

function runOfficeConversion(command, args) {
  const timeoutMs = 120000;
  return new Promise((resolveResult) => {
    const child = spawn(command, args, {
      windowsHide: true,
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    let settled = false;

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    child.on("error", (error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolveResult({ status: 1, stdout, stderr, error });
    });
    child.on("close", (status) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolveResult({ status: status ?? 0, stdout, stderr });
    });

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      killProcessTree(child.pid);
      resolveResult({
        status: 1,
        stdout,
        stderr,
        error: new Error(`LibreOffice conversion timed out after ${timeoutMs}ms.`),
      });
    }, timeoutMs);
  });
}

function killProcessTree(pid) {
  if (!pid) return;
  if (process.platform === "win32") {
    spawnSync("taskkill", ["/PID", String(pid), "/T", "/F"], { stdio: "ignore" });
    return;
  }
  try {
    process.kill(pid, "SIGKILL");
  } catch {
    // Process already exited.
  }
}

function listPng(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((file) => extname(file).toLowerCase() === ".png")
    .sort();
}

function hasPngBaseline(dir) {
  return existsSync(dir) && listPng(dir).length > 0;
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
      continue;
    }
    const ratio = byteDiffRatio(join(outputDir, file), join(baseline, file));
    if (ratio > threshold) {
      changed.push({
        file,
        byteDiffRatio: ratio,
        currentSha256: sha256(join(outputDir, file)),
        baselineSha256: sha256(join(baseline, file)),
      });
      mkdirSync(join(diffDir, "current"), { recursive: true });
      mkdirSync(join(diffDir, "baseline"), { recursive: true });
      copyFileSync(join(outputDir, file), join(diffDir, "current", file));
      copyFileSync(join(baseline, file), join(diffDir, "baseline", file));
    }
  }

  for (const file of files) {
    if (!baselineFiles.includes(file)) added.push(file);
  }

  return {
    baselineDir: baseline,
    outputDir,
    diffDir,
    threshold,
    changed,
    missing,
    added,
    pass: changed.length === 0 && missing.length === 0 && added.length === 0,
    note: "Diff uses deterministic PNG byte comparison. Keep baseline generation on the same OS/LibreOffice/font stack as CI to reduce font noise.",
  };
}

function byteDiffRatio(currentPath, baselinePath) {
  const current = readFileSync(currentPath);
  const baseline = readFileSync(baselinePath);
  const maxLength = Math.max(current.length, baseline.length);
  if (maxLength === 0) return 0;
  let diff = Math.abs(current.length - baseline.length);
  const minLength = Math.min(current.length, baseline.length);
  for (let index = 0; index < minLength; index += 1) {
    if (current[index] !== baseline[index]) diff += 1;
  }
  return diff / maxLength;
}

function normalizeMode(value) {
  if (["smoke", "baseline", "strict"].includes(value)) return value;
  console.error(`Invalid PPTX_VISUAL_MODE: ${value}. Use smoke, baseline, or strict.`);
  process.exit(1);
}

function parseThreshold(value) {
  if (value == null || value === "") return 0;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0 || parsed > 1) {
    console.error("PPTX_VISUAL_THRESHOLD must be a number between 0 and 1.");
    process.exit(1);
  }
  return parsed;
}

function installHints() {
  return {
    windows: [
      "Run an elevated PowerShell and install: winget install TheDocumentFoundation.LibreOffice",
      "Or install manually, then set SOFFICE_PATH=C:\\Program Files\\LibreOffice\\program\\soffice.exe",
    ],
    macos: ["brew install --cask libreoffice"],
    ubuntu: ["sudo apt-get update", "sudo apt-get install -y libreoffice"],
  };
}
