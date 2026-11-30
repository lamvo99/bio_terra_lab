import { describe, expect, it } from "vitest";
import {
  clampItemPosition,
  clampPlanItems,
  formatMeasurement,
  isOutsideTank,
  itemBounds,
  itemsOverlap,
  plantCoverage,
  rotatedExtents,
  snapValue,
} from "@/features/scapes/lib/geometry";
import {
  addItem,
  compatibilitySummary,
  createEmptyPlan,
  createHardscapeItem,
  createPlantItem,
  createPlantMap,
  defaultSettings,
  deriveWarnings,
  duplicateItem,
  parsePlanPayload,
  planToJson,
  removeItem,
  rotateItem,
  scaleItem,
  updateItem,
  updateSettings,
  validatePlan,
} from "@/features/scapes/lib/plan";
import {
  deleteProject,
  duplicateProject,
  newLibrary,
  parseLibrary,
  readLibrary,
  upsertProject,
  writeLibrary,
  type StorageLike,
} from "@/features/scapes/lib/storage";
import type { LayoutPlan, PlannerPlant } from "@/features/scapes/types";
import { PLANNER_STORAGE_KEY } from "@/features/scapes/types";

const plant: PlannerPlant = {
  id: "plant-ficus",
  slug: "ficus-pumila",
  title: "Creeping fig",
  scientificName: "Ficus pumila",
  group: "tropical",
  summary: "A climbing fig.",
  difficulty: "easy",
  lightLevel: "medium",
  humidity: "high",
  toxicity: "toxic",
  aquatic: false,
  heightCm: 200,
  spreadCm: 300,
  temperature: { minC: 16, maxC: 26 },
  image: null,
};

const fern: PlannerPlant = {
  ...plant,
  id: "plant-fern",
  slug: "boston-fern",
  title: "Boston fern",
  scientificName: "Nephrolepis exaltata",
  group: "fern",
  lightLevel: "high",
  humidity: "high",
  toxicity: "non-toxic",
  heightCm: 60,
  spreadCm: 70,
  temperature: { minC: 15, maxC: 24 },
};

const plants = createPlantMap([plant, fern]);

function planWithPlants(): LayoutPlan {
  let plan = createEmptyPlan(defaultSettings());
  plan = addItem(plan, createPlantItem(plant, plan, "a"));
  plan = addItem(plan, createPlantItem(fern, plan, "b"));
  return plan;
}

function memoryStorage(): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };
}

describe("scape layout geometry", () => {
  it("computes rotated bounding extents", () => {
    expect(rotatedExtents({ widthCm: 10, depthCm: 20, rotation: 0 })).toEqual({ width: 10, depth: 20 });
    const ninety = rotatedExtents({ widthCm: 10, depthCm: 20, rotation: 90 });
    expect(ninety.width).toBeCloseTo(20);
    expect(ninety.depth).toBeCloseTo(10);
  });

  it("detects overlap for rotated rectangles and ignores vertical separation", () => {
    const a = { id: "a", source: "plant" as const, refId: "x", name: "A", widthCm: 20, depthCm: 10, heightCm: 20, xCm: 20, zCm: 20, yCm: 0, rotation: 45 };
    const b = { ...a, id: "b", xCm: 22 };
    const c = { ...a, id: "c", yCm: 40 };
    expect(itemsOverlap(a, b)).toBe(true);
    expect(itemsOverlap(a, c)).toBe(false);
  });

  it("clamps an oversized object to the tank and reports bounds", () => {
    const settings = { ...defaultSettings(), widthCm: 40, depthCm: 40, heightCm: 40 };
    const item = {
      id: "a",
      source: "plant" as const,
      refId: "x",
      name: "A",
      widthCm: 30,
      depthCm: 10,
      heightCm: 20,
      xCm: 0,
      zCm: 0,
      yCm: 0,
      rotation: 0,
    };
    const clamped = clampItemPosition(item, settings);
    expect(clamped.xCm).toBe(15);
    expect(clamped.zCm).toBe(5);
    expect(isOutsideTank(item, settings)).toBe(true);
    expect(isOutsideTank(clamped, settings)).toBe(false);
    expect(itemBounds(clamped, settings).right).toBe(30);
  });

  it("snaps, formats and computes coverage", () => {
    expect(snapValue(12.4, 5)).toBe(10);
    expect(snapValue(12.6, 5)).toBe(15);
    expect(snapValue(12.44, 0)).toBe(12.4);
    expect(formatMeasurement(12)).toBe("12");
    expect(formatMeasurement(12.5)).toBe("12.5");
    const plan = planWithPlants();
    expect(plantCoverage(plan)).toBeGreaterThan(0);
    expect(plantCoverage(plan)).toBeLessThanOrEqual(1);
  });

  it("finds a free spot instead of stacking equal objects at the centre", () => {
    const settings = { ...defaultSettings(), widthCm: 60, depthCm: 45, heightCm: 45 };
    const first = { ...createPlantItem(plant, { ...createEmptyPlan(settings), settings }, "a") };
    const second = createPlantItem(plant, { ...createEmptyPlan(settings), settings, items: [first] }, "b");
    expect(second.xCm === first.xCm && second.zCm === first.zCm).toBe(false);
  });

  it("fits all items inside the tank", () => {
    const plan = planWithPlants();
    const clamped = clampPlanItems({
      ...plan,
      items: plan.items.map((item) => ({ ...item, xCm: -20, zCm: -20 })),
    });
    expect(clamped.items.every((item) => !isOutsideTank(item, clamped.settings))).toBe(true);
  });
});

