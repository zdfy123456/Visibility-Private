import { expect, test, type Browser, type BrowserContextOptions, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const screenshotsDir = path.join(process.cwd(), "screenshots");

const desktopContext: BrowserContextOptions = {
  viewport: { width: 1920, height: 1080 },
};

test.describe.configure({ mode: "serial" });

test.describe("Phase 5 P1 screenshot review", () => {
  test.beforeAll(() => {
    fs.mkdirSync(screenshotsDir, { recursive: true });
  });

  test("/government policy reference table - desktop", async ({ browser }, testInfo) => {
    await withPhase5Page(browser, testInfo.project.use.baseURL, async (page) => {
      await page.goto("/government", { waitUntil: "networkidle" });
      await prepareScreenshotSurface(page);
      const section = page.locator("section").filter({
        has: page.getByRole("heading", { name: "政策法规与监管依据" }),
      });

      await expect(section).toBeVisible();
      await expect(section.getByText("《积极应对人口老龄化国家战略》")).toBeVisible();
      await expect(section.getByText("Japan Long-Term Care Insurance System")).toBeVisible();
      await expect(section.getByText("Travel Insurance / Medical Evacuation Policy Practice")).toBeVisible();
      await expect(section.getByText("政策适配结论")).toBeVisible();
      await expect(section.getByText("政府监管")).toBeVisible();
      await section.scrollIntoViewIfNeeded();

      // 验收点：桌面端白皮书风格政策法规表、5 条政策引用、政策适配结论和监管框架说明可见。
      await section.screenshot({ path: screenshotPath("government") });
    });
  });

  test("/benchmark multi-year history matrix - desktop", async ({ browser }, testInfo) => {
    await withPhase5Page(browser, testInfo.project.use.baseURL, async (page) => {
      await page.goto("/benchmark", { waitUntil: "networkidle" });
      await prepareScreenshotSurface(page);
      const section = page.locator("section").filter({
        has: page.getByRole("heading", { name: "3-5 年国家多指标历史矩阵" }),
      });

      await expect(section).toBeVisible();
      for (const market of ["China", "Japan", "Singapore", "Korea", "Thailand", "Malaysia"]) {
        await expect(section.getByText(market).first()).toBeVisible();
      }
      for (const year of ["2021", "2022", "2023", "2024", "2025"]) {
        await expect(section.getByText(year).first()).toBeVisible();
      }
      await expect(section.getByText("Senior Travel Readiness Index").first()).toBeVisible();
      await expect(section.getByText("Insurance Coverage Adequacy").first()).toBeVisible();
      await expect(section.getByText("Medical Evacuation Readiness").first()).toBeVisible();
      await expect(section.getByText("China: 市场规模大")).toBeVisible();
      await expect(section.getByText("Singapore: 监管清晰度和医疗可及性高")).toBeVisible();
      await section.scrollIntoViewIfNeeded();

      // 验收点：桌面端 6 国、2021-2025、多指标矩阵和趋势说明可见。
      await section.screenshot({ path: screenshotPath("benchmark") });
    });
  });

  test("/insurance expanded case panel - desktop", async ({ browser }, testInfo) => {
    await withPhase5Page(browser, testInfo.project.use.baseURL, async (page) => {
      await page.goto("/insurance", { waitUntil: "networkidle" });
      await prepareScreenshotSurface(page);

      const matrixSection = page.locator("section").filter({
        has: page.getByRole("heading", { name: "承保风险矩阵" }),
      });
      const caseCard = matrixSection.locator("article").filter({
        hasText: "Pre-existing Condition",
      });

      await expect(matrixSection).toBeVisible();
      await expect(caseCard).toBeVisible();
      await expect(caseCard.getByText("High")).toBeVisible();
      await matrixSection.scrollIntoViewIfNeeded();
      await caseCard.hover();
      await caseCard.focus();

      await expect(caseCard.getByText("典型案例")).toBeVisible();
      await expect(caseCard.getByText("承保影响")).toBeVisible();
      await expect(caseCard.getByText("建议动作")).toBeVisible();
      await expect(caseCard.getByText(/可能导致拒赔/)).toBeVisible();

      // 验收点：桌面端承保风险矩阵、风险等级、案例模块、承保影响和建议动作可见。
      await matrixSection.screenshot({ path: screenshotPath("insurance") });
    });
  });
});

async function withPhase5Page(
  browser: Browser,
  baseURL: unknown,
  run: (page: Page) => Promise<void>
) {
  const context = await browser.newContext({
    baseURL: String(baseURL ?? process.env.E2E_BASE_URL ?? "http://localhost:3000"),
    ...desktopContext,
  });
  const page = await context.newPage();

  try {
    await run(page);
  } finally {
    await context.close();
  }
}

async function prepareScreenshotSurface(page: Page) {
  await page.addStyleTag({
    content: `
      /*
       * Screenshot-only cleanup:
       * Hide global sticky/fixed chrome that can overlap section screenshots.
       * This targets the app shell and notification layers, not Phase 5 content tables/cards.
       */
      body > header,
      body > footer,
      [data-sonner-toaster],
      [data-radix-popper-content-wrapper],
      .toaster,
      .fixed,
      .sticky {
        visibility: hidden !important;
        pointer-events: none !important;
      }
    `,
  });
}

function screenshotPath(route: "government" | "benchmark" | "insurance") {
  return path.join(screenshotsDir, `${route}-desktop.png`);
}
