import { test, expect } from "@playwright/test";
import { MOCK_ITINERARY_ID, openAsAuthenticatedUser, setupApiMocks } from "./helpers";

test.describe("Risk Assessment Flow", () => {
  test("risk level badge renders correctly on report page", async ({ page }) => {
    await setupApiMocks(page);
    await page.goto(`/report/${MOCK_ITINERARY_ID}`);
    await expect(page.getByText("风险可控", { exact: true }).first()).toBeVisible();
  });

  test("dimension chart shows 5 dimensions", async ({ page }) => {
    await setupApiMocks(page);
    await page.goto(`/report/${MOCK_ITINERARY_ID}`);
    await expect(page.getByText("体力", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("医疗", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("尊严", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("责任", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("体验", { exact: true }).first()).toBeVisible();
  });

  test("empty state is shown when no reports exist", async ({ page }) => {
    await openAsAuthenticatedUser(page);
    await expect(page.getByText("上传行程文件")).toBeVisible();
  });

  test("navigation to report page works", async ({ page }) => {
    await openAsAuthenticatedUser(page);
    await page.goto(`/report/${MOCK_ITINERARY_ID}`);
    await expect(page).toHaveURL(new RegExp(`/report/${MOCK_ITINERARY_ID}`));
  });
});
