import { randomUUID } from "node:crypto";
import { mkdir, readFile, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export type ArtifactStorageProviderName = "local" | "s3" | "minio";

export interface ArtifactActor {
  userId?: string;
  email?: string;
  name?: string;
  role?: string;
  agencyId?: string | null;
  source: "jwt" | "header-fallback" | "anonymous" | "development";
}

export interface ArtifactMetadata {
  artifactFormat: string;
  artifactType: "pptx" | "slide-png" | "pdf";
  checksum: string;
  contentType: string;
  createdAt: string;
  createdBy: string;
  filename: string;
  pageCount: number;
  reportId?: string;
  templateId: string;
  templateVersion: string;
  user?: ArtifactActor;
}

export interface ArtifactRecord {
  id: string;
  artifactType: ArtifactMetadata["artifactType"];
  reportId?: string;
  userId?: string;
  agencyId?: string | null;
  filename: string;
  storageProvider: ArtifactStorageProviderName;
  bucket?: string;
  objectKey: string;
  publicUrl?: string;
  downloadUrl: string;
  contentType: string;
  sizeBytes: number;
  checksum: string;
  metadataJson: ArtifactMetadata;
  createdAt: string;
  updatedAt: string;
  generatedBy: ArtifactActor;
}

export interface StoredArtifact {
  key: string;
  url: string;
  path: string;
  metadataPath: string;
  metadata: ArtifactMetadata;
  provider: ArtifactStorageProviderName;
  bucket?: string;
  record: ArtifactRecord;
}

export interface SaveArtifactInput {
  bytes: Uint8Array;
  filename: string;
  metadata: ArtifactMetadata;
}

export interface ListArtifactsOptions {
  limit?: number;
  reportId?: string;
  userId?: string;
  includeAnonymous?: boolean;
}

interface PutObjectInput {
  key: string;
  body: Uint8Array;
  contentType: string;
}

interface PutObjectResult {
  bucket?: string;
  publicUrl?: string;
  downloadUrl: string;
  path: string;
}

interface ArtifactStorageProvider {
  readonly name: ArtifactStorageProviderName;
  putObject(input: PutObjectInput): Promise<PutObjectResult>;
  getObject(key: string): Promise<Uint8Array>;
  getObjectUrl(key: string): Promise<string>;
  getSignedDownloadUrl(key: string): Promise<string>;
  deleteObject(key: string): Promise<void>;
}

const CONTENT_TYPE = "application/vnd.openxmlformats-officedocument.presentationml.presentation";
const INDEX_FILE = "artifact-records.json";

export class ArtifactStorageConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ArtifactStorageConfigurationError";
  }
}

export async function saveReportArtifact(input: SaveArtifactInput): Promise<StoredArtifact> {
  const safeFilename = sanitizeFilename(input.filename);
  const createdAt = input.metadata.createdAt;
  const day = createdAt.slice(0, 10);
  const key = path.posix.join("pptx", day, `${randomUUID()}-${safeFilename}`);
  const provider = createArtifactStorageProvider();
  const metadata: ArtifactMetadata = {
    ...input.metadata,
    artifactType: input.metadata.artifactType || "pptx",
    filename: safeFilename,
  };
  const metadataBytes = Buffer.from(`${JSON.stringify(metadata, null, 2)}\n`, "utf8");

  const object = await provider.putObject({
    key,
    body: input.bytes,
    contentType: metadata.contentType || CONTENT_TYPE,
  });
  const metadataObject = await provider.putObject({
    key: `${key}.metadata.json`,
    body: metadataBytes,
    contentType: "application/json; charset=utf-8",
  });

  const record: ArtifactRecord = {
    id: randomUUID(),
    artifactType: metadata.artifactType,
    reportId: metadata.reportId,
    userId: metadata.user?.userId,
    agencyId: metadata.user?.agencyId,
    filename: safeFilename,
    storageProvider: provider.name,
    bucket: object.bucket,
    objectKey: key,
    publicUrl: object.publicUrl,
    downloadUrl: object.downloadUrl,
    contentType: metadata.contentType || CONTENT_TYPE,
    sizeBytes: input.bytes.byteLength,
    checksum: metadata.checksum,
    metadataJson: metadata,
    createdAt,
    updatedAt: createdAt,
    generatedBy: metadata.user || {
      source: "anonymous",
    },
  };

  await saveArtifactRecord(record);

  return {
    key,
    url: object.downloadUrl,
    path: object.path,
    metadataPath: metadataObject.path,
    metadata,
    provider: provider.name,
    bucket: object.bucket,
    record,
  };
}

