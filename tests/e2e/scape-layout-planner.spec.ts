import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

const STORAGE_KEY = "bioterralab:scape-layouts:v1";
const consoleErrors: string[] = [];

test.beforeEach(async ({ page }) => {
  consoleErrors.length = 0;
  page.on("console", (message) => {
    if (message.type() !== "error") return;
    if (/favicon|Failed to load resource.*404/i.test(message.text())) return;
    consoleErrors.push(message.text());
  });
  page.on("pageerror", (error) => consoleErrors.push(error.message));
});

test.afterEach(() => {
  expect(consoleErrors, `Console errors:\n${consoleErrors.join("\n")}`).toEqual([]);
});

async function openPlanner(page: Page) {
  await page.goto("/scapes/planner");
  await page.waitForFunction(() => document.documentElement.dataset.hydrated === "true", { timeout: 15_000 });
}

async function addPlant(page: Page, name = "Creeping fig") {
  await page.getByRole("tab", { name: "Add" }).click();
  await page.getByRole("button", { name: `Add ${name} to layout` }).click();
  await expect(page.locator("[data-testid^='layout-item-']")).toHaveCount(1);
}

async function addHardscape(page: Page, name = "Branching wood") {
  await page.getByRole("tab", { name: "Add" }).click();
  await page.getByRole("tab", { name: "Hardscape" }).click();
  await page.getByRole("button", { name: `Add ${name} to layout` }).click();
}

async function openBuild(page: Page) {
  await page.getByRole("tab", { name: "Build" }).click();
  await expect(page.getByText("Build details", { exact: true })).toBeVisible();
}

async function setSpin(page: Page, name: string | RegExp, value: string) {
  const input = page.getByRole("spinbutton", { name });
  await input.fill(value);
  await input.blur();
}

async function openCheck(page: Page) {
  await page.getByRole("tab", { name: /Check/ }).click();
  await expect(page.getByText("Plan check")).toBeVisible();
}

function validPlan(name = "Imported layout") {
  return {
    kind: "bioterralab-scape-layout",
    version: 1,
    unit: "cm",
    plan: {
      version: 1,
      updatedAt: new Date().toISOString(),
      settings: {
        name,
        widthCm: 50,
        depthCm: 40,
        heightCm: 40,
        substrateCm: 6,
        ecosystem: "closed-tropical",
        recipeId: "",
        hardscape: "Driftwood branch",
        lighting: "LED bar (30–50 cm)",
      },
      items: [
        {
          id: "imported-item",
          source: "plant",
          refId: "plant-ficus-pumila",
          name: "Creeping fig",
          widthCm: 12,
          depthCm: 12,
          heightCm: 15,
          xCm: 20,
          zCm: 20,
          yCm: 6,
          rotation: 0,
          sizeEstimated: true,
        },
      ],
    },
  };
}

