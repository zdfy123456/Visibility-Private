import { test, expect } from "@playwright/test";
import {
  MOCK_ITINERARY_ID,
  mockAuthenticatedSession,
  openAsAuthenticatedUser,
  setupApiMocks,
} from "./helpers";

test.describe("All visible controls", () => {
  test("auth gate login and register buttons work with API responses", async ({ page }) => {
    await setupApiMocks(page);
    await page.goto("/");

    await expect(page.getByRole("button", { name: "登录", exact: true })).toBeVisible();
    await page.getByRole("button", { name: "注册" }).click();
    await expect(page.getByRole("button", { name: "注册并继续" })).toBeVisible();

    await page.getByLabel("邮箱").fill("qa@example.com");
    await page.getByLabel("密码").fill("password123");
    await page.getByRole("button", { name: "注册并继续" }).click();
    await expect(page.getByText("新线路评审")).toBeVisible();
    await page.getByRole("button", { name: "退出" }).click();
    await expect(page.getByRole("button", { name: "登录并继续" })).toBeVisible();
  });

  test("upload workbench tabs, age selector, health tags, and submit flow work", async ({ page }) => {
    await openAsAuthenticatedUser(page);

    await page.getByRole("tab", { name: "文字输入" }).click();
    await page.getByPlaceholder(/在此输入行程文本/).fill("第1天：昆明集合\n第2天：大理慢游");
    await page.getByRole("combobox").click();
    await page.getByRole("option", { name: "66-70 岁" }).click();
    await page.getByRole("checkbox", { name: "高血压" }).click();
    await expect(page.getByRole("checkbox", { name: "高血压" })).toHaveAttribute("aria-checked", "true");

    await page.getByRole("button", { name: "开始分析" }).click();
    await expect(page).toHaveURL(new RegExp(`/report/${MOCK_ITINERARY_ID}`));
    await expect(page.getByText("云南五日银发游")).toBeVisible();
  });

  test("invalid file selection shows validation error without submitting", async ({ page }) => {
    await openAsAuthenticatedUser(page);

    await page.locator('input[type="file"]').setInputFiles({
      name: "malware.exe",
      mimeType: "application/x-msdownload",
      buffer: Buffer.from("not a travel document"),
    });

    await expect(page.getByText(/不支持的文件类型/)).toBeVisible();
    await expect(page.getByRole("button", { name: /请先上传文件/ })).toBeDisabled();
  });

  test("report buttons and empty report action work", async ({ page }) => {
    await setupApiMocks(page);
    await page.goto(`/report/${MOCK_ITINERARY_ID}`);
    await expect(page.getByRole("heading", { name: "SILVERSHIELD™ Senior Travel Risk Intelligence System" })).toBeVisible();
    await expect(page.getByText("云南五日银发游")).toBeVisible();

    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "导出 HTML" }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toContain(MOCK_ITINERARY_ID);

    await mockAuthenticatedSession(page);
    await page.goto("/report/missing-report");
    await expect(page.getByText("报告不存在")).toBeVisible();
    await page.getByRole("button", { name: "返回首页" }).click();
    await expect(page.getByText("新线路评审")).toBeVisible();
  });

  test("assessment empty state can trigger assessment", async ({ page }) => {
    await setupApiMocks(page);
    await page.route("**/api/risk-analysis/empty-itinerary", async (route) => {
      if (route.request().method() === "GET") {
        return route.fulfill({ status: 200, json: { success: true, data: null, error: null, meta: null } });
      }
      return route.fallback();
    });

    await page.goto("/assess/empty-itinerary");
    await expect(page.getByText("尚未进行评估")).toBeVisible();
    await page.getByRole("button", { name: "开始评估" }).click();
    await expect(page.getByText("风险可控", { exact: true }).first()).toBeVisible();
  });

  test("live checkin form submits and renders dynamic risk output", async ({ page }) => {
    await setupApiMocks(page);
    await page.goto(`/live/${MOCK_ITINERARY_ID}`);

    await page.getByPlaceholder("如：玉龙雪山索道、酒店休息...").fill("玉龙雪山索道");
    await page.getByPlaceholder("疲劳、天气变化...").fill("轻微气短");
    await page.getByRole("combobox").selectOption("需要休息");
    await page.getByRole("button", { name: "提交打卡" }).click();

    await expect(page.getByText("紧急告警")).toBeVisible();
    await expect(page.getByText("动态风险等级")).toBeVisible();
    await expect(page.getByText("实时环境数据")).toBeVisible();
  });

  test("mobile navigation buttons lead to valid pages", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openAsAuthenticatedUser(page);

    await page.getByRole("button", { name: "打开菜单" }).click();
    await page.getByRole("link", { name: "评估历史" }).first().click();
    await expect(page.getByText("请选择要评估的行程")).toBeVisible();

    await page.getByRole("button", { name: "打开菜单" }).click();
    await page.getByRole("link", { name: "行中评估" }).first().click();
    await expect(page.getByText("请选择行中评估的行程")).toBeVisible();

    await page.getByRole("link", { name: "上传评估" }).last().click();
    await expect(page.getByText("新线路评审")).toBeVisible();
  });
});
