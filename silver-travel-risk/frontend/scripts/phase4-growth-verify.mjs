import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const baseURL = process.env.PHASE4_BASE_URL || "http://127.0.0.1:3000";
const outDir = path.resolve(process.cwd(), "..", "..", "delivery", "screenshots", "phase4-growth-layer");

const viewports = [
  { label: "1440", width: 1440, height: 1000 },
  { label: "1920", width: 1920, height: 1080 },
];

const routes = [
  {
    path: "/",
    slug: "home",
    text: ["银发出行风险，不该只靠经验判断", "预约演示", "获取样例报告", "查看解决方案", "了解报价合作"],
    links: [
      ["预约演示", "/book-demo"],
      ["获取样例报告", "/report-center"],
      ["查看解决方案", "/solutions"],
      ["了解报价合作", "/pricing"],
    ],
  },
  {
    path: "/solutions",
    slug: "solutions",
    text: ["面向银发出行风险的分层解决方案", "预约方案沟通", "查看行业场景", "查看报价"],
    links: [
      ["预约方案沟通", "/book-demo"],
      ["查看行业场景", "/scenarios"],
      ["查看报价", "/pricing"],
    ],
  },
  {
    path: "/scenarios",
    slug: "scenarios",
    text: ["行业场景", "预约场景演示", "获取样例报告"],
    links: [
      ["预约场景演示", "/book-demo"],
      ["获取样例报告", "/cases"],
    ],
  },
  {
    path: "/insights",
    slug: "insights",
    text: ["洞察与白皮书", "待正式发布", "内部参考", "演示样例", "获取完整报告", "预约解读会"],
    links: [
      ["获取完整报告", "/book-demo"],
      ["预约解读会", "/book-demo"],
      ["查看基准对标", "/benchmark"],
    ],
  },
  {
    path: "/cases",
    slug: "cases",
    text: ["案例与成果", "脱敏样例", "演示案例", "内部参考", "申请类似方案", "查看报价合作"],
    links: [
      ["申请类似方案", "/book-demo"],
      ["查看报价合作", "/pricing"],
    ],
  },
  {
    path: "/pricing",
    slug: "pricing",
    text: ["报价与合作", "¥98,000", "¥280,000", "¥680,000+", "不包含深度定制", "不包含真实政策库建设", "不包含保险产品设计"],
    links: [
      ["预约报价沟通", "/book-demo"],
      ["获取样例交付清单", "/book-demo"],
    ],
  },
  {
    path: "/book-demo",
    slug: "book-demo",
    text: ["预约银发护航产品演示", "姓名", "公司", "职位", "联系方式", "提交预约", "获取样例报告"],
    links: [
      ["查看解决方案", "/solutions"],
    ],
    form: true,
  },
];

const bannedVisibleText = [
  "SilverShield",
  "Silver Travel",
  "Client Report",
  "Pilot Reports",
  "COMMERCIAL",
  "PILOT",
  "Executive",
  "Submit",
  "Pricing",
  "Book Demo",
  "mock / placeholder",
  "artifact",
  "CRM",
];

fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
const failures = [];

for (const viewport of viewports) {
  const page = await browser.newPage({ baseURL, viewport: { width: viewport.width, height: viewport.height } });
  for (const route of routes) {
    await page.goto(route.path, { waitUntil: "networkidle" });
    await prepareScreenshotSurface(page);
    await assertNoHorizontalOverflow(page, `${route.path} ${viewport.label}`);
    await assertVisibleText(page, route.text, `${route.path} ${viewport.label}`);
    await assertLinks(page, route.links || [], `${route.path} ${viewport.label}`);
    await assertNoBannedText(page, `${route.path} ${viewport.label}`);
    if (route.form && viewport.label === "1440") {
      await checkStaticForm(page);
    }
    await page.screenshot({
      path: path.join(outDir, `${route.slug}-${viewport.label}.png`),
      fullPage: true,
    });
  }
  await page.close();
}

await browser.close();

if (failures.length) {
  console.error(JSON.stringify({ status: "failed", failures }, null, 2));
  process.exit(1);
}

console.log(
  JSON.stringify(
    {
      status: "passed",
      baseURL,
      outDir,
      screenshots: routes.flatMap((route) => viewports.map((viewport) => `${route.slug}-${viewport.label}.png`)),
      routes: routes.map((route) => route.path),
    },
    null,
    2
  )
);

async function assertVisibleText(page, texts, label) {
  for (const text of texts) {
    const count = await page.getByText(text, { exact: false }).count();
    if (!count) failures.push(`${label}: missing text "${text}"`);
  }
}

async function assertLinks(page, links, label) {
  for (const [text, expectedPath] of links) {
    const locator = page.locator("a").filter({ hasText: text }).first();
    const count = await locator.count();
    if (!count) {
      failures.push(`${label}: missing link "${text}"`);
      continue;
    }
    const href = await locator.getAttribute("href");
    if (!href || !href.endsWith(expectedPath)) {
      failures.push(`${label}: link "${text}" expected ${expectedPath}, got ${href}`);
    }
  }
}

async function assertNoBannedText(page, label) {
  const bodyText = await page.locator("body").innerText();
  for (const banned of bannedVisibleText) {
    if (bodyText.includes(banned)) failures.push(`${label}: banned visible text "${banned}"`);
  }
}

async function assertNoHorizontalOverflow(page, label) {
  const metrics = await page.evaluate(() => ({
    bodyScrollWidth: document.body.scrollWidth,
    documentScrollWidth: document.documentElement.scrollWidth,
    viewportWidth: document.documentElement.clientWidth,
  }));
  if (metrics.bodyScrollWidth > metrics.viewportWidth + 2 || metrics.documentScrollWidth > metrics.viewportWidth + 2) {
    failures.push(`${label}: horizontal overflow ${JSON.stringify(metrics)}`);
  }
}

async function checkStaticForm(page) {
  const values = {
    姓名: "张三",
    公司: "银发护航演示客户",
    职位: "项目负责人",
    联系方式: "13800000000",
  };
  for (const [label, value] of Object.entries(values)) {
    await page.getByLabel(label).fill(value);
  }
  await page.getByLabel("预计沟通时间").fill("下周二下午");
  await page.getByLabel("关注场景").fill("保险保障缺口");
  await page.getByLabel("补充说明").fill("仅用于静态表单验收");
  await page.getByRole("button", { name: "提交预约" }).click();
  const feedback = page.getByText("当前未连接真实客户关系管理系统、邮件系统或外部服务");
  if (!(await feedback.count())) failures.push("/book-demo 1440: static submit feedback missing");
}

async function prepareScreenshotSurface(page) {
  await page.addStyleTag({
    content: `
      body > header {
        position: static !important;
        top: auto !important;
      }
      [data-sonner-toaster],
      [data-radix-popper-content-wrapper],
      nextjs-portal,
      [data-nextjs-toast],
      [data-nextjs-dialog-overlay],
      [data-nextjs-dev-tools-button],
      [data-nextjs-dev-tools-indicator],
      .toaster {
        display: none !important;
        visibility: hidden !important;
        pointer-events: none !important;
      }
    `,
  });
}
