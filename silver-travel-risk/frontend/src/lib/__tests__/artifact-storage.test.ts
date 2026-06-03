import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  ArtifactStorageConfigurationError,
  listReportArtifacts,
  readReportArtifact,
  resolveArtifactStorageConfig,
  saveReportArtifact,
} from "../artifact-storage";

let artifactDir: string;
const previousEnv = { ...process.env };

beforeEach(async () => {
  artifactDir = await mkdtemp(path.join(tmpdir(), "silver-risk-artifact-storage-"));
  process.env.ARTIFACT_STORAGE_PROVIDER = "local";
  process.env.SILVER_ARTIFACT_STORAGE_DIR = artifactDir;
});

afterEach(async () => {
  process.env = { ...previousEnv };
  if (artifactDir) await rm(artifactDir, { recursive: true, force: true });
});

describe("artifact storage provider", () => {
  it("persists local PPTX artifacts, metadata sidecars, and JSON index records", async () => {
    const saved = await saveReportArtifact({
      bytes: new Uint8Array([0x50, 0x4b, 0x03, 0x04]),
      filename: "board export.pptx",
      metadata: {
        artifactFormat: "pptx",
        artifactType: "pptx",
        checksum: "checksum-1",
        contentType: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        createdAt: "2026-06-03T12:00:00.000Z",
        createdBy: "advisor@example.com",
        filename: "board export.pptx",
        pageCount: 30,
        reportId: "phase-4-preview",
        templateId: "silvershield-executive-advisory",
        templateVersion: "v1",
        user: {
          userId: "user-1",
          email: "advisor@example.com",
          role: "user",
          agencyId: "agency-1",
          source: "jwt",
        },
      },
    });

    expect(saved.provider).toBe("local");
    expect(saved.key).toContain("board export.pptx");
    expect(saved.record).toMatchObject({
      artifactType: "pptx",
      filename: "board export.pptx",
      userId: "user-1",
      storageProvider: "local",
      sizeBytes: 4,
    });

    const artifact = await readReportArtifact(saved.key);
    expect(Array.from(artifact.bytes)).toEqual([0x50, 0x4b, 0x03, 0x04]);
    expect(artifact.metadata.createdBy).toBe("advisor@example.com");

    const records = await listReportArtifacts({ userId: "user-1", limit: 5 });
    expect(records).toHaveLength(1);
    expect(records[0].objectKey).toBe(saved.key);
  });

  it("reports missing S3 credentials clearly instead of crashing at module load", () => {
    expect(() =>
      resolveArtifactStorageConfig({
        ARTIFACT_STORAGE_PROVIDER: "s3",
        ARTIFACT_STORAGE_BUCKET: "silver-risk-artifacts",
      } as NodeJS.ProcessEnv)
    ).toThrow(ArtifactStorageConfigurationError);
  });

  it("supports MinIO-compatible configuration with path-style addressing", () => {
    const config = resolveArtifactStorageConfig({
      ARTIFACT_STORAGE_PROVIDER: "minio",
      ARTIFACT_STORAGE_BUCKET: "silver-risk-artifacts",
      ARTIFACT_STORAGE_ENDPOINT: "http://localhost:9000",
      ARTIFACT_STORAGE_ACCESS_KEY_ID: "minio",
      ARTIFACT_STORAGE_SECRET_ACCESS_KEY: "minio-secret",
    } as NodeJS.ProcessEnv);

    expect(config).toMatchObject({
      provider: "minio",
      bucket: "silver-risk-artifacts",
      endpoint: "http://localhost:9000",
      forcePathStyle: true,
    });
  });
});
