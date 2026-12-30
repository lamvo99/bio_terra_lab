import { expect, test, type Page } from "@playwright/test";

const consoleErrors: string[] = [];

test.beforeEach(({ page }) => {
  consoleErrors.length = 0;
  page.on("console", (message) => {
    if (message.type() === "error") {
      const text = message.text();
      if (/favicon|Failed to load resource.*404/i.test(text)) return;
      consoleErrors.push(text);
    }
  });
  page.on("pageerror", (error) => {
    consoleErrors.push(error.message);
  });
});

async function open(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  await page.waitForFunction(() => document.documentElement.dataset.hydrated === "true", { timeout: 30_000 });
}

test("homepage volume calculator updates the results and cross-section", async ({ page }) => {
  await open(page, "/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Build a terrarium that lasts");
  const hero = page.locator('section[aria-label="Container volume and cross-section"]');
  await expect(hero).toBeVisible();
  await expect(hero.getByRole("spinbutton", { name: /^Width/ })).toHaveValue("30");

  await hero.getByRole("spinbutton", { name: /^Width/ }).fill("40");
  await hero.getByRole("spinbutton", { name: /^Length/ }).fill("30");
  await hero.getByRole("spinbutton", { name: /^Height/ }).fill("30");

  await expect(hero.locator('svg[role="img"]')).toHaveAttribute("aria-label", /40 by 30 by 30/);
  await expect(hero.locator('[aria-live="polite"]')).toContainText("36");
  await expect(hero.getByText(/4\.32–7\.2 L/)).toBeVisible();

  await hero.getByRole("spinbutton", { name: /^Height/ }).fill("0");
  await expect(hero.getByRole("alert")).toContainText("greater than zero");
  await expect(hero.locator('svg[role="img"]')).toHaveCount(0);

  await hero.getByRole("spinbutton", { name: /^Height/ }).fill("30");
  await expect(hero.locator('svg[role="img"]')).toBeVisible();
  expect(consoleErrors).toEqual([]);
});

test("homepage lists all ten environments and filters the plant register", async ({ page }) => {
  await open(page, "/");
  const ecosystemSection = page.locator('section[aria-labelledby="ecosystems-heading"]');
  await expect(ecosystemSection.locator("table tbody tr")).toHaveCount(10);

  const plantSection = page.locator('section[aria-labelledby="plants-heading"]');
  const countLine = plantSection.locator("p[aria-live='polite']");
  const before = await countLine.innerText();
  expect(before).toContain("36");

  await plantSection.getByLabel("Pet safety").selectOption("toxic");
  const after = await countLine.innerText();
  expect(after).not.toBe(before);
  await expect(plantSection.getByText("No plants match these filters.")).toHaveCount(0);
  const rows = plantSection.locator("ul > li");
  await expect(rows.first()).toContainText("Toxic if ingested");
  expect(await rows.count()).toBeLessThanOrEqual(8);

  await plantSection.getByRole("button", { name: "Clear filters" }).click();
  await expect(countLine).toContainText("36");
  expect(consoleErrors).toEqual([]);
});

test("build detail uses readable HTML layer labels for its cross-section", async ({ page }) => {
  await open(page, "/scapes/desert-shelf");
  await expect(page.getByText("Annotated substrate cross-section").first()).toBeVisible();
  await expect(page.getByText("Horticultural sand").first()).toBeVisible();
  await expect(page.getByText("Akadama").first()).toBeVisible();
  await expect(page.getByText("Pumice").first()).toBeVisible();
  await expect(page.locator("main figure svg text")).toHaveCount(0);
  expect(consoleErrors).toEqual([]);
});

test("guide table of contents is visible on mobile", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "Mobile table-of-contents check");
  await open(page, "/guides/build-closed-terrarium");
  await expect(page.locator('nav[aria-label="On this page"]').first()).toBeVisible();
  await expect(page.locator('nav[aria-label="On this page"]').first()).toContainText("Common mistakes");
  expect(consoleErrors).toEqual([]);
});

test("redesigned pages do not overflow at 375, 768 or 1440 pixels", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "Viewport sweep runs once");
  test.setTimeout(120_000);
  const routes = [
    "/",
    "/plants",
    "/plants/nephrolepis-exaltata",
    "/tools",
    "/guides/build-closed-terrarium",
    "/scapes/desert-shelf",
  ];
  for (const route of routes) {
    await open(page, route);
    for (const width of [375, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(80);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${route} at ${width}px`).toBeLessThanOrEqual(1);
    }
  }
  expect(consoleErrors).toEqual([]);
});