test.describe("layout planner — setup and catalog", () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "Desktop planner checks");
    await openPlanner(page);
  });

  test("renders the empty tank and starts with a clean plan", async ({ page }) => {
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Scape layout planner");
    await expect(page.getByText("An empty tank.")).toBeVisible();
    await expect(page.locator("[data-testid^='layout-item-']")).toHaveCount(0);
    await expect(page.getByText(/0 objects/)).toBeVisible();
    await expect(page.getByRole("tab", { name: /Check/ })).not.toContainText(/^Check[0-9]/);
  });

  test("adds a plant as a neutral block and shows the recorded size separately", async ({ page }) => {
    await addPlant(page);
    await expect(page.getByRole("heading", { name: "Creeping fig" })).toBeVisible();
    await expect(page.getByText("Recorded mature size", { exact: true })).toBeVisible();
    await expect(page.getByText(/300 cm spread/)).toBeVisible();
    const width = await page.getByRole("spinbutton", { name: "Width cm", exact: true }).inputValue();
    expect(Number(width)).toBeLessThan(300);
    await expect(page.getByText(/neutral planning size/i)).toBeVisible();
  });

  test("applies the recorded mature size only after an explicit action", async ({ page }) => {
    await addPlant(page);
    await page.getByRole("button", { name: "Use recorded size" }).click();
    await expect(page.getByRole("spinbutton", { name: "Width cm", exact: true })).toHaveValue("300");
    await expect(page.getByRole("spinbutton", { name: "Height cm", exact: true })).toHaveValue("200");
  });

  test("adds a hardscape planning block and allows resize", async ({ page }) => {
    await addHardscape(page);
    await expect(page.locator("[data-testid^='layout-item-']")).toHaveCount(1);
    await expect(page.getByRole("heading", { name: "Branching wood" })).toBeVisible();
    await expect(page.getByText("Planning block — resize to match the real piece.")).toBeVisible();
    await setSpin(page, "Width cm", "42");
    await expect(page.getByRole("spinbutton", { name: "Width cm", exact: true })).toHaveValue("42");
  });

  test("filters the plant catalog by group, light, pet safety and search", async ({ page }) => {
    await page.getByLabel("Search the planning catalog").fill("ficus");
    await expect(page.getByRole("button", { name: "Add Creeping fig to layout" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Add Boston fern to layout" })).toHaveCount(0);

    await page.getByLabel("Search the planning catalog").fill("no-such-plant");
    await expect(page.getByText("No plants match these filters.")).toBeVisible();

    await page.getByLabel("Search the planning catalog").fill("");
    await page.getByLabel("Plant group").selectOption("fern");
    await expect(page.getByRole("button", { name: "Add Boston fern to layout" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Add Creeping fig to layout" })).toHaveCount(0);

    await page.getByLabel("Plant group").selectOption("all");
    await page.getByLabel("Pet-safe records only").check();
    await expect(page.getByText("Pet safe").first()).toBeVisible();
    await expect(page.getByRole("button", { name: "Add Creeping fig to layout" })).toHaveCount(0);
  });
});

test.describe("layout planner — editing and views", () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "Desktop planner checks");
    await openPlanner(page);
    await addPlant(page);
  });

  test("moves an object by mouse drag in the top view", async ({ page }) => {
    const item = page.locator("[data-testid^='layout-item-']").first();
    const before = await page.getByRole("spinbutton", { name: "X cm", exact: true }).inputValue();
    const box = await item.boundingBox();
    expect(box).not.toBeNull();
    await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
    await page.mouse.down();
    await page.mouse.move(box!.x + box!.width / 2 + 60, box!.y + box!.height / 2, { steps: 8 });
    await page.mouse.up();
    await expect
      .poll(async () => Number(await page.getByRole("spinbutton", { name: "X cm", exact: true }).inputValue()))
      .toBeGreaterThan(Number(before));
  });

  test("changes height by vertical drag in section view", async ({ page }) => {
    await page.getByRole("button", { name: "Section" }).click();
    const before = await page.getByRole("spinbutton", { name: "Y cm", exact: true }).inputValue();
    const item = page.locator("[data-testid^='layout-item-']").first();
    const box = await item.boundingBox();
    expect(box).not.toBeNull();
    await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
    await page.mouse.down();
    await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2 - 40, { steps: 8 });
    await page.mouse.up();
    await expect
      .poll(async () => Number(await page.getByRole("spinbutton", { name: "Y cm", exact: true }).inputValue()))
      .toBeGreaterThan(Number(before));
  });

  test("supports keyboard nudge, rotate, scale and delete", async ({ page }) => {
    const item = page.locator("[data-testid^='layout-item-']").first();
    await item.focus();
    const xBefore = await page.getByRole("spinbutton", { name: "X cm", exact: true }).inputValue();
    await item.press("ArrowRight");
    await expect
      .poll(async () => Number(await page.getByRole("spinbutton", { name: "X cm", exact: true }).inputValue()))
      .toBeGreaterThan(Number(xBefore));

    await item.press("r");
    await expect(page.getByRole("spinbutton", { name: "Rotation °", exact: true })).toHaveValue("15");
    const widthBefore = Number(await page.getByRole("spinbutton", { name: "Width cm", exact: true }).inputValue());
    await item.press("+");
    await expect
      .poll(async () => Number(await page.getByRole("spinbutton", { name: "Width cm", exact: true }).inputValue()))
      .toBeGreaterThan(widthBefore);

    await item.press("Delete");
    await expect(page.locator("[data-testid^='layout-item-']")).toHaveCount(0);
    await expect(page.getByText("An empty tank.")).toBeVisible();
  });

  test("centres, snaps to substrate, duplicates and clears selection", async ({ page }) => {
    await setSpin(page, "X cm", "5");
    await setSpin(page, "Z cm", "5");
    await setSpin(page, "Y cm", "0");
    await page.getByRole("button", { name: "Centre" }).click();
    const x = Number(await page.getByRole("spinbutton", { name: "X cm", exact: true }).inputValue());
    const z = Number(await page.getByRole("spinbutton", { name: "Z cm", exact: true }).inputValue());
    expect(x).toBeGreaterThan(5);
    expect(z).toBeGreaterThan(5);

    await page.getByRole("button", { name: "On substrate" }).click();
    await expect(page.getByRole("spinbutton", { name: "Y cm", exact: true })).toHaveValue("8");

    await page.getByRole("button", { name: "Duplicate" }).click();
    await expect(page.locator("[data-testid^='layout-item-']")).toHaveCount(2);

    const item = page.locator("[data-testid^='layout-item-']").first();
    await item.focus();
    await item.press("Escape");
    await expect(item).toHaveAttribute("aria-pressed", "false");
  });

  test("renames the plan and replaces an empty name", async ({ page }) => {
    const name = page.getByLabel("Scape name");
    await name.fill("Moss ridge");
    await name.blur();
    await expect(name).toHaveValue("Moss ridge");
    await name.fill("");
    await name.blur();
    await expect(name).toHaveValue("Untitled scape");
  });

  test("switches between top and section and toggles grid and labels", async ({ page }) => {
    await page.getByRole("button", { name: "Section" }).click();
    await expect(page.locator("[data-view='section']")).toBeVisible();
    await expect(page.getByText("Substrate · 8 cm")).toBeVisible();
    await expect(page.getByRole("button", { name: "Section" })).toHaveAttribute("aria-pressed", "true");

    await page.getByLabel("Placement snap").selectOption("1");
    await expect(page.getByLabel("Placement snap")).toHaveValue("1");
    await page.getByLabel("Labels").uncheck();
    await expect(page.getByLabel("Labels")).not.toBeChecked();
    await page.getByRole("button", { name: "Top" }).click();
    await expect(page.locator("[data-view='top']")).toBeVisible();
  });

  test("validates tank settings and moves objects with substrate changes", async ({ page }) => {
    await openBuild(page);
    await setSpin(page, /^Substrate depth/, "12");
    await page.getByRole("tab", { name: "Item" }).click();
    await expect(page.getByRole("spinbutton", { name: "Y cm", exact: true })).toHaveValue("12");

    await openBuild(page);
    await setSpin(page, /^Width/, "0");
    await expect(page.getByRole("spinbutton", { name: /^Width/ })).toHaveValue("20");
    await setSpin(page, /^Depth/, "999");
    await expect(page.getByRole("spinbutton", { name: /^Depth/ })).toHaveValue("240");
  });
});

