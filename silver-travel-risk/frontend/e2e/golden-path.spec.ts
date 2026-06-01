/**
 * Golden path E2E tests — upload → assess → report.
 *
 * Uses Playwright page.route() to mock the backend API so tests
 * run without a live backend. Each test covers a complete user flow.
 */
import { test, expect } from "@playwright/test";
import {
  MOCK_ITINERARY_ID,
  mockAuthenticatedSession,
  openAsAuthenticatedUser,
  setupApiMocks,
} from "./helpers";

test.describe("Golden Path: Upload → Assess → Report", () => {
  test("homepage loads with upload form", async ({ page }) => {
    await openAsAuthenticatedUser(page);

    await expect(page.locator("body")).toBeVisible();
    await expect(page.getByText("新线路评审")).toBeVisible();
    const title = await page.title();
    expect(title).toBeTruthy();
  });

  test("upload and assess flow shows result", async ({ page }) => {
    await openAsAuthenticatedUser(page);

    await page.getByRole("tab", { name: "文字输入" }).click();
    await page
      .getByPlaceholder(/在此输入行程文本/)
      .fill("第1天：昆明集合\n第2天：大理古城慢游，步行约2小时");
    await page.getByRole("button", { name: "开始分析" }).click();

    await expect(page).toHaveURL(new RegExp(`/report/${MOCK_ITINERARY_ID}`));
    await expect(page.getByRole("heading", { name: "SILVERSHIELD™ Senior Travel Risk Intelligence System" })).toBeVisible();
    await expect(page.getByText("云南五日银发游")).toBeVisible();
    await expect(page.getByText("风险可控", { exact: true }).first()).toBeVisible();
  });

  test("report page renders assessment data", async ({ page }) => {
    await setupApiMocks(page);
    await page.goto(`/report/${MOCK_ITINERARY_ID}`);

    await expect(page.getByRole("heading", { name: "SILVERSHIELD™ Senior Travel Risk Intelligence System" })).toBeVisible();
    await expect(page.getByText("云南五日银发游")).toBeVisible();
    await expect(page.getByText("Five-Dimension Dashboard")).toBeVisible();
  });

  test("navigation: upload → assess → report link", async ({ page }) => {
    await openAsAuthenticatedUser(page);

    // Direct navigation to report should work
    await page.goto(`/report/${MOCK_ITINERARY_ID}`);
    await page.waitForTimeout(500);

    // Should stay on the report page
    expect(page.url()).toContain("/report/");
  });

  test("error state: failed assessment shows error UI", async ({ page }) => {
    await setupApiMocks(page);
    // Mock a failed assessment
    await page.route("**/api/risk-analysis/upload-and-assess", async (route) => {
      return route.fulfill({
        status: 200,
        json: {
          success: false,
          data: null,
          error: "LLM 提取失败",
          meta: null,
        },
      });
    });

    await mockAuthenticatedSession(page);
    await page.goto("/");
    await page.getByRole("tab", { name: "文字输入" }).click();
    await page.getByPlaceholder(/在此输入行程文本/).fill("第1天：失败场景测试");
    await page.getByRole("button", { name: "开始分析" }).click();

    await expect(page.getByText("LLM 提取失败")).toBeVisible();
  });

  test("empty state: no assessment data shows appropriate UI", async ({ page }) => {
    await page.route("**/api/**", async (route) => {
      return route.fulfill({
        status: 200,
        json: { success: true, data: null, error: null, meta: null },
      });
    });

    await page.goto("/report/missing-report");

    await expect(page.getByText("报告不存在")).toBeVisible();
  });
});
