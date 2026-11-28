import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const BASE = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3000";
const OUT = "screenshots";

const targets: { path: string; name: string; fullPage?: boolean }[] = [
  { path: "/", name: "home" },
  { path: "/plants", name: "plants" },
  { path: "/plants/ficus-pumila", name: "plant-detail" },
  { path: "/blog/beginner-closed-terrarium", name: "article" },
  { path: "/scapes/misty-ravine", name: "scape" },
  { path: "/tools/terrarium-size-calculator", name: "tool" },
  { path: "/terrarium-types", name: "ecosystems" },
  { path: "/terrarium-types/closed-tropical", name: "ecosystem-detail" },
  { path: "/materials", name: "materials" },
  { path: "/studio", name: "studio", fullPage: false },
];

const viewports = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
];

async function main() {
  mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const report: { page: string; viewport: string; overflow: number; errors: string[] }[] = [];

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

      await page.goto(`${BASE}${target.path}`, { waitUntil: "networkidle", timeout: 60_000 });
      await page.waitForTimeout(500);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      await page.screenshot({
        path: `${OUT}/${target.name}-${viewport.name}.png`,
        fullPage: target.fullPage !== false,
      });
      report.push({ page: target.name, viewport: viewport.name, overflow, errors });
      await page.close();
    }
    await context.close();
  }

  await browser.close();
  console.table(report);
  const problems = report.filter((row) => row.overflow > 1 || row.errors.length > 0);
  if (problems.length) {
    console.error(JSON.stringify(problems, null, 2));
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
