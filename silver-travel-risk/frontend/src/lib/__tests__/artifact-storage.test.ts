import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { S3Client } from "@aws-sdk/client-s3";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ArtifactStorageConfigurationError,
  listReportArtifacts,
  readReportArtifact,
  resolveArtifactStorageConfig,
  resolveArtifactRepositoryConfig,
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
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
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

  it("can persist metadata through backend repository and mirror the local index", async () => {
    process.env.ARTIFACT_REPOSITORY_PROVIDER = "backend";
    process.env.ARTIFACT_API_BASE_URL = "http://backend.test";
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          data: {
            id: "11111111-1111-4111-8111-111111111111",
            reportId: "report-1",
            agencyId: "agency-1",
            userId: "user-1",
            artifactType: "pptx",
            filename: "backend board.pptx",
            storageProvider: "local",
            bucket: "local-artifacts",
            objectKey: "pptx/2026-06-04/backend-board.pptx",
            downloadUrl: "/api/report/artifacts/pptx/2026-06-04/backend-board.pptx",
            contentType:
              "application/vnd.openxmlformats-officedocument.presentationml.presentation",
            sizeBytes: 4,
            checksum: "checksum-backend",
            metadataJson: {
              createdAt: "2026-06-04T12:00:00.000Z",
              user: { userId: "user-1", agencyId: "agency-1", source: "jwt" },
            },
            createdAt: "2026-06-04T12:00:00.000Z",
            updatedAt: "2026-06-04T12:00:00.000Z",
            generatedBy: { userId: "user-1", agencyId: "agency-1", source: "jwt" },
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );
    vi.stubGlobal("fetch", fetchMock);

    const saved = await saveReportArtifact({
      authToken: "Bearer jwt-token",
      bytes: new Uint8Array([0x50, 0x4b, 0x03, 0x04]),
      filename: "backend board.pptx",
      metadata: {
        artifactFormat: "pptx",
        artifactType: "pptx",
        checksum: "checksum-backend",
        contentType: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        createdAt: "2026-06-04T12:00:00.000Z",
        createdBy: "advisor@example.com",
        filename: "backend board.pptx",
        pageCount: 30,
        reportId: "report-1",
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

    expect(fetchMock).toHaveBeenCalledWith(
      "http://backend.test/api/report-artifacts",
      expect.objectContaining({ method: "POST" })
    );
    expect(saved.record.id).toBe("11111111-1111-4111-8111-111111111111");
    const mirrored = await listReportArtifacts({
      reportId: "report-1",
      userId: "user-1",
      agencyId: "agency-1",
      limit: 5,
    });
    expect(mirrored[0].id).toBe("11111111-1111-4111-8111-111111111111");
    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringContaining("Backend repository list report artifacts failed"),
      expect.stringContaining("Bearer token")
    );
  });

  it("reports missing S3 credentials clearly instead of crashing at module load", () => {
    expect(() =>
      resolveArtifactStorageConfig({
        ARTIFACT_STORAGE_PROVIDER: "s3",
        ARTIFACT_STORAGE_BUCKET: "silver-risk-artifacts",
      } as unknown as NodeJS.ProcessEnv)
    ).toThrow(ArtifactStorageConfigurationError);
  });

  it("supports MinIO-compatible configuration with path-style addressing", () => {
    const config = resolveArtifactStorageConfig({
      ARTIFACT_STORAGE_PROVIDER: "minio",
      ARTIFACT_STORAGE_BUCKET: "silver-risk-artifacts",
      ARTIFACT_STORAGE_ENDPOINT: "http://localhost:9000",
      ARTIFACT_STORAGE_ACCESS_KEY_ID: "minio",
      ARTIFACT_STORAGE_SECRET_ACCESS_KEY: "minio-secret",
    } as unknown as NodeJS.ProcessEnv);

    expect(config).toMatchObject({
      provider: "minio",
      bucket: "silver-risk-artifacts",
      endpoint: "http://localhost:9000",
      forcePathStyle: true,
    });
  });

  it("uploads a small artifact through mocked MinIO-compatible S3 calls", async () => {
    process.env.ARTIFACT_STORAGE_PROVIDER = "minio";
    process.env.ARTIFACT_STORAGE_BUCKET = "silver-risk-artifacts";
    process.env.ARTIFACT_STORAGE_ENDPOINT = "http://localhost:9000";
    process.env.ARTIFACT_STORAGE_ACCESS_KEY_ID = "minio";
    process.env.ARTIFACT_STORAGE_SECRET_ACCESS_KEY = "minio-secret";
    const send = vi.spyOn(S3Client.prototype, "send").mockResolvedValue({} as never);

    const saved = await saveReportArtifact({
      bytes: new Uint8Array([0x50, 0x4b, 0x03, 0x04]),
      filename: "minio board.pptx",
      metadata: {
        artifactFormat: "pptx",
        artifactType: "pptx",
        checksum: "checksum-minio",
        contentType: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        createdAt: "2026-06-04T12:00:00.000Z",
        createdBy: "advisor@example.com",
        filename: "minio board.pptx",
        pageCount: 30,
        reportId: "report-1",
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

    expect(saved.provider).toBe("minio");
    expect(saved.bucket).toBe("silver-risk-artifacts");
    expect(saved.url).toContain("X-Amz-Signature");
    expect(send).toHaveBeenCalledTimes(2);
  });

  it("resolves backend repository configuration explicitly", () => {
    const config = resolveArtifactRepositoryConfig({
      ARTIFACT_REPOSITORY_PROVIDER: "backend",
      ARTIFACT_API_BASE_URL: "http://backend.test/api",
      ARTIFACT_REPOSITORY_FALLBACK: "false",
    } as unknown as NodeJS.ProcessEnv);

    expect(config).toMatchObject({
      provider: "backend",
      baseUrl: "http://backend.test/api",
      fallback: false,
    });
  });
});
