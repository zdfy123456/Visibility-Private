import { expect, type Locator, type Page, test } from "@playwright/test";

const routes = [
  "/client-demo",
  "/sales-deck-preview",
  "/client-close-kit",
  "/authority-standard",
  "/pilot-invitation",
  "/internal-approval-kit",
  "/whitepaper-preview",
];

const languageCases = [
  {
    route: "/client-demo",
    zh: "银发旅行风险智能裁判系统",
    en: "Silver Travel Risk Intelligence",
  },
  {
    route: "/sales-deck-preview",
    zh: "销售",
    en: "Why Senior Travel Risk Needs a Standard",
  },
  {
    route: "/client-close-kit",
    zh: "从风险评估到试点签约",
    en: "From Risk Assessment to Pilot Contract",
  },
  {
    route: "/authority-standard",
    zh: "银发旅行风险标准框架",
    en: "Silver Travel Risk Standard Framework",
  },
  {
    route: "/pilot-invitation",
    zh: "银发旅行风险智能试点邀请",
    en: "Senior Travel Risk Intelligence Pilot Invitation",
  },
  {
    route: "/internal-approval-kit",
    zh: "客户内部立项包",
    en: "Internal Approval Kit",
  },
  {
    route: "/whitepaper-preview",
    zh: "银发旅行风险白皮书预览",
    en: "Whitepaper Preview",
  },
];

async function expectCommonLayout(page: Page) {
  await expect(page.getByTestId("client-closing-shell")).toBeVisible();
  await expect(page.getByTestId("client-closing-module-badge")).toBeVisible();
  await expect(page.getByTestId("mock-badge").first()).toBeVisible();
  await expect(page.getByTestId("closing-disclaimer")).toBeVisible();
  await expect(page.getByTestId("closing-hero")).toBeVisible();
  await expect(page.getByTestId("closing-cta")).toBeVisible();
}

async function switchToEnglish(page: Page) {
  await page.getByTestId("lang-en").click();
}

async function switchToChinese(page: Page) {
  await page.getByTestId("lang-zh").click();
}

async function switchToBilingual(page: Page) {
  await page.getByTestId("lang-bilingual").click();
}

async function expectDisabledComingSoon(page: Page, testId: string) {
  const control = page.getByTestId(testId).first();
  const before = page.url();
  await expect(control).toBeVisible();
  await expect(control).toContainText("Coming Soon");

  if ((await control.evaluate((node) => node.tagName.toLowerCase())) === "button") {
    await expect(control).toBeDisabled();
    return;
  }

  await expect(control).toHaveAttribute(/aria-disabled|data-disabled/, "true");
  await control.click({ trial: true });
  expect(page.url()).toBe(before);
}

async function clickAndExpectPath(page: Page, sourceRoute: string, testId: string, expectedPath: string) {
  await page.goto(sourceRoute);
  await page.getByTestId(testId).first().click();
  await expect(page).toHaveURL(new RegExp(`${expectedPath.replaceAll("/", "\\/")}$`));
}

function firstText(locator: Locator) {
  return locator.first().innerText();
}

test.describe("Client Closing Matrix routes", () => {
  for (const route of routes) {
    test(`${route} renders common client-closing layout`, async ({ page }) => {
      await page.goto(route);
      await expect(page).toHaveURL(new RegExp(`${route.replaceAll("/", "\\/")}$`));
      await expectCommonLayout(page);
    });
  }
});

test.describe("Client Closing Matrix language toggle", () => {
  for (const item of languageCases) {
    test(`${item.route} supports Chinese, English and bilingual copy`, async ({ page }) => {
      await page.goto(item.route);
      await expect(page.getByText(item.zh).first()).toBeVisible();

      await switchToEnglish(page);
      await expect(page.getByText(item.en).first()).toBeVisible();

      await switchToChinese(page);
      await expect(page.getByText(item.zh).first()).toBeVisible();

      await switchToBilingual(page);
      await expect(page.getByText(item.zh).first()).toBeVisible();
      await expect(page.getByText(item.en).first()).toBeVisible();
    });
  }
});

