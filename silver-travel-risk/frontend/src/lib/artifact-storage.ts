import { randomUUID } from "node:crypto";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";

export interface ArtifactMetadata {
  artifactFormat: string;
  checksum: string;
  contentType: string;
  createdAt: string;
  createdBy: string;
  filename: string;
  pageCount: number;
  templateId: string;
  templateVersion: string;
}

export interface StoredArtifact {
  key: string;
  url: string;
  path: string;
  metadataPath: string;
  metadata: ArtifactMetadata;
  provider: "local-object-store";
}

export interface SaveArtifactInput {
  bytes: Uint8Array;
  filename: string;
  metadata: ArtifactMetadata;
}

const CONTENT_TYPE = "application/vnd.openxmlformats-officedocument.presentationml.presentation";

export async function saveReportArtifact(input: SaveArtifactInput): Promise<StoredArtifact> {
  const baseDir = getArtifactStorageDir();
  const safeFilename = sanitizeFilename(input.filename);
  const day = input.metadata.createdAt.slice(0, 10);
  const key = path.posix.join("pptx", day, `${randomUUID()}-${safeFilename}`);
  const filePath = resolveArtifactPath(key);
  const metadataPath = `${filePath}.metadata.json`;

  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, Buffer.from(input.bytes));
  await writeFile(metadataPath, `${JSON.stringify(input.metadata, null, 2)}\n`, "utf8");

  return {
    key,
    url: `/api/report/artifacts/${key
      .split("/")
      .map((segment) => encodeURIComponent(segment))
      .join("/")}`,
    path: path.relative(baseDir, filePath),
    metadataPath: path.relative(baseDir, metadataPath),
    metadata: input.metadata,
    provider: "local-object-store",
  };
}

export async function readReportArtifact(key: string) {
  const filePath = resolveArtifactPath(key);
  const metadataPath = `${filePath}.metadata.json`;
  const [bytes, metadataRaw] = await Promise.all([
    readFile(filePath),
    readFile(metadataPath, "utf8"),
  ]);
  const metadata = JSON.parse(metadataRaw) as ArtifactMetadata;

  return {
    bytes,
    metadata,
    contentType: metadata.contentType || CONTENT_TYPE,
  };
}

export async function artifactExists(key: string) {
  try {
    await stat(resolveArtifactPath(key));
    return true;
  } catch {
    return false;
  }
}

export function getArtifactStorageDir() {
  return path.resolve(
    process.env.SILVER_ARTIFACT_STORAGE_DIR ||
      path.join(process.cwd(), "..", "outputs", "artifacts")
  );
}

export function resolveArtifactPath(key: string) {
  const baseDir = getArtifactStorageDir();
  const normalizedKey = key.replace(/\\/g, "/").replace(/^\/+/, "");
  const resolved = path.resolve(baseDir, normalizedKey);

  if (!resolved.startsWith(baseDir)) {
    throw new Error("Invalid artifact key");
  }

  return resolved;
}

export function sanitizeFilename(filename: string) {
  const safe = filename.replace(/[\\/:*?"<>|]+/g, "-").trim();
  const withDefault = safe || "silvershield-report.pptx";
  return withDefault.toLowerCase().endsWith(".pptx") ? withDefault : `${withDefault}.pptx`;
}
