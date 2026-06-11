import { expect, type Page, test } from "@playwright/test";

const authorityRoutes = [
  { route: "/ai-authority-engine", zh: "AI 权威传播中枢", en: "AI Authority Engine" },
  { route: "/content-factory", zh: "内容工厂", en: "Content Factory" },
  { route: "/thought-leadership-library", zh: "行业观点库", en: "Thought Leadership Library" },
  { route: "/distribution-playbook", zh: "传播分发作战手册", en: "Distribution Playbook" },
  { route: "/prompt-command-center", zh: "AI 提示词指挥中心", en: "Prompt Command Center" },
];

async function expectCommonAuthorityLayout(page: Page, title: string) {
  await expect(page.getByTestId("authority-shell")).toBeVisible();
  await expect(page.getByTestId("authority-module-label")).toContainText("AI Authority Matrix");
  await expect(page.getByTestId("authority-page-title")).toContainText(title);
  await expect(page.getByTestId("authority-language-toggle")).toBeVisible();
  await expect(page.getByTestId("authority-hero")).toBeVisible();
  await expect(page.getByTestId("authority-system-map")).toBeVisible();
  await expect(page.getByTestId("authority-mock-badge").first()).toBeVisible();
  await expect(page.getByTestId("authority-disclaimer")).toBeVisible();
}

test.describe("AI Authority Matrix routes", () => {
  for (const item of authorityRoutes) {
    test(`${item.route} renders common AI Authority Matrix layout`, async ({ page }) => {
      await page.goto(item.route);
      await expect(page).toHaveURL(new RegExp(`${item.route.replaceAll("/", "\\/")}$`));
      await expectCommonAuthorityLayout(page, item.zh);

      await page.getByTestId("authority-lang-en").click();
      await expect(page.getByTestId("authority-page-title")).toContainText(item.en);
      await expect(page.getByText("Chinese-English Bilingual Version").first()).toBeVisible();

      await page.getByTestId("authority-lang-zh").click();
      await expect(page.getByTestId("authority-page-title")).toContainText(item.zh);
    });
  }

  test("/ai-authority-engine has topics, funnel, scores and simulated CTA", async ({ page }) => {
    await page.goto("/ai-authority-engine");
    await expect(page.getByTestId("authority-topic-card")).toHaveCount(4);
    await expect(page.getByTestId("authority-funnel-step")).toHaveCount(5);
    await expect(page.getByTestId("authority-score-card")).toHaveCount(5);
    await page.getByTestId("authority-action-brief").click();
    await expect(page.getByTestId("authority-action-status")).toContainText("已模拟");
  });

  test("/content-factory has content cards and mock editor preview", async ({ page }) => {
    await page.goto("/content-factory");
    await expect(page.getByTestId("content-type-card")).toHaveCount(8);
    await expect(page.getByTestId("content-factory-editor")).toBeVisible();
    await expect(page.getByTestId("editor-input-column")).toBeVisible();
    await expect(page.getByTestId("editor-structure-column")).toBeVisible();
    await expect(page.getByTestId("editor-preview-column")).toBeVisible();

    await page.getByTestId("generate-preview-button").click();
    await expect(page.getByTestId("content-preview-text")).toContainText("mock 生成预览");
  });

  test("/thought-leadership-library filters local thought assets", async ({ page }) => {
    await page.goto("/thought-leadership-library");
    await expect(page.getByTestId("thought-card")).toHaveCount(5);

    await page.getByPlaceholder("搜索标题、观点、标签...").fill("Insurance");
    await expect(page.getByTestId("thought-card")).toHaveCount(1);

    await page.getByPlaceholder("搜索标题、观点、标签...").fill("not-a-real-authority-topic");
    await expect(page.getByTestId("thought-empty-state")).toBeVisible();
  });

  test("/distribution-playbook has channels, rhythm table and risk boundary panel", async ({ page }) => {
    await page.goto("/distribution-playbook");
    await expect(page.getByTestId("distribution-channel-card")).toHaveCount(7);
    await expect(page.getByTestId("rhythm-row")).toHaveCount(4);
    await expect(page.getByTestId("dont-do-panel")).toBeVisible();
    await expect(page.getByTestId("dont-do-panel").getByText("不夸大监管背书")).toBeVisible();
  });

  test("/prompt-command-center copies prompt text when Clipboard API works", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {
        value: { writeText: () => Promise.resolve() },
        configurable: true,
      });
    });

    await page.goto("/prompt-command-center");
    await expect(page.getByTestId("prompt-category-card")).toHaveCount(8);
    await expect(page.getByTestId("prompt-template-card")).toHaveCount(8);
    await page.getByTestId("prompt-copy-button").first().click();
    await expect(page.getByTestId("prompt-copy-status").first()).toContainText("Copied / 已复制");
  });

  test("/prompt-command-center shows fallback when Clipboard API is unavailable", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {
        value: undefined,
        configurable: true,
      });
    });

    await page.goto("/prompt-command-center");
    await page.getByTestId("prompt-copy-button").first().click();
    await expect(page.getByTestId("prompt-copy-fallback").first()).toBeVisible();
  });
});

test.describe("AI Authority Matrix desktop layout", () => {
  for (const viewport of [
    { width: 1440, height: 1000 },
    { width: 1920, height: 1080 },
  ]) {
    for (const item of authorityRoutes) {
      test(`${item.route} has no horizontal overflow at ${viewport.width}px`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await page.goto(item.route);
        await expect(page.getByTestId("authority-shell")).toBeVisible();
        const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
        expect(hasOverflow).toBe(false);
      });
    }
  }
});

test.describe("AI Authority Matrix regression smoke", () => {
  const smokeRoutes = ["/client-demo", "/authority-standard", "/dashboard", "/report", "/benchmark", "/insurance", "/government"];

  for (const route of smokeRoutes) {
    test(`${route} still responds after adding AI Authority Matrix`, async ({ page }) => {
      const response = await page.goto(route);
      expect(response?.status() ?? 0).toBeLessThan(500);
      await expect(page.locator("body")).toBeVisible();
    });
  }
});
