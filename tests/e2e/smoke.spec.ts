import { expect, test, type Page } from "@playwright/test";

const consoleErrors: string[] = [];

test.beforeEach(({ page }) => {
  consoleErrors.length = 0;
  page.on("console", (message) => {
    if (message.type() === "error") {
      const text = message.text();
      // Ignore browser-level noise that is not produced by the app.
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
  // Wait for hydration and local assets before the first click. Without this,
  // a click can land before Next.js has attached its client navigation handler.
  await page.waitForLoadState("networkidle");
}

async function assertNoConsoleErrors() {
  expect(consoleErrors, `Console errors:\n${consoleErrors.join("\n")}`).toEqual([]);
}

async function assertNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    return doc.scrollWidth - doc.clientWidth;
  });
  expect(overflow).toBeLessThanOrEqual(1);
}

test("homepage renders with real content and no console errors", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Build your own");
  await expect(page.getByText("Plant records")).toBeVisible();
  await expect(page.getByText("Inside the field guide")).toBeVisible();
  const heroImage = page.locator("main img").first();
  await expect(heroImage).toBeVisible();
  const width = await heroImage.evaluate((element) => (element as HTMLImageElement).naturalWidth);
  expect(width).toBeGreaterThan(0);
  await assertNoHorizontalOverflow(page);
  await assertNoConsoleErrors();
});

test("main navigation reaches the plant database", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "Desktop navigation check");
  await open(page, "/");
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Plant database" }).click();
  await expect(page).toHaveURL(/\/plants$/, { timeout: 20_000 });
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Species records");
});

test("search dialog returns results and navigates", async ({ page }) => {
  await open(page, "/");
  const desktopSearch = page.locator("header").getByRole("button", { name: "Search" }).first();
  if (await desktopSearch.isVisible()) {
    await desktopSearch.click();
  } else {
    await page.locator("header").getByRole("button", { name: "Search" }).click();
  }
  const input = page.getByLabel("Search query");
  await input.fill("moss");
  await expect(page.getByRole("listbox", { name: "Search results" })).toBeVisible({ timeout: 15_000 });
  const firstResult = page.getByRole("option").first();
  await expect(firstResult).toBeVisible();
  await firstResult.click();
  await expect(page).not.toHaveURL(/\/$/);
});

test("plant directory filters and opens a detail page", async ({ page }) => {
  await open(page, "/plants");
  await expect(page.getByText(/records/).first()).toBeVisible();
  const filtersButton = page.getByRole("button", { name: /^Filters/ });
  if (await filtersButton.isVisible()) await filtersButton.click();
  await page.getByLabel("Plant group").selectOption("fern");
  await expect(page).toHaveURL(/group=fern/);
  await expect(page.getByRole("heading", { name: "Boston fern" })).toBeVisible();
  await page.getByRole("heading", { name: "Boston fern" }).getByRole("link").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Boston fern");
  await expect(page.getByText("At a glance")).toBeVisible();
  await assertNoHorizontalOverflow(page);
});

test("material detail shows properties and sources", async ({ page }) => {
  await open(page, "/materials");
  await page.getByRole("heading", { name: "Pumice" }).getByRole("link").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Pumice");
  await expect(page.getByText("Drainage").first()).toBeVisible();
  await expect(page.getByRole("heading", { name: /Sources/ })).toBeVisible();
});

test("blog listing and article body render", async ({ page }) => {
  await open(page, "/blog");
  await page.getByRole("link", { name: /A Beginner's Guide to Building a Closed Terrarium/i }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Why it works" })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Sources/ })).toBeVisible();
});

test("scape detail lists plants and build steps", async ({ page }) => {
  await page.goto("/scapes/misty-ravine");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Misty Ravine");
  await expect(page.getByRole("heading", { name: "Planting plan" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Build sequence" })).toBeVisible();
});

test("ecosystem detail renders a photographic hero and key conditions", async ({ page }) => {
  await page.goto("/terrarium-types/closed-tropical");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Closed tropical terrarium");
  await expect(page.getByRole("heading", { name: "Conditions this ecosystem creates" })).toBeVisible();
  const heroImage = page.locator("header img").first();
  await expect(heroImage).toBeVisible();
  const width = await heroImage.evaluate((element) => (element as HTMLImageElement).naturalWidth);
  expect(width).toBeGreaterThan(0);
  await assertNoHorizontalOverflow(page);
});

test("plant detail exposes image credit when a licensed photo exists", async ({ page }) => {
  await page.goto("/plants/ficus-pumila");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Creeping fig");
  await expect(page.getByText(/Wikimedia Commons/i).first()).toBeVisible();
});

test("terrarium size calculator returns correct volume and rejects invalid input", async ({ page }) => {
  await page.goto("/tools/terrarium-size-calculator");
  await page.getByRole("spinbutton", { name: "Width", exact: true }).fill("30");
  await page.getByRole("spinbutton", { name: "Length / depth" }).fill("30");
  await page.getByRole("spinbutton", { name: "Height", exact: true }).fill("30");
  await expect(page.getByText("27", { exact: false }).first()).toBeVisible();

  await page.getByRole("spinbutton", { name: "Width", exact: true }).fill("0");
  await expect(page.locator("#width-error")).toContainText("greater than zero");
});

test("substrate calculator scales a recipe", async ({ page }) => {
  await page.goto("/tools/substrate-calculator");
  await page.getByRole("spinbutton", { name: "Target volume" }).fill("6");
  await page.getByRole("spinbutton", { name: "Waste allowance" }).fill("10");
  await expect(page.getByText("6.6", { exact: false }).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "Shopping list" })).toBeVisible();
});

test("compatibility checker produces a score and warnings", async ({ page }) => {
  await page.goto("/tools/plant-compatibility");
  await page.getByRole("searchbox", { name: "Search plants" }).fill("Fittonia");
  await page.getByRole("checkbox").first().check();
  await expect(page.getByText(/\/100/)).toBeVisible();
  await expect(page.getByText(/heuristic/i).first()).toBeVisible();
});

test("404 page renders", async ({ page }) => {
  await page.goto("/this-page-does-not-exist");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("grown over");
});

test("mobile menu opens and navigates", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "Mobile-only navigation check");
  await open(page, "/");
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.getByRole("navigation", { name: "Mobile navigation" });
  await expect(menu).toBeVisible();
  await menu.getByRole("link", { name: "Guides" }).click();
  await expect(page).toHaveURL(/\/guides$/, { timeout: 30_000 });
  await assertNoHorizontalOverflow(page);
});

test("studio route loads", async ({ page }) => {
  const response = await page.goto("/studio", { waitUntil: "domcontentloaded" });
  expect(response?.status()).toBeLessThan(500);
  await expect(page.locator("body")).toContainText(/Sanity|BioTerraLab|Sign in/i, { timeout: 30_000 });
});