describe("scape layout plans", () => {
  it("creates a neutral plant block rather than using an outdoor mature size", () => {
    const plan = createPlantItem(plant, createEmptyPlan(defaultSettings()));
    expect(plan.widthCm).toBeLessThan(300);
    expect(plan.heightCm).toBeLessThan(200);
    expect(plan.sizeEstimated).toBe(true);
  });

  it("creates hardscape from the planning catalog", () => {
    const item = createHardscapeItem("cork-tube", createEmptyPlan(defaultSettings()));
    expect(item?.name).toBe("Cork tube");
    expect(item?.heightCm).toBe(40);
  });

  it("moves items with the substrate and clamps settings", () => {
    let plan = createEmptyPlan(defaultSettings());
    const item = createPlantItem(plant, plan, "a");
    plan = addItem(plan, item);
    plan = updateSettings(plan, { substrateCm: 12 });
    expect(plan.items[0]?.yCm).toBe(12);
    plan = updateSettings(plan, { widthCm: 10, depthCm: 999 });
    expect(plan.settings.widthCm).toBe(20);
    expect(plan.settings.depthCm).toBe(240);
  });

  it("rotates, scales, duplicates and removes without losing ids", () => {
    let plan = addItem(createEmptyPlan(defaultSettings()), createPlantItem(plant, createEmptyPlan(defaultSettings()), "a"));
    plan = rotateItem(plan, "a", 15);
    expect(plan.items[0]?.rotation).toBe(15);
    const beforeScale = plan.items[0]?.widthCm ?? 0;
    plan = scaleItem(plan, "a", 1.1);
    expect(plan.items[0]?.widthCm).toBeGreaterThan(beforeScale);
    const duplicate = duplicateItem(plan, "a");
    expect(duplicate.item?.id).not.toBe("a");
    plan = removeItem(duplicate.plan, "a");
    expect(plan.items).toHaveLength(1);
  });

  it("validates and round-trips a plan file", () => {
    const plan = planWithPlants();
    const json = planToJson(plan);
    expect(parsePlanPayload(json).items).toHaveLength(2);
    expect(() => parsePlanPayload("not json")).toThrow();
    expect(() => validatePlan({ ...plan, version: 2 })).toThrow();
  });

  it("derives bounds, estimated-size and compatibility warnings", () => {
    const plan = planWithPlants();
    const warnings = deriveWarnings(plan, plants);
    expect(warnings.some((warning) => warning.code === "estimated-size")).toBe(true);
    expect(warnings.some((warning) => warning.code === "light-mix")).toBe(true);
  });

  it("summarises compatible and incompatible plant data", () => {
    const plan = planWithPlants();
    const summary = compatibilitySummary(plan, plants);
    expect(summary.plantCount).toBe(2);
    expect(summary.petSafe).toBe(1);
    expect(summary.toxic).toBe(1);
    expect(summary.estimated).toBe(2);
    expect(summary.light?.minLabel).toBe("Medium");
    expect(summary.light?.maxLabel).toBe("High");
  });

  it("rejects duplicate ids and invalid dimensions", () => {
    const plan = planWithPlants();
    const duplicate = { ...plan, items: [plan.items[0], plan.items[0]] };
    expect(() => validatePlan(duplicate)).toThrow();
    const invalid = { ...plan, items: [{ ...plan.items[0], widthCm: 0 }] };
    expect(() => validatePlan(invalid)).toThrow();
  });

  it("enforces the 100-object limit", () => {
    let plan = createEmptyPlan();
    for (let index = 0; index < 100; index += 1) {
      plan = addItem(plan, {
        id: `limit-${index}`,
        source: "hardscape",
        refId: "rock",
        name: "Rock",
        widthCm: 2,
        depthCm: 2,
        heightCm: 2,
        xCm: 10 + (index % 10) * 2,
        zCm: 10 + Math.floor(index / 10) * 2,
        yCm: plan.settings.substrateCm,
        rotation: 0,
      });
    }
    expect(plan.items).toHaveLength(100);
    expect(() =>
      addItem(plan, {
        id: "overflow",
        source: "hardscape",
        refId: "rock",
        name: "Rock",
        widthCm: 2,
        depthCm: 2,
        heightCm: 2,
        xCm: 20,
        zCm: 20,
        yCm: plan.settings.substrateCm,
        rotation: 0,
      }),
    ).toThrow(/at most 100 objects/i);
  });

  it("keeps updateItem from changing identity or source", () => {
    const plan = addItem(createEmptyPlan(), createPlantItem(plant, createEmptyPlan(), "a"));
    const updated = updateItem(plan, "a", { name: "Renamed", source: "hardscape", id: "other" });
    expect(updated.items[0]?.id).toBe("a");
    expect(updated.items[0]?.source).toBe("plant");
    expect(updated.items[0]?.name).toBe("Renamed");
  });
});

