import { expect, type Page, test } from "@playwright/test";

const demoCommandPath = "/demo-command-center";

async function openDemoCommandCenter(page: Page) {
  await page.goto(demoCommandPath);
  await expect(page.getByTestId("demo-command-center-shell")).toBeVisible();
}

async function expectNoPageOverflow(page: Page) {
  const metrics = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));

  expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth + 2);
}

test.describe("Demo Command Center", () => {
  test("renders /demo-command-center", async ({ page }) => {
    await openDemoCommandCenter(page);

    await expect(page).toHaveURL(/\/demo-command-center$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("客户演示总控台");
    await expect(page.getByText("Client Closing Journey Controller").first()).toBeVisible();
    await expect(page.getByText("4 Commercial Layers").first()).toBeVisible();
  });

  for (const viewport of [
    { width: 1440, height: 1000 },
    { width: 1920, height: 1080 },
  ]) {
    test(`desktop layout has no page overflow at ${viewport.width}px`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await openDemoCommandCenter(page);

      await expectNoPageOverflow(page);
      await expect(page.getByTestId("demo-command-hero")).toBeVisible();
      await expect(page.getByTestId("client-persona-selector")).toBeVisible();
      await expect(page.getByTestId("demo-journey-timeline")).toBeVisible();
      await expect(page.getByTestId("demo-route-cards")).toBeVisible();
      await expect(page.getByTestId("demo-script-panel")).toBeVisible();
      await expect(page.getByTestId("demo-disclaimer")).toBeVisible();
    });
  }

  test("switches between Chinese and English", async ({ page }) => {
    await openDemoCommandCenter(page);

    await page.getByRole("button", { name: "English" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Demo Command Center");
    await expect(page.getByText("Demo Journey Timeline").first()).toBeVisible();
    await expect(page.getByText("Recommended Demo Script").first()).toBeVisible();
    await expect(page.getByText("Demo Boundary Disclaimer").first()).toBeVisible();

    await page.getByRole("button", { name: "中文" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("客户演示总控台");
    await expect(page.getByText("成交演示路径").first()).toBeVisible();
    await expect(page.getByText("推荐演示话术").first()).toBeVisible();
    await expect(page.getByText("演示边界声明").first()).toBeVisible();
  });

  test("client persona selection changes script emphasis", async ({ page }) => {
    await openDemoCommandCenter(page);
    await page.getByRole("button", { name: "English" }).click();

    await page.getByTestId("persona-insurance-company").click();
    await expect(page.getByTestId("demo-script-panel")).toContainText(
      "We are not producing an underwriting conclusion"
    );
    await expect(page.getByTestId("journey-stage-internal-approval")).toHaveAttribute(
      "data-emphasized",
      "true"
    );
    await expect(page.getByTestId("journey-stage-internal-approval")).toContainText(
      "Recommended for current client"
    );

    await page.getByTestId("persona-government-tourism").click();
    await expect(page.getByTestId("demo-script-panel")).toContainText(
      "This is not a regulatory standard"
    );
    await expect(page.getByTestId("journey-stage-internal-approval")).toHaveAttribute(
      "data-emphasized",
      "false"
    );
    await expect(page.getByTestId("journey-stage-authority-building")).toHaveAttribute(
      "data-emphasized",
      "true"
    );
    await expect(page.getByTestId("journey-stage-authority-building")).toContainText(
      "Recommended for current client"
    );
  });

  test("route cards and launch links are available", async ({ page }) => {
    await openDemoCommandCenter(page);

    await expect(page.getByTestId("demo-route-cards")).toBeVisible();
    const launchLinks = page.locator('[data-testid^="launch-"]');
    const linkCount = await launchLinks.count();
    expect(linkCount).toBeGreaterThan(0);

    for (let index = 0; index < linkCount; index += 1) {
      await expect(launchLinks.nth(index)).toHaveAttribute("href", /\/.+/);
    }

    const expectedHrefs = {
      "executive-dashboard": "/executive-dashboard",
      "five-dimension-dashboard": "/five-dimension-dashboard",
      "report-demo": "/report",
      "client-demo": "/client-demo",
      "pilot-invitation": "/pilot-invitation",
      "internal-approval-kit": "/internal-approval-kit",
      "client-close-kit": "/client-close-kit",
      "ai-authority-engine": "/ai-authority-engine",
      "content-factory": "/content-factory",
      "export-center": "/export-center",
    };

    for (const [routeId, href] of Object.entries(expectedHrefs)) {
      await expect(page.getByTestId(`launch-${routeId}`)).toHaveAttribute("href", href);
    }
  });

  test("copy script works without API calls", async ({ page, context }) => {
    const apiRequests: string[] = [];
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.route("**/api/**", async (route) => {
      apiRequests.push(route.request().url());
      await route.abort();
    });

    await openDemoCommandCenter(page);
    await page.getByRole("button", { name: "English" }).click();
    await page.getByTestId("persona-insurance-company").click();
    await page.getByTestId("copy-demo-script").click();

    await expect(
      page.getByText("Demo script copied. Please review industry fit and compliance boundaries before external use.")
    ).toBeVisible();
    expect(apiRequests).toEqual([]);
  });

  test("disclaimer and readiness boundaries are visible", async ({ page }) => {
    await openDemoCommandCenter(page);

    await expect(page.getByTestId("demo-readiness-panel")).toContainText("PDF / PPT Export");
    await expect(page.getByTestId("demo-readiness-panel")).toContainText("Not connected");
    await expect(page.getByTestId("demo-readiness-panel")).toContainText("Client Sensitive Data Storage");
    await expect(page.getByTestId("demo-disclaimer")).toContainText("demo / mock / placeholder");
    await expect(page.getByTestId("demo-disclaimer")).toContainText("不得输入真实客户敏感信息");
  });
});
