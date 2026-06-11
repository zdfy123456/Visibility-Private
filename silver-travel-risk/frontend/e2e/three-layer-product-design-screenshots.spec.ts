import { expect, test, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const archiveEnabled = process.env.THREE_LAYER_SCREENSHOT_ARCHIVE === "true";
const archiveDir = path.resolve(process.cwd(), "..", "..", "delivery", "screenshots", "three-layer-product-design");

const viewports = [
  { label: "1440", width: 1440, height: 1000 },
  { label: "1920", width: 1920, height: 1080 },
] as const;

type ScreenshotCase = {
  layer: "core" | "closing" | "authority";
  path: string;
  slug: string;
  heading: string | RegExp;
  action: string | RegExp;
  boundary: string | RegExp;
};

const cases: ScreenshotCase[] = [
  {
    layer: "core",
    path: "/executive-dashboard",
    slug: "executive-dashboard",
    heading: "SILVERSHIELD™",
    action: "Conditional Go",
    boundary: "Demo and client discussion view only",
  },
  {
    layer: "core",
    path: "/sri-scorecard",
    slug: "sri-scorecard",
    heading: "Senior Risk Index commercial scoring model",
    action: "Hold",
    boundary: "Business Meaning",
  },
  {
    layer: "core",
    path: "/risk-heatmap",
    slug: "risk-heatmap",
    heading: "Senior mobility risk concentration map",
    action: "Top Risk Items",
    boundary: "仅用于演示和内部风险判断",
  },
  {
    layer: "core",
    path: "/five-dimension-dashboard",
    slug: "five-dimension-dashboard",
    heading: "Risk concentration by governance dimension",
    action: "Recommended Action",
    boundary: "not a formal route",
  },
  {
    layer: "core",
    path: "/benchmark",
    slug: "benchmark",
    heading: "Country maturity and destination readiness comparison",
    action: "Benchmark Insight",
    boundary: "mock / placeholder",
  },
  {
    layer: "core",
    path: "/insurance",
    slug: "insurance",
    heading: "Coverage fit, exclusions and retained operator liability",
    action: "Control Recommendation",
    boundary: "illustrative placeholders",
  },
  {
    layer: "closing",
    path: "/client-demo",
    slug: "client-demo",
    heading: "银发旅行风险智能裁判系统",
    action: "申请试点",
    boundary: "mock / internal reference / pilot preview",
  },
  {
    layer: "closing",
    path: "/sales-deck-preview",
    slug: "sales-deck-preview",
    heading: "客户会议级咨询 Deck 预览",
    action: "Export to PPT",
    boundary: "mock / internal reference / pilot preview",
  },
  {
    layer: "closing",
    path: "/client-close-kit",
    slug: "client-close-kit",
    heading: "从风险评估到试点签约",
    action: "生成内部立项包",
    boundary: "mock / internal reference / pilot preview",
  },
  {
    layer: "closing",
    path: "/authority-standard",
    slug: "authority-standard",
    heading: "银发旅行风险标准框架",
    action: "申请试点",
    boundary: "internal reference / pilot framework",
  },
  {
    layer: "closing",
    path: "/pilot-invitation",
    slug: "pilot-invitation",
    heading: "银发旅行风险智能试点邀请",
    action: "接受试点邀请",
    boundary: "mock / internal reference / pilot preview",
  },
  {
    layer: "closing",
    path: "/internal-approval-kit",
    slug: "internal-approval-kit",
    heading: "客户内部立项包",
    action: "导出内部 memo PDF",
    boundary: "mock / internal reference / pilot preview",
  },
  {
    layer: "closing",
    path: "/whitepaper-preview",
    slug: "whitepaper-preview",
    heading: "银发旅行风险白皮书预览",
    action: "申请白皮书访问",
    boundary: "mock / internal reference / pilot preview",
  },
  {
    layer: "authority",
    path: "/ai-authority-engine",
    slug: "ai-authority-engine",
    heading: "AI 权威传播中枢",
    action: "Generate Authority Brief",
    boundary: "不构成正式行业标准",
  },
  {
    layer: "authority",
    path: "/content-factory",
    slug: "content-factory",
    heading: "内容工厂",
    action: "Generate",
    boundary: "不构成正式行业标准",
  },
  {
    layer: "authority",
    path: "/thought-leadership-library",
    slug: "thought-leadership-library",
    heading: "行业观点库",
    action: "可筛选观点资产",
    boundary: "不构成正式行业标准",
  },
  {
    layer: "authority",
    path: "/distribution-playbook",
    slug: "distribution-playbook",
    heading: "传播分发作战手册",
    action: "渠道矩阵",
    boundary: "不构成正式行业标准",
  },
  {
    layer: "authority",
    path: "/prompt-command-center",
    slug: "prompt-command-center",
    heading: "AI 提示词指挥中心",
    action: "Prompt 分类",
    boundary: "不构成正式行业标准",
  },
];

test.skip(!archiveEnabled, "Set THREE_LAYER_SCREENSHOT_ARCHIVE=true or run npm run test:screenshots:three-layer.");
test.describe.configure({ mode: "serial" });

test.describe("three-layer product design screenshot archive", () => {
  test.beforeAll(() => {
    fs.mkdirSync(archiveDir, { recursive: true });
  });

  for (const item of cases) {
    for (const viewport of viewports) {
      test(`${item.layer} ${item.path} ${viewport.label}px screenshot archive`, async ({ page }) => {
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        await page.goto(item.path, { waitUntil: "networkidle" });
        await prepareScreenshotSurface(page);

        await expect(page.locator("body")).toContainText(item.heading);
        await expect(page.locator("body")).toContainText(item.action);
        await expect(page.locator("body")).toContainText(item.boundary);

        await expectNoPageOverflow(page);

        await page.screenshot({
          path: path.join(archiveDir, `${item.layer}-${item.slug}-${viewport.label}.png`),
          fullPage: true,
        });
      });
    }
  }
});

async function prepareScreenshotSurface(page: Page) {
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
}

async function expectNoPageOverflow(page: Page) {
  const metrics = await page.evaluate(() => ({
    bodyScrollWidth: document.body.scrollWidth,
    documentScrollWidth: document.documentElement.scrollWidth,
    viewportWidth: document.documentElement.clientWidth,
  }));

  expect(metrics.bodyScrollWidth).toBeLessThanOrEqual(metrics.viewportWidth + 2);
  expect(metrics.documentScrollWidth).toBeLessThanOrEqual(metrics.viewportWidth + 2);
}
