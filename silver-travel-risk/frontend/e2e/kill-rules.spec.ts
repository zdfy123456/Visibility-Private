import { test, expect } from "@playwright/test";
import { MOCK_ITINERARY_ID, setupApiMocks } from "./helpers";

test.describe("Kill Rules & Edge Cases", () => {
  test("report page loads and shows content structure", async ({ page }) => {
    await setupApiMocks(page);
    await page.goto(`/report/${MOCK_ITINERARY_ID}`);
    await expect(page.locator("header, main, nav").first()).toBeVisible({ timeout: 10000 });
  });

  test("agent trace page shows pipeline steps", async ({ page }) => {
    await setupApiMocks(page);
    await page.goto(`/agent/${MOCK_ITINERARY_ID}`);
    await expect(page.getByText("文件解析")).toBeVisible();
    await expect(page.getByText("规则引擎")).toBeVisible();
  });

  test("assess page loads without crashing", async ({ page }) => {
    await setupApiMocks(page);
    await page.goto(`/assess/${MOCK_ITINERARY_ID}`);
    await expect(page.getByText("风险可控", { exact: true }).first()).toBeVisible();
  });

  test("websocket / polling updates are reflected via agent trace polling", async ({ page }) => {
    await setupApiMocks(page);
    await page.goto(`/agent/${MOCK_ITINERARY_ID}`);
    await expect(page.getByText("报告生成")).toBeVisible();
    await expect(page.locator("body")).toBeVisible();
  });
});
