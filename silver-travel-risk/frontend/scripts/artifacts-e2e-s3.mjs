import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const env = process.env;
const strict = env.ARTIFACT_E2E_STRICT === "true";
const provider = (env.ARTIFACT_STORAGE_PROVIDER || env.ARTIFACT_E2E_PROVIDER || "s3").toLowerCase();
const bucket = env.ARTIFACT_STORAGE_BUCKET;
const region = env.ARTIFACT_STORAGE_REGION || "us-east-1";
const endpoint = env.ARTIFACT_STORAGE_ENDPOINT;
const accessKeyId = env.ARTIFACT_STORAGE_ACCESS_KEY_ID;
const secretAccessKey = env.ARTIFACT_STORAGE_SECRET_ACCESS_KEY;
const forcePathStyle = parseBoolean(env.ARTIFACT_STORAGE_FORCE_PATH_STYLE) ?? provider === "minio";
const key = `e2e/artifact-provider-${Date.now()}.txt`;
const body = Buffer.from(`silver-travel-risk artifact e2e ${new Date().toISOString()}\n`, "utf8");

const missing = [
  ["ARTIFACT_STORAGE_BUCKET", bucket],
  ["ARTIFACT_STORAGE_ACCESS_KEY_ID", accessKeyId],
  ["ARTIFACT_STORAGE_SECRET_ACCESS_KEY", secretAccessKey],
].filter(([, value]) => !value);

if (!["s3", "minio"].includes(provider)) {
  finishSkipped(`ARTIFACT_STORAGE_PROVIDER must be s3 or minio, got ${provider}.`);
}

if (missing.length > 0) {
  finishSkipped(`Missing required env vars: ${missing.map(([name]) => name).join(", ")}`);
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

try {
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: "text/plain; charset=utf-8",
    })
  );
  await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
  const downloadUrl = await getSignedUrl(
    client,
    new GetObjectCommand({ Bucket: bucket, Key: key }),
    { expiresIn: 60 }
  );
  console.log(
    JSON.stringify(
      {
        status: "completed",
        provider,
        bucket,
        key,
        sizeBytes: body.byteLength,
        downloadUrlGenerated: Boolean(downloadUrl),
      },
      null,
      2
    )
  );
} finally {
  await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key })).catch((error) => {
    console.error(`Cleanup failed for ${key}: ${error instanceof Error ? error.message : error}`);
  });
}

function finishSkipped(reason) {
  const payload = { status: strict ? "failed" : "skipped", reason };
  console.log(JSON.stringify(payload, null, 2));
  process.exit(strict ? 1 : 0);
}

function parseBoolean(value) {
  if (value == null || value === "") return undefined;
  return ["1", "true", "yes", "on"].includes(value.toLowerCase());
}
