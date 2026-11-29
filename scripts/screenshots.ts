import { chromium } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";

const BASE = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3000";
const OUT = "screenshots";

const targets: { path: string; name: string; fullPage?: boolean }[] = [
  { path: "/", name: "home" },
  { path: "/plants", name: "plants" },
  { path: "/plants/ficus-pumila", name: "plant-detail" },
  { path: "/plants/taxiphyllum-barbieri", name: "plant-detail-no-photo" },
  { path: "/moss", name: "moss" },
  { path: "/ferns", name: "ferns" },
  { path: "/materials", name: "materials" },
  { path: "/materials/pumice", name: "material-detail" },
  { path: "/substrates", name: "substrates" },
  { path: "/substrates/closed-tropical-mix", name: "substrate-detail" },
  { path: "/terrarium-types", name: "ecosystems" },
  { path: "/terrarium-types/closed-tropical", name: "ecosystem-detail" },
  { path: "/scapes", name: "scapes" },
  { path: "/scapes/misty-ravine", name: "scape-detail" },
  { path: "/guides", name: "guides" },
  { path: "/guides/build-closed-terrarium", name: "guide-detail" },
  { path: "/blog", name: "blog" },
  { path: "/blog/beginner-closed-terrarium", name: "article-detail" },
  { path: "/blog/preventing-mold", name: "article-detail-no-photo" },
  { path: "/problems", name: "problems" },
  { path: "/problems/mould-substrate", name: "problem-detail" },
  { path: "/glossary", name: "glossary" },
  { path: "/glossary/false-bottom", name: "glossary-detail" },
  { path: "/indoor-green-spaces", name: "indoor-spaces" },
  { path: "/indoor-green-spaces/window-side-scene", name: "indoor-detail" },
  { path: "/tools", name: "tools" },
  { path: "/tools/terrarium-size-calculator", name: "tool-size-calculator" },
  { path: "/tools/substrate-calculator", name: "tool-substrate-calculator" },
  { path: "/search?q=moss", name: "search-results" },
  { path: "/privacy", name: "privacy-policy" },
  { path: "/terms", name: "terms" },
  { path: "/editorial-policy", name: "editorial-policy" },
  { path: "/does-not-exist", name: "not-found" },
  { path: "/studio", name: "studio", fullPage: false },
];

const viewports = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
];

async function loadLazyAssets(page: import("@playwright/test").Page) {
  await page.evaluate(async () => {
    await new Promise<void>((resolve) => {
      let y = 0;
      const step = 600;
      const timer = window.setInterval(() => {
        window.scrollBy(0, step);
        y += step;
        if (y >= document.documentElement.scrollHeight) {
          window.clearInterval(timer);
          window.scrollTo(0, 0);
          resolve();
        }
      }, 80);
    });
  });
  await page.evaluate(async () => {
    const images = Array.from(document.images);
    for (const image of images) image.loading = "eager";
    await Promise.all(images.map((image) => image.decode().catch(() => undefined)));
  });
  await page
    .waitForFunction(
      () => Array.from(document.images).every((image) => !image.src || (image.complete && image.naturalWidth > 0)),
      { timeout: 20_000 },
    )
    .catch(() => undefined);
  await page.waitForTimeout(1_000);
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const report: { page: string; viewport: string; overflow: number; errors: string[]; file: string }[] = [];

  for (const viewport of viewports) {
    const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height } });
    for (const target of targets) {
      if (viewport.name === "mobile" && target.name === "studio") continue;
      const page = await context.newPage();
      const errors: string[] = [];
      page.on("console", (message) => {
        if (message.type() === "error" && !/favicon|Failed to load resource/.test(message.text())) errors.push(message.text());
      });
      page.on("pageerror", (error) => errors.push(error.message));

      await page.goto(`${BASE}${target.path}`, { waitUntil: "networkidle", timeout: 90_000 });
      await page.waitForTimeout(400);
      await loadLazyAssets(page);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      const file = `${OUT}/${target.name}-${viewport.name}.jpg`;
      await page.screenshot({
        path: file,
        fullPage: target.fullPage !== false,
        type: "jpeg",
        quality: 82,
      });
      report.push({ page: target.name, viewport: viewport.name, overflow, errors, file });
      console.log(`${viewport.name.padEnd(7)} ${target.name.padEnd(26)} ${file}`);
      await page.close();
    }
    await context.close();
  }

  // Search overlay, desktop
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
    await page.locator("header").getByRole("button", { name: "Search" }).first().click();
    await page.getByRole("textbox", { name: "Search query" }).fill("moss");
    await page.getByRole("listbox", { name: "Search results" }).waitFor({ timeout: 20_000 });
    await page.waitForTimeout(500);
    const file = `${OUT}/search-overlay-desktop.jpg`;
    await page.screenshot({ path: file, type: "jpeg", quality: 82 });
    console.log(`desktop search-overlay               ${file}`);
    await context.close();
  }

  // Mobile navigation open
  {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("navigation", { name: "Mobile navigation" }).waitFor();
    await page.waitForTimeout(400);
    const file = `${OUT}/mobile-navigation-open.jpg`;
    await page.screenshot({ path: file, type: "jpeg", quality: 82 });
    console.log(`mobile  mobile-navigation-open        ${file}`);
    await context.close();
  }

  // Mobile plant filters open
  {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    await page.goto(`${BASE}/plants`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /^Filters/ }).click();
    await page.waitForTimeout(400);
    const file = `${OUT}/plants-filters-open-mobile.jpg`;
    await page.screenshot({ path: file, type: "jpeg", quality: 82 });
    console.log(`mobile  plants-filters-open           ${file}`);
    await context.close();
  }

  await browser.close();

  writeFileSync(
    `${OUT}/INDEX.md`,
    [
      "# BioTerraLab UI screenshots",
      "",
      `Captured: ${new Date().toISOString()}`,
      `Base URL: ${BASE}`,
      "",
      "Each page was captured at 1440×900 (desktop) and 390×844 (mobile) unless noted.",
      "Full-page screenshots include lazy-loaded images.",
      "",
      "| Area | Desktop | Mobile |",
      "|---|---|---|",
      ...targets
        .filter((target) => target.name !== "studio")
        .map((target) => `| ${target.name} | ${target.name}-desktop.jpg | ${target.name}-mobile.jpg |`),
      "| studio | studio-desktop.jpg | — |",
      "| search overlay | search-overlay-desktop.jpg | — |",
      "| mobile navigation | — | mobile-navigation-open.jpg |",
      "| plant filters open | — | plants-filters-open-mobile.jpg |",
      "",
    ].join("\n"),
  );

  const problems = report.filter((row) => row.overflow > 1 || row.errors.length > 0);
  console.log(`\nCaptured ${report.length} page screenshots + 3 interaction screenshots.`);
  if (problems.length) {
    console.error(JSON.stringify(problems, null, 2));
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
