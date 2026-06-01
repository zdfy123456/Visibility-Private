import { test, expect } from "@playwright/test";
import { openAsAuthenticatedUser } from "./helpers";

test.describe("File Upload Flow", () => {
  test.beforeEach(async ({ page }) => {
    await openAsAuthenticatedUser(page);
  });

  test("renders the upload page with drop zone", async ({ page }) => {
    await expect(page.getByText("上传行程文件")).toBeVisible();
    await expect(page.getByText("点击选择文件（或拖拽到此处）")).toBeVisible();
  });

  test("shows file and text tabs", async ({ page }) => {
    await expect(page.getByRole("tab", { name: "文件上传" })).toBeVisible();
    await expect(page.getByRole("tab", { name: "文字输入" })).toBeVisible();
  });

  test("switch to text tab shows textarea with character count", async ({ page }) => {
    await page.getByRole("tab", { name: "文字输入" }).click();
    const textarea = page.getByPlaceholder(/在此输入行程文本/);
    await expect(textarea).toBeVisible();
    const input = "第1天：北京 → 成都";
    await textarea.fill(input);
    await expect(page.getByText(`${input.length} 字`)).toBeVisible();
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
    await expect(page.getByRole("checkbox", { name: "高血压" })).toBeVisible();
    await expect(page.getByRole("checkbox", { name: "糖尿病" })).toBeVisible();
    await expect(page.getByRole("checkbox", { name: "关节炎" })).toBeVisible();
  });

  test("renders age group selector", async ({ page }) => {
    await expect(page.getByText("年龄段", { exact: true })).toBeVisible();
    await expect(page.getByRole("combobox", { name: "年龄段" })).toBeVisible();
  });

  test("shows processing state after clicking submit with text", async ({ page }) => {
    await page.getByRole("tab", { name: "文字输入" }).click();
    await page
      .getByPlaceholder(/在此输入行程文本/)
      .fill("第1天：北京 → 成都，飞行约3小时\n第2天：成都 → 九寨沟，大巴8小时，海拔3200m");
    await page.getByRole("button", { name: "开始分析" }).click();
    await expect(page).toHaveURL(/\/report\/550e8400-e29b-41d4-a716-446655440000/);
  });
});
