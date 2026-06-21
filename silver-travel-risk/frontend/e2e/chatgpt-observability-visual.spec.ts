import { expect, test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

import { mockAuthenticatedSession, setupApiMocks } from "./helpers";

const repoRoot = path.resolve(process.cwd(), "../..");
const screenshotsDir = path.join(repoRoot, "screenshots", "latest");

const routes = [
  { path: "/", file: "home.png" },
  { path: "/solutions", file: "solutions.png" },
  { path: "/executive-dashboard", file: "executive-dashboard.png" },
  { path: "/risk-heatmap", file: "risk-heatmap.png" },
  { path: "/workspace", file: "workspace.png" },
  { path: "/report/demo", file: "report-demo.png" },
  { path: "/client/reports", file: "client-reports.png" },
  { path: "/verify/SS-RJ-2026-R09-0001", file: "verify-SS-RJ-2026-R09-0001.png" },
] as const;

test.describe.configure({ mode: "serial" });

test.describe("ChatGPT project observability visual review", () => {
  test.beforeAll(() => {
    fs.mkdirSync(screenshotsDir, { recursive: true });
  });

  for (const route of routes) {
    test(`captures ${route.path}`, async ({ page }) => {
      await setupApiMocks(page);
      await mockAuthenticatedSession(page);
      await page.setViewportSize({ width: 1440, height: 1000 });
      await page.goto(route.path, { waitUntil: "networkidle" });
      await prepareScreenshotSurface(page);

      await expect(page.locator("body")).toBeVisible();
      await expect(page.getByText("登录").first()).not.toBeVisible();

      await page.screenshot({
        path: path.join(screenshotsDir, route.file),
        fullPage: true,
      });
    });
  }
});

async function prepareScreenshotSurface(page: import("@playwright/test").Page) {
  await page.addStyleTag({
    content: `
      body > header,
      body > footer,
      [data-sonner-toaster],
      [data-radix-popper-content-wrapper],
      nextjs-portal,
      [data-nextjs-toast],
      [data-nextjs-dialog-overlay],
      [data-nextjs-dev-tools-button],
      [data-nextjs-dev-tools-indicator],
      .toaster {
        display: none !important;
        visibility: hidden !important;
        pointer-events: none !important;
      }
    `,
  });
}
