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
  await page.waitForFunction(() => document.documentElement.dataset.hydrated === "true", { timeout: 15_000 });
}

async function assertNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    return doc.scrollWidth - doc.clientWidth;
  });
  expect(overflow).toBeLessThanOrEqual(1);
}

async function assertNoConsoleErrors() {
  expect(consoleErrors, `Console errors:\n${consoleErrors.join("\n")}`).toEqual([]);
}

test("world map filters, previews and opens a region", async ({ page }) => {
  await open(page, "/world");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Explore the living world");
  const map = page.getByTestId("world-map");
  await expect(map.getByRole("button")).toHaveCount(25);
  const mapImage = map.locator("img").first();
  await expect(mapImage).toBeVisible();
  expect(await mapImage.evaluate((element) => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  const preview = page.getByTestId("world-preview");
  await expect(preview.getByRole("heading", { name: "Amazon Rainforest" })).toBeVisible();
  const previewImage = preview.locator("img").first();
  await expect(previewImage).toBeVisible();
  expect(await previewImage.evaluate((element) => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);

  await page.getByRole("group", { name: "Biome", exact: true }).getByRole("button", { name: /^Desert/ }).click();
  await expect(map.getByRole("button")).toHaveCount(6);
  await expect(page.getByTestId("world-preview").getByRole("heading", { name: "Sahara Desert" })).toBeVisible();

  await page.getByRole("button", { name: "Reset filters" }).first().click();
  await page.getByLabel("Search locations").fill("quetzal");
  await expect(map.getByRole("button")).toHaveCount(1);
  await expect(page.getByTestId("world-preview").getByRole("heading", { name: "Monteverde Cloud Forest" })).toBeVisible();

  await page.getByLabel("Search locations").fill("svalbard");
  await expect(map.getByRole("button")).toHaveCount(1);
  await expect(map.getByRole("button", { name: /^Svalbard/ })).toBeVisible();
  await expect(page.getByTestId("world-preview").getByRole("heading", { name: "Svalbard" })).toBeVisible();

  await page.getByTestId("world-preview").getByRole("link", { name: "Explore Svalbard" }).click();
  await expect(page).toHaveURL(/\/world\/svalbard$/, { timeout: 20_000 });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Svalbard");
  await expect(page.getByRole("heading", { name: "Where and what it is" })).toBeVisible();
  await assertNoHorizontalOverflow(page);
  await assertNoConsoleErrors();
});

test("region scene records species and field notes in the local journal", async ({ page }) => {
  await open(page, "/world/amazon-rainforest");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Amazon Rainforest");
  await expect(page.getByTestId("region-journal-status")).toContainText("Saved in your journal", { timeout: 10_000 });
  await expect(page.getByText("Real landscape photograph").first()).toBeVisible();
  const heroImage = page.getByTestId("region-hero").locator("img").first();
  await expect(heroImage).toBeVisible();
  expect(await heroImage.evaluate((element) => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  const sceneImage = page.locator("#scene img").first();
  await expect(sceneImage).toBeVisible();
  expect(await sceneImage.evaluate((element) => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);

  const jaguar = page.getByRole("button", { name: /^Jaguar on the riverbank/ }).first();
  await jaguar.scrollIntoViewIfNeeded();
  await jaguar.click();
  await expect(page.getByText("Note saved").first()).toBeVisible();
  await expect(page.getByText(/Linked species.*discovered/)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Jaguar on the riverbank", exact: true })).toBeVisible();

  await page.goto("/world/journal");
  await page.waitForLoadState("networkidle");
  await page.waitForFunction(() => document.documentElement.dataset.hydrated === "true", { timeout: 15_000 });
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Your journey through the living world");
  await expect(page.getByRole("link", { name: "Amazon Rainforest", exact: true }).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "Jaguar", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Jaguar on the riverbank", exact: true })).toBeVisible();
  await expect(page.getByTestId("journal-local-notice")).toContainText("not synced across devices");

  // Persistence across a reload proves localStorage, not in-memory state, is the source.
  await page.reload();
  await page.waitForLoadState("networkidle");
  await page.waitForFunction(() => document.documentElement.dataset.hydrated === "true", { timeout: 15_000 });
  await expect(page.getByRole("heading", { name: "Jaguar", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Jaguar on the riverbank", exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Reset journal" }).click();
  await page.getByRole("button", { name: "Confirm reset journal" }).click();
  await expect(page.getByRole("heading", { name: "Jaguar", exact: true })).toHaveCount(0);
  await expect(page.getByText("No locations visited yet")).toBeVisible();
  await expect(page.getByText("No field notes collected yet")).toBeVisible();
  await assertNoConsoleErrors();
});

test("empty journal shows graceful states and a local-only storage notice", async ({ page }) => {
  await open(page, "/world/journal");
  await expect(page.getByText("No locations visited yet")).toBeVisible();
  await expect(page.getByText("No ecosystems explored yet")).toBeVisible();
  await expect(page.getByText("No species discovered yet")).toBeVisible();
  await expect(page.getByText("No field notes collected yet")).toBeVisible();
  await expect(page.getByTestId("journal-local-notice")).toContainText("localStorage");
  await expect(page.getByTestId("journal-local-notice")).toContainText("not synced across devices");

  await page.getByRole("link", { name: "Explore the world map" }).first().click();
  await expect(page).toHaveURL(/\/world$/, { timeout: 20_000 });
});

test("non-detailed region renders a complete field guide with valid links", async ({ page }) => {
  await open(page, "/world/gobi-desert");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Gobi Desert");
  for (const id of [
    "scene",
    "geography",
    "climate",
    "ecosystem",
    "species",
    "adaptations",
    "conservation",
    "field-activities",
    "connections",
    "references",
  ]) {
    await expect(page.locator(`#${id}`), `section #${id}`).toBeVisible();
  }
  await expect(page.getByText("What kind of place is this?").first()).toBeVisible();
  await expect(page.locator("#scene").getByText("Real landscape photograph")).toBeVisible();
  const sceneImage = page.locator("#scene img").first();
  await expect(sceneImage).toBeVisible();
  expect(await sceneImage.evaluate((element) => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(
    page.locator("#species").getByRole("heading", { name: "Wild Bactrian camel", exact: true }).first(),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "References and further reading" })).toBeVisible();

  const referenceLinks = page.locator("#references a");
  await expect(referenceLinks.first()).toBeVisible();
  expect(await referenceLinks.count()).toBeGreaterThanOrEqual(2);
  for (const link of await referenceLinks.all()) {
    await expect(link).toHaveAttribute("href", /^https?:\/\//);
    await expect(link).toHaveAttribute("target", "_blank");
  }

  const connectionLinks = page.locator("#connections a");
  expect(await connectionLinks.count()).toBeGreaterThan(0);
  for (const link of await connectionLinks.all()) {
    const href = await link.getAttribute("href");
    expect(href).toMatch(/^\/(plants|terrarium-types|guides|blog|glossary|scapes|world)\//);
    expect(href).not.toContain("undefined");
  }
  await expect(page.locator("#connections").getByRole("link", { name: /Window haworthia/ }).first()).toBeVisible();
  await assertNoHorizontalOverflow(page);
  await assertNoConsoleErrors();
});

test("field activities quiz and climate comparison respond to input", async ({ page }) => {
  await open(page, "/world");
  const quiz = page.locator("section[aria-labelledby='biome-quiz-heading']");
  await quiz.scrollIntoViewIfNeeded();
  await expect(quiz.getByRole("heading", { name: "Which biome is Amazon Rainforest?" })).toBeVisible();
  await quiz.getByRole("button", { name: "Rainforest", exact: true }).click();
  await expect(quiz.getByText("Correct.")).toBeVisible();
  await quiz.getByRole("button", { name: "Next question" }).click();
  await expect(quiz.getByRole("heading", { name: "Which biome is Sahara Desert?" })).toBeVisible();
  await quiz.getByRole("button", { name: "Desert", exact: true }).click();
  await expect(quiz.getByText("Correct.")).toBeVisible();

  const compare = page.locator("section[aria-labelledby='climate-compare-heading']");
  await compare.getByLabel("First region").selectOption("svalbard");
  await compare.getByLabel("Second region").selectOption("namib-desert");
  await expect(compare.getByRole("heading", { name: "Svalbard", exact: true })).toBeVisible();
  await expect(compare.getByRole("heading", { name: "Namib Desert", exact: true })).toBeVisible();
  await expect(compare.getByText("Polar tundra (Köppen ET)", { exact: false })).toBeVisible();
  await expect(compare.getByText("Coastal fog desert", { exact: false })).toBeVisible();
  await assertNoConsoleErrors();
});

test("region pages include biome-specific terrarium build guides and plant links", async ({ page }) => {
  await open(page, "/world/sahara-desert");
  await expect(page.locator("#model-3d")).toHaveCount(0);
  const guide = page.locator("#build-guide");
  await expect(guide.getByRole("heading", { name: "Build a desert-inspired ecosystem at home" })).toBeVisible();
  await expect(guide.getByText("Desert terrarium", { exact: true })).toBeVisible();
  await expect(guide.getByRole("heading", { name: "Conditions to aim for" })).toBeVisible();
  await expect(guide.getByRole("heading", { name: "Step-by-step build" })).toBeVisible();
  await expect(guide.getByRole("heading", { name: "Common mistakes" })).toBeVisible();
  const haworthia = guide.getByRole("link", { name: /Window haworthia/ }).first();
  await expect(haworthia).toBeVisible();
  await expect(haworthia).toHaveAttribute("href", "/plants/haworthia-cooperi");
  const substrate = guide.getByRole("link", { name: /Arid succulent mix/ }).first();
  await expect(substrate).toHaveAttribute("href", "/substrates/arid-succulent-mix");

  for (const [slug, heading] of [
    ["amazon-rainforest", "Build a rainforest-inspired ecosystem at home"],
    ["great-barrier-reef", "Build a coral reef-inspired ecosystem at home"],
    ["swiss-alps", "Build an alpine-inspired ecosystem at home"],
  ] as const) {
    await open(page, `/world/${slug}`);
    await expect(page.locator("#model-3d")).toHaveCount(0);
    await expect(page.locator("#build-guide").getByRole("heading", { name: heading, exact: true })).toBeVisible();
    await expect(page.locator("#build-guide").getByText("Collect ethically, keep wildlife wild")).toBeVisible();
  }
  await assertNoConsoleErrors();
});

test("world map and region scene work on mobile without overflow", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "Mobile World check");
  await open(page, "/world");
  await assertNoHorizontalOverflow(page);

  await page.getByLabel("Search locations").fill("monteverde");
  const map = page.getByTestId("world-map");
  const marker = map.getByRole("button", { name: /^Monteverde Cloud Forest/ });
  await expect(marker).toBeVisible();
  await marker.click();
  await page.getByTestId("world-preview").getByRole("link", { name: "Explore Monteverde Cloud Forest" }).click();
  await expect(page).toHaveURL(/\/world\/monteverde-cloud-forest$/, { timeout: 20_000 });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Monteverde Cloud Forest");
  await assertNoHorizontalOverflow(page);

  const quetzal = page.getByRole("button", { name: /^Resplendent quetzal/ }).first();
  await quetzal.scrollIntoViewIfNeeded();
  await quetzal.click();
  await expect(page.getByText("Note saved").first()).toBeVisible();
  await expect(page.getByText(/Linked species.*discovered/)).toBeVisible();
  await assertNoHorizontalOverflow(page);
  await assertNoConsoleErrors();
});
