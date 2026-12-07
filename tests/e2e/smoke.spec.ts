import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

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
  await page.waitForLoadState("networkidle");
  await page.waitForFunction(() => document.documentElement.dataset.hydrated === "true", { timeout: 15_000 });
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
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Build a terrarium that lasts");
  await expect(page.getByRole("heading", { name: "A plant list is not a habitat." })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Measure before you build." })).toBeVisible();
  const heroImage = page.locator("main img").first();
  await expect(heroImage).toBeVisible();
  const width = await heroImage.evaluate((element) => (element as HTMLImageElement).naturalWidth);
  expect(width).toBeGreaterThan(0);
  await assertNoHorizontalOverflow(page);
  await assertNoConsoleErrors();
});

test("theme toggle persists across navigation", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "Desktop theme toggle check");
  await open(page, "/");
  const toggle = page.getByRole("button", { name: /Switch to dark theme|Switch to light theme/ });
  await expect(toggle).toBeVisible();
  const initial = await page.evaluate(() => document.documentElement.dataset.theme);
  await toggle.click();
  const changed = await page.evaluate(() => document.documentElement.dataset.theme);
  expect(changed).not.toBe(initial);
  await page.goto("/plants");
  await page.waitForLoadState("networkidle");
  const persisted = await page.evaluate(() => document.documentElement.dataset.theme);
  expect(persisted).toBe(changed);
  await page.getByRole("button", { name: /Switch to (dark|light) theme/ }).click();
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
  await page.getByRole("main").getByRole("link", { name: "Ferns", exact: true }).click();
  await expect(page).toHaveURL(/\/ferns$/, { timeout: 30_000 });
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("heading", { name: "Boston fern" })).toBeVisible();
  await page.getByRole("heading", { name: "Boston fern" }).getByRole("link").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Boston fern");
  await expect(page.getByText("Field note").first()).toBeVisible();
  await assertNoHorizontalOverflow(page);
});

test("mobile filter disclosure opens the database filters", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "Mobile-only filter check");
  await open(page, "/plants");
  const button = page.getByRole("button", { name: /^Filters/ });
  await expect(button).toHaveAttribute("aria-expanded", "false");
  await button.click();
  await expect(button).toHaveAttribute("aria-expanded", "true", { timeout: 10_000 });
  await expect(page.getByLabel("Plant group")).toBeVisible();
  await expect(page.getByLabel("Difficulty")).toBeVisible();
  await expect(page.getByLabel("Pet safety")).toBeVisible();
});

test("compatibility checker searches and selects plants with a combobox", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "Desktop combobox check");
  await open(page, "/tools/plant-compatibility");
  const input = page.getByRole("combobox", { name: /Search the plant list/i });
  await input.fill("ficus");
  const options = page.getByRole("listbox", { name: "Plant options" }).getByRole("option");
  await expect(options.first()).toBeVisible();
  await options.first().click();
  await expect(page.getByText(/Remove /).first()).toBeVisible();
  await expect(page.getByText(/1\/8 selected/)).toBeVisible();
  await expect(page).toHaveURL(/plants=/);
});

test("plant comparison tray and comparison page work", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "Desktop comparison check");
  await open(page, "/plants");
  await page.getByRole("button", { name: /^Add .* to comparison$/ }).first().click();
  await page.getByRole("button", { name: /^Add .* to comparison$/ }).first().click();
  await expect(page.getByRole("complementary", { name: "Plant comparison tray" })).toContainText("2/4");
  const compareLink = page.getByRole("link", { name: /Compare 2 plants/ });
  const href = await compareLink.getAttribute("href");
  expect(href).toMatch(/^\/plants\/compare\?ids=/);
  await page.goto(href!);
  await expect(page).toHaveURL(/\/plants\/compare\?ids=/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Compare plants");
  await expect(page.getByRole("columnheader")).toHaveCount(3);
  await expect(page.getByRole("link", { name: "Check compatibility" })).toBeVisible();
});

test("volume calculator prefills the substrate calculator", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "Desktop workflow check");
  await open(page, "/tools/terrarium-size-calculator");
  await page.getByRole("spinbutton", { name: "Width", exact: true }).fill("30");
  await page.getByRole("spinbutton", { name: "Length / depth" }).fill("30");
  await page.getByRole("spinbutton", { name: "Height", exact: true }).fill("30");
  const link = page.getByRole("link", { name: /Use this volume in the substrate calculator/ });
  await expect(link).toBeVisible();
  const href = await link.getAttribute("href");
  expect(href).toMatch(/substrate-calculator\?volume=27/);
  await page.goto(href!);
  await expect(page).toHaveURL(/substrate-calculator\?volume=27/, { timeout: 15_000 });
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("spinbutton", { name: "Target volume" })).toHaveValue("27");
  await expect(page.getByText(/Prefilled with/)).toBeVisible();
});

test("plant detail prefills the scape builder", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "Desktop workflow check");
  await open(page, "/plants/ficus-pumila");
  await page.getByRole("link", { name: "Plan this plant in a scape" }).click();
  await expect(page).toHaveURL(/\/scapes\/planner\?plant=ficus-pumila/, { timeout: 15_000 });
  await page.waitForLoadState("networkidle");
  await expect(page.getByLabel("Scape name")).toHaveValue("Build for Creeping fig");
});