export async function readReportArtifact(key: string) {
  const provider = createArtifactStorageProvider();
  const [bytes, metadataBytes] = await Promise.all([
    provider.getObject(key),
    provider.getObject(`${key}.metadata.json`),
  ]);
  const metadata = JSON.parse(Buffer.from(metadataBytes).toString("utf8")) as ArtifactMetadata;

  return {
    bytes,
    metadata,
    contentType: metadata.contentType || CONTENT_TYPE,
  };
}

export async function artifactExists(key: string) {
  try {
    const provider = createArtifactStorageProvider();
    await provider.getObject(key);
    return true;
  } catch {
    return false;
  }
}

export async function listReportArtifacts(options: ListArtifactsOptions = {}) {
  const records = await readArtifactRecords();
  const limit = options.limit ?? 10;
  return records
    .filter((record) => {
      if (options.reportId && record.reportId !== options.reportId) return false;
      if (!options.userId) return options.includeAnonymous ?? true;
      return (
        record.userId === options.userId || (!record.userId && (options.includeAnonymous ?? false))
      );
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}

export async function getArtifactRecord(key: string) {
  const records = await readArtifactRecords();
  return records.find((record) => record.objectKey === key) ?? null;
}

export async function saveArtifactRecord(record: ArtifactRecord) {
  const records = await readArtifactRecords();
  const next = [record, ...records.filter((item) => item.objectKey !== record.objectKey)].slice(
    0,
    500
  );
  const indexPath = getArtifactIndexPath();
  await mkdir(path.dirname(indexPath), { recursive: true });
  await writeFile(indexPath, `${JSON.stringify(next, null, 2)}\n`, "utf8");
}

export async function readArtifactRecords(): Promise<ArtifactRecord[]> {
  try {
    const raw = await readFile(getArtifactIndexPath(), "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ArtifactRecord[]) : [];
  } catch {
    return [];
  }
}

export function createArtifactStorageProvider(): ArtifactStorageProvider {
  const config = resolveArtifactStorageConfig();
  if (config.provider === "local") return new LocalArtifactStorageProvider(config);
  return new S3CompatibleArtifactStorageProvider(config);
}

export function resolveArtifactStorageConfig(env: NodeJS.ProcessEnv = process.env) {
  const provider = normalizeProvider(env.ARTIFACT_STORAGE_PROVIDER);
  const bucket = env.ARTIFACT_STORAGE_BUCKET;
  const region = env.ARTIFACT_STORAGE_REGION || "us-east-1";
  const endpoint = env.ARTIFACT_STORAGE_ENDPOINT;
  const accessKeyId = env.ARTIFACT_STORAGE_ACCESS_KEY_ID;
  const secretAccessKey = env.ARTIFACT_STORAGE_SECRET_ACCESS_KEY;
  const publicBaseUrl = env.ARTIFACT_STORAGE_PUBLIC_BASE_URL;
  const forcePathStyle = parseBoolean(env.ARTIFACT_STORAGE_FORCE_PATH_STYLE);

  if (provider === "local") {
    return {
      provider,
      bucket: bucket || "local-artifacts",
      localDir: getArtifactStorageDir(env),
      publicBaseUrl,
    };
  }

  const missing = [
    ["ARTIFACT_STORAGE_BUCKET", bucket],
    ["ARTIFACT_STORAGE_ACCESS_KEY_ID", accessKeyId],
    ["ARTIFACT_STORAGE_SECRET_ACCESS_KEY", secretAccessKey],
  ]
    .filter(([, value]) => !value)
    .map(([name]) => name);

  if (missing.length > 0) {
    throw new ArtifactStorageConfigurationError(
      `${provider.toUpperCase()} artifact storage is missing required env vars: ${missing.join(
        ", "
      )}. Set ARTIFACT_STORAGE_PROVIDER=local for development fallback.`
    );
  }

  return {
    provider,
    bucket: bucket!,
    region,
    endpoint,
    accessKeyId: accessKeyId!,
    secretAccessKey: secretAccessKey!,
    publicBaseUrl,
    forcePathStyle: provider === "minio" ? (forcePathStyle ?? true) : forcePathStyle,
  };
}

export function getArtifactStorageDir(env: NodeJS.ProcessEnv = process.env) {
  return path.resolve(
    env.ARTIFACT_STORAGE_LOCAL_DIR ||
      env.SILVER_ARTIFACT_STORAGE_DIR ||
      path.join(process.cwd(), "..", "outputs", "artifacts")
  );
}

export function getArtifactIndexPath(env: NodeJS.ProcessEnv = process.env) {
  return path.resolve(
    env.ARTIFACT_METADATA_INDEX_PATH || path.join(getArtifactStorageDir(env), INDEX_FILE)
  );
}

export function resolveArtifactPath(key: string, env: NodeJS.ProcessEnv = process.env) {
  const baseDir = getArtifactStorageDir(env);
  const normalizedKey = key.replace(/\\/g, "/").replace(/^\/+/, "");
  const resolved = path.resolve(baseDir, normalizedKey);
  const relative = path.relative(baseDir, resolved);

  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new Error("Invalid artifact key");
  }

  return resolved;
}

export function sanitizeFilename(filename: string) {
  const safe = filename.replace(/[\\/:*?"<>|]+/g, "-").trim();
  const withDefault = safe || "silvershield-report.pptx";
  return withDefault.toLowerCase().endsWith(".pptx") ? withDefault : `${withDefault}.pptx`;
}

function normalizeProvider(value: string | undefined): ArtifactStorageProviderName {
  const provider = (value || "local").toLowerCase();
  if (provider === "s3" || provider === "minio" || provider === "local") return provider;
  throw new ArtifactStorageConfigurationError(
    `Unsupported ARTIFACT_STORAGE_PROVIDER "${value}". Use local, s3, or minio.`
  );
}

function parseBoolean(value: string | undefined) {
  if (value == null || value === "") return undefined;
  return ["1", "true", "yes", "on"].includes(value.toLowerCase());
}

function appendPublicBase(baseUrl: string | undefined, key: string) {
  if (!baseUrl) return undefined;
  return `${baseUrl.replace(/\/+$/, "")}/${key
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/")}`;
}

function artifactRouteUrl(key: string) {
  return `/api/report/artifacts/${key
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/")}`;
}

class LocalArtifactStorageProvider implements ArtifactStorageProvider {
  readonly name = "local" as const;

  constructor(
    private readonly config: {
      localDir: string;
      bucket: string;
      publicBaseUrl?: string;
    }
  ) {}

  async putObject(input: PutObjectInput): Promise<PutObjectResult> {
    const filePath = resolveArtifactPath(input.key);
    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, Buffer.from(input.body));
    const publicUrl = appendPublicBase(this.config.publicBaseUrl, input.key);

    return {
      bucket: this.config.bucket,
      publicUrl,
      downloadUrl: publicUrl || artifactRouteUrl(input.key),
      path: path.relative(this.config.localDir, filePath),
    };
  }

  async getObject(key: string) {
    return readFile(resolveArtifactPath(key));
  }

  async getObjectUrl(key: string) {
    return appendPublicBase(this.config.publicBaseUrl, key) || artifactRouteUrl(key);
  }

  async getSignedDownloadUrl(key: string) {
    return this.getObjectUrl(key);
  }

  async deleteObject(key: string) {
    const filePath = resolveArtifactPath(key);
    await stat(filePath);
    await unlink(filePath);
  }
}

class S3CompatibleArtifactStorageProvider implements ArtifactStorageProvider {
  readonly name: ArtifactStorageProviderName;
  private readonly client: S3Client;

  constructor(
    private readonly config: {
      provider: "s3" | "minio";
      bucket: string;
      region: string;
      endpoint?: string;
      accessKeyId: string;
      secretAccessKey: string;
      publicBaseUrl?: string;
      forcePathStyle?: boolean;
    }
  ) {
    this.name = config.provider;
    this.client = new S3Client({
      region: config.region,
      endpoint: config.endpoint,
      forcePathStyle: config.forcePathStyle,
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
    });
  }

  async putObject(input: PutObjectInput): Promise<PutObjectResult> {
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.config.bucket,
        Key: input.key,
        Body: Buffer.from(input.body),
        ContentType: input.contentType,
      })
    );

    const publicUrl = appendPublicBase(this.config.publicBaseUrl, input.key);
    return {
      bucket: this.config.bucket,
      publicUrl,
      downloadUrl: publicUrl || (await this.getSignedDownloadUrl(input.key)),
      path: input.key,
    };
  }

  async getObject(key: string) {
    const object = await this.client.send(
      new GetObjectCommand({
        Bucket: this.config.bucket,
        Key: key,
      })
    );
    const bytes = await object.Body?.transformToByteArray();
    if (!bytes) throw new Error(`Artifact object is empty: ${key}`);
    return bytes;
  }

  async getObjectUrl(key: string) {
    return appendPublicBase(this.config.publicBaseUrl, key) || this.getSignedDownloadUrl(key);
  }

  async getSignedDownloadUrl(key: string) {
    return getSignedUrl(
      this.client,
      new GetObjectCommand({
        Bucket: this.config.bucket,
        Key: key,
      }),
      { expiresIn: 60 * 15 }
    );
  }

  async deleteObject(key: string) {
    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.config.bucket,
        Key: key,
      })
    );
  }
}