test.describe("Client Closing Matrix CTA navigation", () => {
  const navigationCases = [
    ["/client-demo", "request-pilot-cta", "/pilot-invitation"],
    ["/client-demo", "view-close-kit-cta", "/client-close-kit"],
    ["/client-demo", "sri-risk-score-cta", "/dashboard"],
    ["/client-demo", "five-dimension-risk-judge-cta", "/five-dimension-dashboard"],
    ["/client-demo", "client-risk-report-cta", "/report"],
    ["/client-close-kit", "internal-approval-cta", "/internal-approval-kit"],
    ["/client-close-kit", "pilot-invitation-cta", "/pilot-invitation"],
    ["/client-close-kit", "authority-standard-cta", "/authority-standard"],
    ["/authority-standard", "request-pilot-cta", "/pilot-invitation"],
    ["/authority-standard", "view-close-kit-cta", "/client-close-kit"],
    ["/internal-approval-kit", "view-close-kit-cta", "/client-close-kit"],
    ["/internal-approval-kit", "authority-standard-cta", "/authority-standard"],
    ["/whitepaper-preview", "authority-standard-cta", "/authority-standard"],
  ] as const;

  for (const [route, testId, expectedPath] of navigationCases) {
    test(`${route} ${testId} navigates to ${expectedPath}`, async ({ page }) => {
      await clickAndExpectPath(page, route, testId, expectedPath);
    });
  }
});

test.describe("Client Closing Matrix disabled coming soon CTAs", () => {
  const disabledCases = [
    ["/client-demo", "download-preview-report-cta"],
    ["/sales-deck-preview", "export-ppt-cta"],
    ["/sales-deck-preview", "export-pdf-cta"],
    ["/pilot-invitation", "request-meeting-cta"],
    ["/pilot-invitation", "download-invitation-pdf-cta"],
    ["/internal-approval-kit", "export-internal-memo-cta"],
    ["/whitepaper-preview", "request-whitepaper-access-cta"],
  ] as const;

  for (const [route, testId] of disabledCases) {
    test(`${route} ${testId} is disabled and marked coming soon`, async ({ page }) => {
      await page.goto(route);
      const before = page.url();
      await expectDisabledComingSoon(page, testId);
      expect(page.url()).toBe(before);
    });
  }
});

