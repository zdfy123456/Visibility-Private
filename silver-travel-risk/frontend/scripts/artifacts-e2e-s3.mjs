import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

loadLocalEnvFiles();

const env = process.env;
const strict = parseBoolean(env.ARTIFACT_E2E_STRICT) === true;
const enabled = parseBoolean(env.ARTIFACT_E2E_ENABLED) === true;
const provider = (env.ARTIFACT_STORAGE_PROVIDER || "").toLowerCase();
const bucket = env.ARTIFACT_STORAGE_BUCKET;
const region = env.ARTIFACT_STORAGE_REGION || "us-east-1";
const endpoint = env.ARTIFACT_STORAGE_ENDPOINT;
const accessKeyId = env.ARTIFACT_STORAGE_ACCESS_KEY_ID;
const secretAccessKey = env.ARTIFACT_STORAGE_SECRET_ACCESS_KEY;
const forcePathStyle = parseBoolean(env.ARTIFACT_STORAGE_FORCE_PATH_STYLE) ?? provider === "minio";
const publicBaseUrl = env.ARTIFACT_STORAGE_PUBLIC_BASE_URL;
const objectPrefix = normalizePrefix(env.ARTIFACT_E2E_OBJECT_PREFIX || "e2e");
const cleanup = parseBoolean(env.ARTIFACT_E2E_CLEANUP) ?? true;
const contentType = "text/plain; charset=utf-8";
const body = Buffer.from(`silver-travel-risk artifact e2e ${new Date().toISOString()}\n`, "utf8");
const checksumSha256 = createHash("sha256").update(body).digest("hex");
const key = `${objectPrefix}artifact-provider-${Date.now()}.txt`;

if (!enabled) {
  finishSkipped(
    "Set ARTIFACT_E2E_ENABLED=true to run real S3/MinIO E2E. Local MinIO smoke is available via npm run artifacts:e2e:minio:local.",
    requiredEnvStatus()
  );
}

const missing = requiredEnvStatus().filter((item) => item.required && !item.present);
if (missing.length > 0) {
  finishSkipped(`Missing required env vars: ${missing.map((item) => item.name).join(", ")}`, requiredEnvStatus());
}

if (!["s3", "minio"].includes(provider)) {
  finishSkipped(`ARTIFACT_STORAGE_PROVIDER must be s3 or minio, got ${provider || "<empty>"}.`, requiredEnvStatus());
}

const client = new S3Client({
  region,
  endpoint,
  forcePathStyle,
  credentials: {
    accessKeyId,
    secretAccessKey,
  },
});

let uploaded = false;
let cleanupConfirmed = false;

try {
  await runStep(
    "putObject",
    () =>
      client.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: key,
          Body: body,
          ContentType: contentType,
          Metadata: {
            "silver-risk-e2e-checksum-sha256": checksumSha256,
          },
        })
      ),
    "upload"
  );
  uploaded = true;

  const head = await runStep(
    "headObject",
    () => client.send(new HeadObjectCommand({ Bucket: bucket, Key: key })),
    "head"
  );
  assertEqual("objectKey", key, key);
  assertEqual("contentType", normalizeContentType(head.ContentType), normalizeContentType(contentType));
  assertEqual("sizeBytes", Number(head.ContentLength), body.byteLength);

  const getObject = await runStep(
    "getObject",
    () => client.send(new GetObjectCommand({ Bucket: bucket, Key: key })),
    "download"
  );
  const downloaded = Buffer.from(await getObject.Body.transformToByteArray());
  assertEqual("checksumSha256", createHash("sha256").update(downloaded).digest("hex"), checksumSha256);

  const signedUrl = await runStep(
    "signedUrl",
    () =>
      getSignedUrl(client, new GetObjectCommand({ Bucket: bucket, Key: key }), {
        expiresIn: 60,
      }),
    "signed-url"
  );
  if (!signedUrl) throw new Error("Signed URL generation returned an empty URL.");

  const publicUrl = publicBaseUrl ? `${publicBaseUrl.replace(/\/+$/, "")}/${key}` : null;

  if (cleanup) {
    await cleanupObject();
  }

  console.log(
    JSON.stringify(
      {
        status: "completed",
        provider,
        bucket,
        endpointConfigured: Boolean(endpoint),
        forcePathStyle,
        key,
        objectPrefix,
        contentType,
        sizeBytes: body.byteLength,
        checksumSha256,
        signedUrlGenerated: Boolean(signedUrl),
        publicUrlGenerated: Boolean(publicUrl),
        cleanup,
        cleanupConfirmed,
      },
      null,
      2
    )
  );
} catch (error) {
  console.error(
    JSON.stringify(
      {
        status: "failed",
        provider,
        bucket,
        endpointConfigured: Boolean(endpoint),
        forcePathStyle,
        key,
        uploaded,
        cleanup,
        error: sanitizeError(error),
      },
      null,
      2
    )
  );
  if (uploaded && cleanup) await cleanupObject().catch(() => {});
  process.exit(1);
}

