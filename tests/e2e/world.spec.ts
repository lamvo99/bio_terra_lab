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
  const fullDesertGuide = guide.getByRole("link", { name: "Open the full desert terrarium guide" });
  await expect(fullDesertGuide).toHaveAttribute("href", "/world/terrarium-guides/desert");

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

test("biome terrarium guide landing pages expose SEO metadata, structured data and internal links", async ({ page }) => {
  await open(page, "/world");
  await expect(page.getByRole("heading", { name: "Terrarium guides by biome" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Tropical rainforest terrarium/ }).first()).toHaveAttribute(
    "href",
    "/world/terrarium-guides/tropical-rainforest",
  );

  await open(page, "/world/terrarium-guides");
  await expect(page.getByRole("heading", { level: 1, name: "Terrarium guides by biome" })).toBeVisible();
  await expect(page).toHaveTitle("Biome Terrarium Guides: Rainforest to Desert | BioTerraLab");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/world\/terrarium-guides$/);
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /index, follow/);
  await expect(page.locator("#biome-guides a[href^='/world/terrarium-guides/']")).toHaveCount(9);
  const hubJson = await page.locator('script[type="application/ld+json"]').evaluateAll((nodes) =>
    nodes.map((node) => JSON.parse(node.textContent || "{}")),
  );
  expect(hubJson.some((data) => data["@type"] === "ItemList" && data.numberOfItems === 9)).toBe(true);

  await open(page, "/world/terrarium-guides/tropical-rainforest");
  await expect(
    page.getByRole("heading", { level: 1, name: "How to build a tropical rainforest terrarium" }),
  ).toBeVisible();
  await expect(page).toHaveTitle("Tropical Rainforest Terrarium: How to Build | BioTerraLab");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /tropical rainforest terrarium/i);
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /index, follow/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    /\/world\/terrarium-guides\/tropical-rainforest$/,
  );
  const graph = await page.locator('script[type="application/ld+json"]').evaluateAll((nodes) =>
    nodes.flatMap((node) => {
      const data = JSON.parse(node.textContent || "{}");
      return Array.isArray(data["@graph"]) ? data["@graph"] : [data];
    }),
  );
  const types = graph.map((item) => item["@type"]);
  expect(types).toEqual(expect.arrayContaining(["Article", "HowTo", "BreadcrumbList"]));
  expect(types).not.toContain("FAQPage");
  const article = graph.find((item) => item["@type"] === "Article");
  expect(article?.headline).toBe("How to build a tropical rainforest terrarium");
  expect(article?.dateModified).toBe("2026-12-30");
  const howTo = graph.find((item) => item["@type"] === "HowTo");
  expect(howTo?.step?.length).toBeGreaterThanOrEqual(4);
  await expect(page.getByRole("link", { name: "Open the Amazon Rainforest field guide" })).toHaveAttribute(
    "href",
    "/world/amazon-rainforest",
  );
  await expect(page.getByRole("link", { name: /Boston fern/ }).first()).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "What container is best for a tropical rainforest terrarium?" }),
  ).toBeVisible();

  await open(page, "/world/terrarium-guides/desert");
  await expect(page).toHaveTitle("Desert Terrarium Guide: How to Build One | BioTerraLab");
  await expect(page.getByRole("heading", { level: 1, name: "How to build a desert terrarium" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Use the Arid succulent mix recipe" })).toHaveAttribute(
    "href",
    "/substrates/arid-succulent-mix",
  );
  await expect(page.getByRole("link", { name: /Open the Sahara Desert field guide/ })).toHaveAttribute(
    "href",
    "/world/sahara-desert",
  );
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