test.describe("layout planner — warnings and checks", () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "Desktop planner checks");
    await openPlanner(page);
  });

  test("warns when an object exceeds the tank footprint or ceiling", async ({ page }) => {
    await addPlant(page);
    await page.getByRole("button", { name: "Use recorded size" }).click();
    await openCheck(page);
    await expect(page.getByText(/extends outside the tank footprint/i)).toBeVisible();
    await expect(page.getByText(/taller than the tank allows/i)).toBeVisible();
  });

  test("warns when an object sits inside the substrate", async ({ page }) => {
    await addPlant(page);
    await page.getByRole("tab", { name: "Item" }).click();
    await setSpin(page, "Y cm", "0");
    await openCheck(page);
    await expect(page.getByText(/starts below the substrate surface/i)).toBeVisible();
  });

  test("detects hardscape overlap", async ({ page }) => {
    await addPlant(page);
    const plantX = await page.getByRole("spinbutton", { name: "X cm", exact: true }).inputValue();
    const plantZ = await page.getByRole("spinbutton", { name: "Z cm", exact: true }).inputValue();
    await addHardscape(page);
    await setSpin(page, "X cm", plantX);
    await setSpin(page, "Z cm", plantZ);
    await openCheck(page);
    await expect(page.getByText(/overlap\. Check whether the hardscape/i)).toBeVisible();
  });

  test("warns about mixed light requirements", async ({ page }) => {
    await page.getByLabel("Light level").selectOption("medium");
    await page.getByRole("button", { name: /^Add .* to layout$/ }).first().click();
    await page.getByRole("tab", { name: "Add" }).click();
    await page.getByLabel("Light level").selectOption("high");
    await page.getByRole("button", { name: /^Add .* to layout$/ }).first().click();
    await openCheck(page);
    await expect(page.getByText(/Mixed light needs/i)).toBeVisible();
  });

  test("shows a clean check state for a neutral single plant", async ({ page }) => {
    await addPlant(page);
    await openCheck(page);
    await expect(page.getByText("No blocking spatial conflicts detected")).toBeVisible();
    await expect(page.getByText(/neutral planning block/i)).toBeVisible();
  });
});

