import { expect, type Page, test } from "@playwright/test";

const exportCenterPath = "/export-center";

async function openExportCenter(page: Page) {
  await page.goto(exportCenterPath);
  await expect(page.getByTestId("export-center-shell")).toBeVisible();
}

async function expectNoPageOverflow(page: Page) {
  const metrics = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));

  expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth + 2);
}

async function expectCoreSectionsVisible(page: Page) {
  await expect(page.getByTestId("export-hero")).toBeVisible();
  await expect(page.getByTestId("export-client-documents")).toBeVisible();
  await expect(page.getByTestId("export-authority-content")).toBeVisible();
  await expect(page.getByTestId("client-asset-generator")).toBeVisible();
  await expect(page.getByTestId("export-readiness-matrix")).toBeVisible();
  await expect(page.getByTestId("export-roadmap")).toBeVisible();
  await expect(page.getByTestId("export-disclaimer")).toBeVisible();
}

test.describe("Export Center", () => {
  test("renders the /export-center page", async ({ page }) => {
    await openExportCenter(page);

    await expect(page).toHaveURL(/\/export-center$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      /客户专属销售资产生成与导出治理中心|Client-Specific Sales Asset Generation/
    );
    await expect(page.getByText("Sales Asset Export Center").first()).toBeVisible();
    await expect(page.getByTestId("export-hero")).toBeVisible();
  });

  for (const viewport of [
    { width: 1440, height: 1000 },
    { width: 1920, height: 1080 },
  ]) {
    test(`desktop layout has no page overflow at ${viewport.width}px`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await openExportCenter(page);

      await expectNoPageOverflow(page);
      await expectCoreSectionsVisible(page);
    });
  }

  test("switches between Chinese and English", async ({ page }) => {
    await openExportCenter(page);

    await page.getByRole("button", { name: "English" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Client-Specific Sales Asset Generation and Export Governance"
    );
    await expect(page.getByText("Client Document Exports").first()).toBeVisible();
    await expect(page.getByText("Export Readiness Matrix").first()).toBeVisible();
    await expect(page.getByText("Data and Compliance Boundary").first()).toBeVisible();

    await page.getByRole("button", { name: "中文" }).click();
    await expect(page.getByRole("heading", { name: /客户专属销售资产生成与导出治理中心/ })).toBeVisible();
    await expect(page.getByText("客户文件导出资产").first()).toBeVisible();
    await expect(page.getByText("导出准备度矩阵").first()).toBeVisible();
    await expect(page.getByText("数据与合规边界").first()).toBeVisible();
  });

  test("mock export shows toast and does not download or call real APIs", async ({ page }) => {
    const apiRequests: string[] = [];
    let downloadTriggered = false;

    await page.route("**/api/**", async (route) => {
      apiRequests.push(route.request().url());
      await route.abort();
    });
    page.on("download", () => {
      downloadTriggered = true;
    });

    await openExportCenter(page);
    await page.getByTestId("export-asset-action-client-demo-summary").click();

    await expect(
      page.getByText("当前为导出流程占位。PDF / PPT 渲染引擎将在下一阶段接入。")
    ).toBeVisible();
    await page.waitForTimeout(500);
    expect(downloadTriggered).toBe(false);
    expect(apiRequests).toEqual([]);

    await page.getByRole("button", { name: "English" }).click();
    await page.getByTestId("export-asset-action-government-communication-brief").click();
    await expect(
      page.getByText("Export pipeline placeholder. PDF/PPT renderer will be connected in the next phase.")
    ).toBeVisible();
    await page.waitForTimeout(500);
    expect(downloadTriggered).toBe(false);
    expect(apiRequests).toEqual([]);
  });

  test("copy draft shows copied state and compliance toast", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await openExportCenter(page);

    await page.getByRole("button", { name: "English" }).click();
    const copyButton = page.getByTestId("export-asset-action-linkedin-thought-leadership");
    await copyButton.click();

    await expect(copyButton).toContainText("Copied");
    await expect(
      page.getByText("Draft copied. Compliance review is required before external use.")
    ).toBeVisible();
  });

  test("client-specific asset generator updates the memo preview", async ({ page }) => {
    await openExportCenter(page);
    await page.getByRole("button", { name: "English" }).click();

    const preview = page.getByTestId("client-asset-preview");
    await page.getByTestId("client-name-input").fill("Sunrise Travel Group");
    await expect(page.getByTestId("client-preview-title")).toContainText("Sunrise Travel Group");

    await page.getByTestId("client-type-insurance-company").click();
    await expect(preview).toContainText("insurance company");

    await page.getByTestId("use-case-insurance-partnership").click();
    await expect(preview).toContainText("pre-underwriting risk visibility");

    const closeKit = page.getByTestId("client-asset-option-close-kit");
    await closeKit.click();
    await expect(preview).toContainText("Client close kit");
    await closeKit.click();
    await expect(preview.getByText("Client close kit")).toHaveCount(0);

    await page.getByTestId("generate-client-asset").click();
    await expect(page.getByTestId("generate-client-asset")).toContainText("Preview Updated");
  });

  test("coming-soon and client data controls remain disabled", async ({ page }) => {
    await openExportCenter(page);

    await expect(page.getByTestId("data-source-select").locator('option[value="client-anonymized"]')).toHaveAttribute(
      "disabled",
      ""
    );
    await expect(page.getByTestId("export-package-button")).toBeDisabled();
  });

  test("compliance boundary is explicit", async ({ page }) => {
    await openExportCenter(page);
    const disclaimer = page.getByTestId("export-disclaimer");

    await expect(disclaimer).toContainText("当前仅为演示 / 占位导出");
    await expect(disclaimer).toContainText("不构成法律意见");
    await expect(disclaimer).toContainText("不构成保险核保、理赔或精算结论");
    await expect(disclaimer).toContainText("不构成投资建议");
    await expect(disclaimer).toContainText("不构成正式监管或政府标准");
    await expect(disclaimer).toContainText("客户提供数据必须先脱敏");

    await page.getByRole("button", { name: "English" }).click();
    await expect(disclaimer).toContainText("Demo / placeholder export only");
    await expect(disclaimer).toContainText("Not legal advice");
    await expect(disclaimer).toContainText("Not insurance underwriting");
    await expect(disclaimer).toContainText("Not investment advice");
    await expect(disclaimer).toContainText("Not an official regulatory or government standard");
    await expect(disclaimer).toContainText("Client-provided data must be anonymized");
  });

  test("captures desktop acceptance screenshots", async ({ page }, testInfo) => {
    for (const viewport of [
      { width: 1440, height: 1000 },
      { width: 1920, height: 1080 },
    ]) {
      await page.setViewportSize(viewport);
      await openExportCenter(page);
      await expectNoPageOverflow(page);
      await expectCoreSectionsVisible(page);
      await page.addStyleTag({
        content: `
          body > header,
          body > footer,
          [data-nextjs-toast],
          nextjs-portal {
            display: none !important;
          }
        `,
      });
      await page.screenshot({
        path: testInfo.outputPath(`export-center-${viewport.width}.png`),
        fullPage: true,
      });
    }
  });
});
