import { spawnSync } from "node:child_process";

const result = spawnSync(
  "npx",
  ["playwright", "test", "e2e/three-layer-product-design-screenshots.spec.ts"],
  {
    env: {
      ...process.env,
      THREE_LAYER_SCREENSHOT_ARCHIVE: "true",
    },
    stdio: "inherit",
    shell: process.platform === "win32",
  }
);

if (result.error) {
  console.error(result.error);
}

process.exit(result.status ?? 1);
