import { copyFileSync, existsSync, mkdirSync, statSync } from "node:fs";
import { basename, resolve } from "node:path";

const frontendRoot = resolve(__dirname, "..");
const projectRoot = resolve(frontendRoot, "..");
const repoRoot = resolve(projectRoot, "..");
const projectOutputs = resolve(projectRoot, "outputs");
const rootOutputs = resolve(repoRoot, "outputs");
const pdfTarget = resolve(rootOutputs, "pdf");
const pptxTarget = resolve(rootOutputs, "pptx");

const pdfFiles = [
  "silvershield-board-decision-sample.pdf",
  "silvershield-sales-closing-sample.pdf",
  "silvershield-operations-playbook-sample.pdf",
  "silvershield-evidence-pack-sample.pdf",
];

const pptxFiles = [
  "silvershield-board-decision-sample.pptx",
  "silvershield-sales-closing-sample.pptx",
  "silvershield-operations-playbook-sample.pptx",
  "silvershield-evidence-pack-sample.pptx",
];

mkdirSync(pdfTarget, { recursive: true });
mkdirSync(pptxTarget, { recursive: true });

const copied = [
  ...pdfFiles.map((fileName) => copyArtifact(fileName, pdfTarget)),
  ...pptxFiles.map((fileName) => copyArtifact(fileName, pptxTarget)),
];

console.log("ChatGPT observability report exports:");
for (const item of copied) {
  console.log(`- ${item.target} (${item.size} bytes)`);
}

function copyArtifact(fileName: string, targetDir: string) {
  const source = newestExisting([
    resolve(projectOutputs, fileName),
    resolve(rootOutputs, fileName),
  ]);

  if (!source) {
    throw new Error(`Missing report sample: ${fileName}. Run the existing delivery artifact export chain first.`);
  }

  const target = resolve(targetDir, basename(fileName));
  copyFileSync(source, target);
  return { source, target, size: statSync(target).size };
}

function newestExisting(paths: string[]) {
  const existing = paths.filter((item) => existsSync(item));
  if (existing.length === 0) return null;
  return existing.sort((left, right) => statSync(right).mtimeMs - statSync(left).mtimeMs)[0];
}
