import { test, expect } from "@playwright/test";

test.describe("File Upload Flow", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("renders the upload page with drop zone", async ({ page }) => {
    await expect(page.getByText("上传行程文件")).toBeVisible();
    await expect(page.getByText("拖拽文件到此处或点击选择")).toBeVisible();
  });

  test("shows file and text tabs", async ({ page }) => {
    await expect(page.getByRole("tab", { name: "文件上传" })).toBeVisible();
    await expect(page.getByRole("tab", { name: "文字输入" })).toBeVisible();
  });

  test("switch to text tab shows textarea with character count", async ({ page }) => {
    await page.getByRole("tab", { name: "文字输入" }).click();
    const textarea = page.getByPlaceholder(/在此输入行程文本/);
    await expect(textarea).toBeVisible();
    await textarea.fill("第1天：北京 → 成都");
    await expect(page.getByText(/7 字/)).toBeVisible();
  });

  test("submit button is disabled when no content", async ({ page }) => {
    await expect(page.getByRole("button", { name: /请先上传文件/ })).toBeDisabled();
  });

  test("submit button enables when text is entered", async ({ page }) => {
    await page.getByRole("tab", { name: "文字输入" }).click();
    await page
      .getByPlaceholder(/在此输入行程文本/)
      .fill("第1天：北京 → 成都，飞行约3小时，下午游览宽窄巷子，海拔500m");
    await expect(page.getByRole("button", { name: "开始分析" })).toBeEnabled();
  });

  test("renders health tag selectors", async ({ page }) => {
    await expect(page.getByText("慢病标签（可多选）")).toBeVisible();
    await expect(page.getByText("高血压")).toBeVisible();
    await expect(page.getByText("糖尿病")).toBeVisible();
    await expect(page.getByText("关节炎")).toBeVisible();
  });

  test("renders age group selector", async ({ page }) => {
    await expect(page.getByText("年龄段")).toBeVisible();
    await expect(page.getByText("请选择年龄段")).toBeVisible();
  });

  test("shows processing state after clicking submit with text", async ({ page }) => {
    await page.getByRole("tab", { name: "文字输入" }).click();
    await page
      .getByPlaceholder(/在此输入行程文本/)
      .fill("第1天：北京 → 成都，飞行约3小时\n第2天：成都 → 九寨沟，大巴8小时，海拔3200m");
    await page.getByRole("button", { name: "开始分析" }).click();
    // Should transition to processing view
    await expect(page.getByText(/正在处理|处理出错|评估完成/)).toBeVisible({ timeout: 10000 });
  });
});
