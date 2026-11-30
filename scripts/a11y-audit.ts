import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const routes = ["/", "/plants", "/plants/ficus-pumila", "/plants/compare?ids=plant-ficus-pumila,plant-asplenium-nidus", "/scapes/planner", "/tools/plant-compatibility", "/blog", "/guides/build-closed-terrarium", "/privacy", "/terrarium-types/paludarium"];

async function main() {
const browser = await chromium.launch();
const findings: { route: string; theme: string; id: string; impact: string; nodes: number; help: string }[] = [];

for (const theme of ["light", "dark"] as const) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: theme });
  for (const route of routes) {
    const page = await context.newPage();
    await page.goto("http://localhost:3000" + route, { waitUntil: "networkidle" });
    await page.addScriptTag({ content: axeSource });
    const result = await page.evaluate(async () => {
      // @ts-expect-error injected axe
      const axe = window.axe;
      return axe.run(document, {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] },
      });
    });
    for (const violation of result.violations) {
      findings.push({
        route,
        theme,
        id: violation.id,
        impact: violation.impact ?? "unknown",
        nodes: violation.nodes.length,
        help: violation.help,
      });
    }
    await page.close();
  }
  await context.close();
}
await browser.close();

console.log(JSON.stringify({ routes: routes.length, themes: 2, findings }, null, 2));
if (findings.some((finding) => finding.impact === "critical" || finding.impact === "serious")) {
  process.exitCode = 1;
}
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
