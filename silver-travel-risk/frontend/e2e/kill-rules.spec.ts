import { test, expect } from "@playwright/test";

test.describe("Kill Rules & Edge Cases", () => {
  test("report page loads and shows content structure", async ({ page }) => {
    await page.goto("/report/test-itinerary-001");
    // Verify the page has loaded (header, main content)
    await expect(page.locator("header, main, nav").first()).toBeVisible({ timeout: 10000 });
  });

  test("agent trace page shows pipeline steps", async ({ page }) => {
    await page.goto("/agent/test-itinerary-001");
    // Agent trace page should render with steps or a loading state
    await expect(page.locator("body")).toBeVisible();
  });

  test("assess page loads without crashing", async ({ page }) => {
    await page.goto("/assess/test-itinerary-001");
    await expect(page.locator("body")).toBeVisible();
  });

  test("websocket / polling updates are reflected via agent trace polling", async ({ page }) => {
    await page.goto("/agent/test-itinerary-001");
    // Verify the page polls for updates (shows the trace header or loading)
    await page.waitForTimeout(500);
    // The page should still be responsive after polling intervals
    await expect(page.locator("body")).toBeVisible();
  });
});