test.describe("layout planner — persistence and files", () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "Desktop planner checks");
    await openPlanner(page);
  });

  test("autosaves and restores a plan after reload", async ({ page }) => {
    await addPlant(page);
    await expect(page.getByText("Saved locally")).toBeVisible({ timeout: 10_000 });
    await page.reload();
    await page.waitForFunction(() => document.documentElement.dataset.hydrated === "true");
    await expect(page.locator("[data-testid^='layout-item-']")).toHaveCount(1);
    await expect(page.getByText("Saved locally")).toBeVisible({ timeout: 10_000 });
  });

  test("creates, copies and deletes a local layout", async ({ page }) => {
    await addPlant(page);
    await page.getByRole("button", { name: /My layouts/ }).click();
    const dialog = page.getByRole("dialog", { name: "My layouts" });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Copy", exact: true }).first().click();
    await expect(page.getByRole("button", { name: /My layouts/ })).toContainText("2");

    await page.getByRole("button", { name: /My layouts/ }).click();
    const reopened = page.getByRole("dialog", { name: "My layouts" });
    page.once("dialog", (browserDialog) => browserDialog.accept());
    await reopened.getByRole("button", { name: "Delete", exact: true }).first().click();
    await expect(page.getByRole("button", { name: /My layouts/ })).toContainText("1");
  });

  test("imports a valid plan and rejects invalid JSON", async ({ page }) => {
    const file = page.locator('input[type="file"]');
    await file.setInputFiles({
      name: "valid-plan.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(validPlan())),
    });
    await expect(page.getByLabel("Scape name")).toHaveValue("Imported layout");
    await expect(page.locator("[data-testid^='layout-item-']")).toHaveCount(1);

    await file.setInputFiles({
      name: "invalid.json",
      mimeType: "application/json",
      buffer: Buffer.from("this is not json"),
    });
    await expect(page.getByText(/not valid JSON/i)).toBeVisible();
    await expect(page.getByLabel("Scape name")).toHaveValue("Imported layout");
  });

  test("imports an unknown planning asset without crashing", async ({ page }) => {
    const plan = validPlan("Unknown asset plan");
    const baseItem = plan.plan.items[0]!;
    plan.plan.items[0] = { ...baseItem, refId: "not-a-real-asset", source: "hardscape", name: "Unknown block" };
    const file = page.locator('input[type="file"]');
    await file.setInputFiles({
      name: "unknown.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(plan)),
    });
    await expect(page.getByLabel("Scape name")).toHaveValue("Unknown asset plan");
    const item = page.locator("[data-testid^='layout-item-']").first();
    await expect(item).toHaveCount(1);
    await item.click();
    await expect(page.getByRole("heading", { level: 3, name: "Unknown block" })).toBeVisible();
  });

  test("rejects an oversized import file", async ({ page }) => {
    const file = page.locator('input[type="file"]');
    await file.setInputFiles({
      name: "huge.json",
      mimeType: "application/json",
      buffer: Buffer.alloc(2 * 1024 * 1024 + 1, "a"),
    });
    await expect(page.getByText(/larger than the 2 MB import limit/i)).toBeVisible();
  });

  test("exports JSON and SVG files with the current plan", async ({ page }) => {
    await addPlant(page);
    const jsonPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "Export JSON" }).click();
    const jsonDownload = await jsonPromise;
    expect(jsonDownload.suggestedFilename()).toMatch(/\.json$/);
    const jsonPath = await jsonDownload.path();
    const json = JSON.parse(await readFile(jsonPath!, "utf8"));
    expect(json.kind).toBe("bioterralab-scape-layout");
    expect(json.plan.items).toHaveLength(1);

    const svgPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "Export SVG" }).click();
    const svgDownload = await svgPromise;
    expect(svgDownload.suggestedFilename()).toMatch(/\.svg$/);
    const svgPath = await svgDownload.path();
    const svg = await readFile(svgPath!, "utf8");
    expect(svg).toContain("<svg");
    expect(svg).toContain("Creeping fig");
  });

  test("copies the plan JSON to the clipboard", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await addPlant(page);
    await page.getByRole("button", { name: "Copy JSON" }).click();
    await expect(page.getByText("Plan JSON copied to the clipboard.")).toBeVisible();
    const clipboard = await page.evaluate(() => navigator.clipboard.readText());
    expect(clipboard).toContain("bioterralab-scape-layout");
  });

  test("opens a printable plan sheet", async ({ page }) => {
    await addPlant(page);
    await page.addInitScript(() => {
      window.print = () => undefined;
    });
    const popupPromise = page.waitForEvent("popup");
    await page.getByRole("button", { name: "Print" }).click();
    const popup = await popupPromise;
    await expect(popup.locator("body")).toContainText("Planning note");
    await popup.close();
  });

  test("recovers from corrupt local storage", async ({ page }) => {
    await page.addInitScript((key) => {
      localStorage.setItem(key, "{not valid json");
    }, STORAGE_KEY);
    await openPlanner(page);
    await expect(page.getByText("An empty tank.")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Scape layout planner");
  });

  test("limits local layouts to twelve and rejects a thirteenth", async ({ page }) => {
    for (let index = 0; index < 11; index += 1) {
      await page.getByRole("button", { name: "New" }).click();
      await expect(page.getByRole("button", { name: /My layouts/ })).toContainText(String(index + 2));
    }
    await expect(page.getByRole("button", { name: /My layouts/ })).toContainText("12");
    await page.getByRole("button", { name: "New" }).click();
    await expect(page.getByText(/You can keep 12 local layouts/i)).toBeVisible();
  });

  test("fits an object back into a smaller tank", async ({ page }) => {
    await addPlant(page);
    await openBuild(page);
    await setSpin(page, /^Width/, "20");
    await expect(page.getByRole("button", { name: "Fit 1" })).toBeVisible();
    await page.getByRole("button", { name: "Fit 1" }).click();
    await expect(page.getByRole("button", { name: "Fit 1" })).toHaveCount(0);
    await openCheck(page);
    await expect(page.getByText(/extends outside the tank footprint/i)).toHaveCount(0);
  });

  test("shows a save error when local storage is blocked", async ({ page }) => {
    await page.addInitScript((key) => {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function (name: string, value: string) {
        if (name === key) throw new Error("blocked");
        return original.call(this, name, value);
      };
    }, STORAGE_KEY);
    await openPlanner(page);
    await addPlant(page);
    await expect(page.getByText("Local save unavailable")).toBeVisible({ timeout: 10_000 });
  });
});

test.describe("layout planner — mobile", () => {
  test("adds, selects and switches views without overflow", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile", "Mobile planner checks");
    await openPlanner(page);
    await addPlant(page);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
    await page.getByRole("button", { name: "Section" }).click();
    await expect(page.locator("[data-view='section']")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Creeping fig" })).toBeVisible();
  });
});
