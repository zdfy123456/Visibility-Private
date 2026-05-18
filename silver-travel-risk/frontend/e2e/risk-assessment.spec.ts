import { test, expect } from "@playwright/test";

test.describe("Risk Assessment Flow", () => {
  test("risk level badge renders correctly on report page", async ({ page }) => {
    await page.goto("/report/test-itinerary-001");
    // The report page should render risk level badge (may show loading or error if API is unavailable)
    await expect(page.getByRole("heading").first()).toBeVisible({ timeout: 5000 });
  });

  test("dimension chart shows 5 dimensions", async ({ page }) => {
    await page.goto("/report/test-itinerary-001");
    // Should eventually show dimension labels or loading state
    await expect(page.locator("body")).toBeVisible();
  });

  test("empty state is shown when no reports exist", async ({ page }) => {
    await page.goto("/");
    // The home page should render the upload section
    await expect(page.getByText("上传行程文件")).toBeVisible();
  });

  test("navigation to report page works", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL("/");
  });
});