async function cleanupObject() {
  await runStep(
    "deleteObject",
    () => client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key })),
    "cleanup"
  );
  try {
    await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
    throw new Error("Object still exists after DeleteObject.");
  } catch (error) {
    const status = error?.$metadata?.httpStatusCode;
    const name = error?.name || error?.Code || error?.code;
    if (status === 404 || name === "NotFound" || name === "NoSuchKey") {
      cleanupConfirmed = true;
      return;
    }
    throw error;
  }
}

async function runStep(step, fn, category) {
  try {
    return await fn();
  } catch (error) {
    error.e2eStep = step;
    error.e2eCategory = classifyError(error, category);
    throw error;
  }
}

function requiredEnvStatus() {
  return [
    { name: "ARTIFACT_E2E_ENABLED", required: true, present: enabled },
    { name: "ARTIFACT_STORAGE_PROVIDER", required: true, present: Boolean(provider) },
    { name: "ARTIFACT_STORAGE_BUCKET", required: true, present: Boolean(bucket) },
    { name: "ARTIFACT_STORAGE_REGION", required: false, present: Boolean(env.ARTIFACT_STORAGE_REGION) },
    {
      name: "ARTIFACT_STORAGE_ENDPOINT",
      required: provider === "minio",
      present: Boolean(endpoint),
    },
    {
      name: "ARTIFACT_STORAGE_ACCESS_KEY_ID",
      required: true,
      present: Boolean(accessKeyId),
    },
    {
      name: "ARTIFACT_STORAGE_SECRET_ACCESS_KEY",
      required: true,
      present: Boolean(secretAccessKey),
    },
    {
      name: "ARTIFACT_STORAGE_FORCE_PATH_STYLE",
      required: false,
      present: Boolean(env.ARTIFACT_STORAGE_FORCE_PATH_STYLE),
    },
    {
      name: "ARTIFACT_STORAGE_PUBLIC_BASE_URL",
      required: false,
      present: Boolean(publicBaseUrl),
    },
    {
      name: "ARTIFACT_E2E_OBJECT_PREFIX",
      required: false,
      present: Boolean(env.ARTIFACT_E2E_OBJECT_PREFIX),
    },
    { name: "ARTIFACT_E2E_CLEANUP", required: false, present: Boolean(env.ARTIFACT_E2E_CLEANUP) },
  ];
}

function finishSkipped(reason, envStatus = []) {
  const payload = { status: strict ? "failed" : "skipped", reason, env: envStatus };
  console.log(JSON.stringify(payload, null, 2));
  process.exit(strict ? 1 : 0);
}

function assertEqual(field, actual, expected) {
  if (actual !== expected) {
    throw new Error(`${field} mismatch: expected ${expected}, got ${actual}`);
  }
}

function classifyError(error, category) {
  const status = error?.$metadata?.httpStatusCode;
  const name = error?.name || error?.Code || error?.code || "";
  const message = String(error?.message || "");

  if (name === "InvalidAccessKeyId" || name === "SignatureDoesNotMatch" || status === 403) {
    return "credentials_or_permission";
  }
  if (name === "NoSuchBucket" || status === 404) return "bucket_not_found";
  if (name === "AuthorizationHeaderMalformed") return "region";
  if (/ENOTFOUND|ECONNREFUSED|ETIMEDOUT|fetch failed|network/i.test(message)) return "network_or_endpoint";
  if (/path.?style|virtual host/i.test(message)) return "force_path_style";
  if (category === "signed-url") return "signed_url";
  if (category === "cleanup") return "cleanup";
  return category;
}

function sanitizeError(error) {
  return {
    step: error?.e2eStep || "unknown",
    category: error?.e2eCategory || classifyError(error, "unknown"),
    name: error?.name || error?.Code || error?.code || "Error",
    message: String(error?.message || error),
    httpStatusCode: error?.$metadata?.httpStatusCode,
  };
}

function normalizeContentType(value) {
  return String(value || "").split(";")[0].trim().toLowerCase();
}

function normalizePrefix(value) {
  const clean = value.replace(/^\/+/, "").replace(/\/+$/, "");
  return clean ? `${clean}/` : "";
}

function parseBoolean(value) {
  if (value == null || value === "") return undefined;
  return ["1", "true", "yes", "on"].includes(value.toLowerCase());
}

function loadLocalEnvFiles() {
  const scriptDir = dirname(fileURLToPath(import.meta.url));
  const frontendDir = resolve(scriptDir, "..");
  const projectDir = resolve(frontendDir, "..");
  for (const filePath of [join(projectDir, ".env.local"), join(frontendDir, ".env.local")]) {
    loadEnvFile(filePath);
  }
}

function loadEnvFile(filePath) {
  if (!existsSync(filePath)) return;
  for (const line of readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const equals = trimmed.indexOf("=");
    if (equals <= 0) continue;
    const key = trimmed.slice(0, equals).trim();
    const rawValue = trimmed.slice(equals + 1).trim();
    if (process.env[key] != null) continue;
    process.env[key] = unquote(rawValue);
  }
}

function unquote(value) {
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }
  return value;
}
