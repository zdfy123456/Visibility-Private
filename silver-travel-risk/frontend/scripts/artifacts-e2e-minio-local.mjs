import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const frontendDir = resolve(scriptDir, "..");
const projectDir = resolve(frontendDir, "..");
const composeFile = join(projectDir, "docker-compose.test.yml");

const docker = process.platform === "win32" ? "docker.exe" : "docker";
const bucket = process.env.ARTIFACT_STORAGE_BUCKET || "silver-risk-artifacts-e2e";
const port = process.env.TEST_MINIO_PORT || "59000";
const rootUser = process.env.MINIO_ROOT_USER || "minioadmin";
const rootPassword = process.env.MINIO_ROOT_PASSWORD || "minioadmin";
const keepMinio = process.env.ARTIFACT_E2E_KEEP_MINIO === "true";
let failure = null;

const composeEnv = {
  ...process.env,
  TEST_MINIO_PORT: port,
  MINIO_ROOT_USER: rootUser,
  MINIO_ROOT_PASSWORD: rootPassword,
  ARTIFACT_STORAGE_BUCKET: bucket,
};

try {
  run(docker, ["compose", "-f", composeFile, "up", "-d", "minio-test"], {
    cwd: projectDir,
    env: composeEnv,
  });
  run(docker, ["compose", "-f", composeFile, "run", "--rm", "minio-create-bucket"], {
    cwd: projectDir,
    env: composeEnv,
  });

  run(process.execPath, [join(scriptDir, "artifacts-e2e-s3.mjs")], {
    cwd: frontendDir,
    env: {
      ...process.env,
      ARTIFACT_STORAGE_PROVIDER: "minio",
      ARTIFACT_STORAGE_BUCKET: bucket,
      ARTIFACT_STORAGE_REGION: process.env.ARTIFACT_STORAGE_REGION || "us-east-1",
      ARTIFACT_STORAGE_ENDPOINT: `http://127.0.0.1:${port}`,
      ARTIFACT_STORAGE_ACCESS_KEY_ID: rootUser,
      ARTIFACT_STORAGE_SECRET_ACCESS_KEY: rootPassword,
      ARTIFACT_STORAGE_FORCE_PATH_STYLE: "true",
      ARTIFACT_E2E_ENABLED: "true",
      ARTIFACT_E2E_CLEANUP: "true",
      ARTIFACT_E2E_STRICT: "true",
    },
  });
} catch (error) {
  failure = error;
} finally {
  if (!keepMinio) {
    spawnSync(docker, ["compose", "-f", composeFile, "rm", "-sf", "minio-create-bucket", "minio-test"], {
      cwd: projectDir,
      env: composeEnv,
      stdio: "inherit",
    });
  }
}

if (failure) {
  console.error(failure instanceof Error ? failure.message : failure);
  process.exit(process.exitCode || 1);
}

function run(command, args, options) {
  const result = spawnSync(command, args, {
    ...options,
    stdio: "inherit",
  });
  if (result.status !== 0) {
    process.exitCode = result.status ?? 1;
    throw new Error(`${command} ${args.join(" ")} failed with exit code ${process.exitCode}`);
  }
}