describe("scape layout local storage", () => {
  it("persists and restores a library", () => {
    const storage = memoryStorage();
    const plan = createEmptyPlan(defaultSettings());
    const library = newLibrary(plan, "one");
    expect(writeLibrary(library, storage)).toBe(true);
    const restored = readLibrary(storage);
    expect(restored?.projects).toHaveLength(1);
    expect(restored?.activeId).toBe("one");
    expect(storage.data.get(PLANNER_STORAGE_KEY)).toBeTruthy();
  });

  it("upserts, duplicates and deletes projects", () => {
    const plan = createEmptyPlan(defaultSettings());
    let library = newLibrary(plan, "one");
    library = upsertProject(library, { ...plan, settings: { ...plan.settings, name: "Renamed" } }, "one");
    expect(library.projects[0]?.name).toBe("Renamed");
    library = duplicateProject(library, "one");
    expect(library.projects).toHaveLength(2);
    library = deleteProject(library, "one", plan);
    expect(library.projects).toHaveLength(1);
    expect(library.activeId).not.toBe("one");
  });

  it("rejects malformed libraries", () => {
    expect(parseLibrary(null)).toBeNull();
    expect(parseLibrary({ version: 1, activeId: "missing", projects: [] })).toBeNull();
    const plan = createEmptyPlan();
    const library = newLibrary(plan, "one");
    expect(parseLibrary({ ...library, projects: [{ ...library.projects[0], plan: { version: 1 } }] })).toBeNull();
  });

  it("returns false when storage throws", () => {
    const storage: StorageLike = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
      removeItem: () => undefined,
    };
    expect(readLibrary(storage)).toBeNull();
    expect(writeLibrary(newLibrary(createEmptyPlan()), storage)).toBe(false);
  });
});