test.describe("Client Closing Matrix page-specific modules", () => {
  test("/client-demo has demo cards and client segments", async ({ page }) => {
    await page.goto("/client-demo");
    await expect(page.getByTestId("demo-entry-card")).toHaveCount(3);
    await expect(page.getByTestId("client-segment-card")).toHaveCount(5);
    await expect(page.getByTestId("closing-hero")).toContainText("银发旅行风险智能裁判系统");
    await expectDisabledComingSoon(page, "download-preview-report-cta");
  });

  test("/sales-deck-preview has interactive deck preview", async ({ page }) => {
    await page.goto("/sales-deck-preview");
    await expect(page.getByTestId("deck-slide-list")).toBeVisible();
    await expect(page.getByTestId("deck-slide-list-item")).toHaveCount(10);
    await expect(page.getByTestId("deck-slide-preview")).toBeVisible();

    const slideTitle = page.getByTestId("deck-slide-title");
    await page.getByTestId("deck-slide-list-item").nth(0).click();
    const first = await firstText(slideTitle);
    await page.getByTestId("deck-slide-list-item").nth(4).click();
    const fifth = await firstText(slideTitle);
    await page.getByTestId("deck-slide-list-item").nth(9).click();
    const tenth = await firstText(slideTitle);

    expect(new Set([first, fifth, tenth]).size).toBe(3);
    await expectDisabledComingSoon(page, "export-ppt-cta");
    await expectDisabledComingSoon(page, "export-pdf-cta");
  });

  test("/client-close-kit has pricing and close-kit materials", async ({ page }) => {
    await page.goto("/client-close-kit");
    await expect(page.getByTestId("pricing-package-card")).toHaveCount(3);
    await expect(page.getByText("¥98,000")).toBeVisible();
    await expect(page.getByText("¥280,000")).toBeVisible();
    await expect(page.getByText("¥680,000+")).toBeVisible();
    await expect(page.getByText("客户内部立项理由")).toBeVisible();
    await expect(page.getByText("签约前客户需要提供")).toBeVisible();
  });

  test("/authority-standard has framework, dimensions and maturity levels", async ({ page }) => {
    await page.goto("/authority-standard");
    await expect(page.getByTestId("standard-framework-item")).toHaveCount(5);
    await expect(page.getByTestId("risk-dimension-card")).toHaveCount(5);
    await expect(page.getByTestId("maturity-level-card")).toHaveCount(4);
    await expect(page.getByText(/internal reference|pilot framework/i).first()).toBeVisible();
  });

  test("/pilot-invitation has invitation content", async ({ page }) => {
    await page.goto("/pilot-invitation");
    await expect(page.getByTestId("pilot-invitation-card")).toBeVisible();
    await expect(page.getByTestId("pilot-target-item")).toHaveCount(5);
    await expect(page.getByTestId("pilot-scope-item")).toHaveCount(5);
    await expect(page.getByText("2-4 weeks")).toBeVisible();
    await expectDisabledComingSoon(page, "download-invitation-pdf-cta");
  });

  test("/internal-approval-kit has stakeholder, summary and matrix content", async ({ page }) => {
    await page.goto("/internal-approval-kit");
    await expect(page.getByTestId("stakeholder-card")).toHaveCount(5);
    await expect(page.getByTestId("approval-summary-item")).toHaveCount(6);
    await expect(page.getByTestId("decision-matrix")).toBeVisible();
    await expectDisabledComingSoon(page, "export-internal-memo-cta");
  });

  test("/whitepaper-preview has report preview placeholders", async ({ page }) => {
    await page.goto("/whitepaper-preview");
    await switchToEnglish(page);
    await expect(page.getByTestId("whitepaper-section-item")).toHaveCount(8);
    await expect(page.getByTestId("whitepaper-data-card")).toHaveCount(4);
    await expect(page.getByTestId("whitepaper-chart-placeholder")).toBeVisible();
    await expect(page.getByTestId("whitepaper-citation-placeholder")).toBeVisible();
    await expect(page.getByText("Preview version").first()).toBeVisible();
    await expect(page.getByText("Data placeholders to be validated").first()).toBeVisible();
    await expect(page.getByText("Not official policy document").first()).toBeVisible();
  });
});

test.describe("Client Closing Matrix desktop layout", () => {
  for (const viewport of [
    { width: 1440, height: 1000 },
    { width: 1920, height: 1080 },
  ]) {
    for (const route of routes) {
      test(`${route} has no horizontal overflow at ${viewport.width}px`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await page.goto(route);
        await expect(page.getByTestId("client-closing-shell")).toBeVisible();
        await expect(page.getByTestId("closing-hero")).toBeVisible();
        await expect(page.getByTestId("closing-cta")).toBeVisible();
        await expect(page.getByTestId("closing-disclaimer")).toBeVisible();

        const hasNoHorizontalOverflow = await page.evaluate(() => {
          return document.documentElement.scrollWidth <= window.innerWidth + 8;
        });
        expect(hasNoHorizontalOverflow).toBe(true);
      });
    }
  }
});

test.describe("Existing core pages smoke test", () => {
  for (const route of ["/dashboard", "/report", "/benchmark", "/government", "/insurance", "/investor"]) {
    test(`${route} does not return a server error`, async ({ page }) => {
      const response = await page.goto(route);
      expect(response?.status() ?? 0).toBeLessThan(500);
    });
  }
});
