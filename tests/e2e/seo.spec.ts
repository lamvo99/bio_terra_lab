import { expect, test } from "@playwright/test";

test("homepage exposes a keyword-focused title and H1", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Terrarium That Lasts/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Build a terrarium that lasts");
});

test("hub pages use descriptive search-facing titles", async ({ page }) => {
  await page.goto("/blog", { waitUntil: "domcontentloaded" });
  await expect(page).toHaveTitle(/Terrarium & Paludarium Blog/);
  await page.goto("/guides", { waitUntil: "domcontentloaded" });
  await expect(page).toHaveTitle(/Terrarium & Paludarium Guides/);
  await page.goto("/plants", { waitUntil: "domcontentloaded" });
  await expect(page).toHaveTitle(/Terrarium Plant Database/);
});

test("guides index exposes an onboarding path", async ({ page }) => {
  await page.goto("/guides", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: "Start with the container, then the layers, then the plants." })).toBeVisible();
  await expect(page.getByRole("link", { name: /Choose the container/ })).toHaveAttribute("href", "/guides/choose-container");
  await expect(page.getByRole("link", { name: /Build the layers/ })).toHaveAttribute("href", "/guides/drainage-layer");
});

test("article shows related plants and FAQ answers without FAQPage markup", async ({ page }) => {
  await page.goto("/blog/beginner-closed-terrarium", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: "Plants in this essay" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "The next useful step" })).toBeVisible();
  await expect(page.getByRole("img", { name: /Cross-section diagram of a closed terrarium/i })).toBeVisible();
  const jsonLd = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(jsonLd.some((value) => value.includes('"Article"'))).toBe(true);
  expect(jsonLd.some((value) => value.includes('"FAQPage"'))).toBe(false);
  expect(jsonLd.some((value) => value.includes('"Question"'))).toBe(false);
});

test("the new watering article renders with a diagram and visible answers", async ({ page }) => {
  await page.goto("/blog/how-often-to-water-a-terrarium", { waitUntil: "load" });
  await expect(page.getByRole("heading", { level: 1 })).toContainText("How Often Should You Water a Terrarium");
  await expect(page.getByRole("heading", { name: "The short answer" })).toBeVisible();
  await expect(page.getByRole("img", { name: /Cross-section diagram of a closed terrarium/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Common questions" })).toBeVisible();
});

test("the main build guide keeps FAQ answers visible without FAQPage markup", async ({ page }) => {
  await page.goto("/guides/build-closed-terrarium", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: "Common questions" })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "How often should I water a new closed terrarium?" }),
  ).toBeVisible();
  const jsonLd = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(jsonLd.some((value) => value.includes('"Article"'))).toBe(true);
  expect(jsonLd.some((value) => value.includes('"FAQPage"'))).toBe(false);
  expect(jsonLd.some((value) => value.includes('"Question"'))).toBe(false);
});

test("RSS feed returns the latest articles and guides", async ({ request }) => {
  const response = await request.get("/feed.xml");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("application/rss+xml");
  const body = await response.text();
  expect(body).toContain("<rss version=\"2.0\"");
  expect(body).toContain("<channel>");
  expect(body).toContain("<item>");
  expect(body).toContain("A Beginner");
});