test("scape layout planner adds a plant and restores it after reload", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "Desktop layout planner check");
  await open(page, "/scapes/planner");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Scape layout planner");

  await page.getByRole("button", { name: "Add Creeping fig to layout" }).click();
  await expect(page.locator("[data-testid^='layout-item-']")).toHaveCount(1);
  await expect(page.getByRole("tab", { name: "Item" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("heading", { name: "Creeping fig" })).toBeVisible();
  await expect(page.getByText("Saved locally")).toBeVisible({ timeout: 10_000 });

  await page.reload();
  await page.waitForFunction(() => document.documentElement.dataset.hydrated === "true", { timeout: 15_000 });
  await expect(page.locator("[data-testid^='layout-item-']")).toHaveCount(1);
  await expect(page.getByText("Saved locally")).toBeVisible({ timeout: 10_000 });
});

test("scape layout planner switches to section and nudges with the keyboard", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "Desktop layout planner check");
  await open(page, "/scapes/planner");
  await page.getByRole("button", { name: "Add Creeping fig to layout" }).click();
  const item = page.locator("[data-testid^='layout-item-']").first();
  await expect(item).toBeVisible();
  await item.focus();
  await expect(item).toBeFocused();
  const xBefore = await page.getByRole("spinbutton", { name: "X cm", exact: true }).inputValue();
  await item.press("ArrowRight");
  await expect
    .poll(async () => Number(await page.getByRole("spinbutton", { name: "X cm", exact: true }).inputValue()))
    .toBeGreaterThan(Number(xBefore));

  await page.getByRole("button", { name: "Section" }).click();
  await expect(page.locator("[data-view='section']")).toBeVisible();
});

test("scape layout planner exports a valid JSON plan", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "Desktop layout planner check");
  await open(page, "/scapes/planner");
  await page.getByRole("button", { name: "Add Creeping fig to layout" }).click();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export JSON" }).click();
  const download = await downloadPromise;
  const path = await download.path();
  expect(path).toBeTruthy();
  const contents = await readFile(path!, "utf8");
  const parsed = JSON.parse(contents) as { kind: string; version: number; plan: { items: unknown[] } };
  expect(parsed.kind).toBe("bioterralab-scape-layout");
  expect(parsed.version).toBe(1);
  expect(parsed.plan.items).toHaveLength(1);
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

test("new bog and temperate-open ecosystem pages are classified correctly", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "Desktop ecosystem classification check");
  await page.goto("/terrarium-types/bog");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Bog tray");
  await expect(page.getByRole("heading", { name: "Conditions this ecosystem creates" })).toBeVisible();
  await page.goto("/terrarium-types/temperate-open");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Temperate open display");
  await expect(page.getByRole("heading", { name: "Conditions this ecosystem creates" })).toBeVisible();
});

test("guide checklist is interactive and anchors are readable", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "Desktop guide checklist check");
  await page.goto("/guides/build-closed-terrarium");
  const checkbox = page.getByRole("checkbox").first();
  await expect(checkbox).not.toBeChecked();
  await checkbox.check();
  await expect(checkbox).toBeChecked();
  const toc = page.getByRole("navigation", { name: "On this page" });
  if (await toc.isVisible()) {
    const link = toc.getByRole("link").first();
    await expect(link).toHaveAttribute("href", /^#(?!h-)/);
  }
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
  await page.getByRole("combobox", { name: /Search the plant list/i }).fill("Fittonia");
  await expect(page.getByRole("listbox", { name: "Plant options" })).toBeVisible();
  await page.getByRole("option").first().click();
  await expect(page.getByText(/\/100/)).toBeVisible();
  await expect(page.getByText(/heuristic/i).first()).toBeVisible();
});

test("symptom checker routes a visible sign to a cause and first moves", async ({ page }) => {
  await page.goto("/tools/symptom-checker");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Symptom Checker");
  await page.getByRole("combobox", { name: "Where is the problem?" }).selectOption("leaves");
  await page.getByText("Leaf tips are brown and crispy", { exact: true }).click();
  await expect(page.getByRole("heading", { name: "Leaf tips are brown and crispy" })).toBeVisible();
  await expect(page.getByText("First three moves", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Read the full problem record" })).toBeVisible();
});

test("care journal saves a check-in across a reload", async ({ page }) => {
  await page.goto("/tools/maintenance-planner");
  const note = page.getByLabel("What changed?");
  await note.fill("E2E check-in: glass cleared by midday.");
  await page.getByRole("button", { name: "Save check-in" }).click();
  await expect(page.getByText("E2E check-in: glass cleared by midday.")).toBeVisible();
  await page.reload();
  await expect(page.getByText("E2E check-in: glass cleared by midday.")).toBeVisible();
  await page.getByRole("button", { name: /Delete check-in from/ }).first().click();
  await expect(page.getByText("E2E check-in: glass cleared by midday.")).toHaveCount(0);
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

test("studio route loads", async ({ page }, testInfo) => {
  testInfo.setTimeout(180_000);
  const response = await page.goto("/studio", { waitUntil: "domcontentloaded", timeout: 120_000 });
  expect(response?.status()).toBeLessThan(500);
  await expect(page.locator("body")).toContainText(/Sanity|BioTerraLab|Sign in/i, {
    timeout: 120_000,
  });
});
