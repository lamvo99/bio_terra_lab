import { LEVEL_RANK, plantGroupLabel } from "@/lib/content/labels";
import { humanLevel } from "@/lib/utils";
import {
  DEFAULT_ECOSYSTEM,
  DEFAULT_HARDSCAPE_STYLE,
  DEFAULT_LIGHTING,
  HARDSCAPE_BY_ID,
} from "@/features/scapes/lib/options";
import {
  clampItemPosition,
  findFreeSpot,
  formatMeasurement,
  exceedsCeiling,
  isOutsideTank,
  itemsOverlap,
  pairKey,
  plantCoverage,
  sitsInsideSubstrate,
} from "@/features/scapes/lib/geometry";
import type {
  CompatibilitySummary,
  LayoutItem,
  LayoutPlan,
  LayoutSettings,
  LayoutWarning,
  PlannerPlant,
  ScapePreset,
} from "@/features/scapes/types";
import {
  LAYOUT_VERSION,
  MAX_ITEMS,
  MAX_SUBSTRATE_CM,
  MAX_TANK_CM,
  MIN_SUBSTRATE_CM,
  MIN_TANK_CM,
} from "@/features/scapes/types";

export class PlanValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PlanValidationError";
  }
}

export function makeId(prefix = "item"): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

export function defaultSettings(preset?: ScapePreset | null): LayoutSettings {
  const width = clampNumber(preset?.dimensions?.width ?? 60, MIN_TANK_CM, MAX_TANK_CM);
  const depth = clampNumber(preset?.dimensions?.length ?? 45, MIN_TANK_CM, MAX_TANK_CM);
  const height = clampNumber(preset?.dimensions?.height ?? 45, MIN_TANK_CM, MAX_TANK_CM);
  return {
    name: preset?.title ?? "Untitled scape",
    widthCm: width,
    depthCm: depth,
    heightCm: height,
    substrateCm: Math.min(8, Math.max(MIN_SUBSTRATE_CM, Math.min(MAX_SUBSTRATE_CM, height - 1))),
    ecosystem: preset?.ecosystem ?? DEFAULT_ECOSYSTEM,
    recipeId: preset?.recipe ?? "",
    hardscape: DEFAULT_HARDSCAPE_STYLE,
    lighting: DEFAULT_LIGHTING,
  };
}

export function createEmptyPlan(settings?: LayoutSettings): LayoutPlan {
  return {
    version: LAYOUT_VERSION,
    settings: settings ?? defaultSettings(),
    items: [],
    updatedAt: new Date().toISOString(),
  };
}

export function createPlantItem(plant: PlannerPlant, plan: LayoutPlan, id = makeId("plant")): LayoutItem {
  // Mature-size records often describe an outdoor, unpruned plant. They are
  // useful reference data, but placing them directly in a terrarium would
  // produce a misleading block. Start with a neutral planning block and let
  // the user apply the recorded size explicitly from the inspector.
  const availableHeight = Math.max(1, plan.settings.heightCm - plan.settings.substrateCm - 1);
  const baseSize = Math.max(
    5,
    Math.min(20, plan.settings.widthCm * 0.25, plan.settings.depthCm * 0.25, availableHeight),
  );
  const base = {
    id,
    source: "plant" as const,
    refId: plant.id,
    name: plant.title,
    widthCm: round1(baseSize),
    depthCm: round1(baseSize),
    heightCm: round1(Math.max(5, Math.min(20, availableHeight))),
    xCm: plan.settings.widthCm / 2,
    zCm: plan.settings.depthCm / 2,
    yCm: plan.settings.substrateCm,
    rotation: 0,
    sizeEstimated: true,
  };
  const spot = findFreeSpot(plan.settings, plan.items, base);
  return clampItemPosition({ ...base, ...spot }, plan.settings);
}

export function createHardscapeItem(assetId: string, plan: LayoutPlan, id = makeId("hardscape")): LayoutItem | null {
  const asset = HARDSCAPE_BY_ID.get(assetId);
  if (!asset) return null;
  const base = {
    id,
    source: "hardscape" as const,
    refId: asset.id,
    name: asset.title,
    widthCm: asset.widthCm,
    depthCm: asset.depthCm,
    heightCm: asset.heightCm,
    xCm: plan.settings.widthCm / 2,
    zCm: plan.settings.depthCm / 2,
    yCm: plan.settings.substrateCm,
    rotation: 0,
  };
  const spot = findFreeSpot(plan.settings, plan.items, base);
  return clampItemPosition({ ...base, ...spot }, plan.settings);
}

export function addItem(plan: LayoutPlan, item: LayoutItem): LayoutPlan {
  if (plan.items.length >= MAX_ITEMS) {
    throw new PlanValidationError(`A plan can contain at most ${MAX_ITEMS} objects.`);
  }
  return { ...plan, items: [...plan.items, item], updatedAt: new Date().toISOString() };
}

export function updateItem(plan: LayoutPlan, id: string, patch: Partial<LayoutItem>): LayoutPlan {
  return {
    ...plan,
    items: plan.items.map((item) => (item.id === id ? { ...item, ...patch, id: item.id, source: item.source } : item)),
    updatedAt: new Date().toISOString(),
  };
}

export function removeItem(plan: LayoutPlan, id: string): LayoutPlan {
  return { ...plan, items: plan.items.filter((item) => item.id !== id), updatedAt: new Date().toISOString() };
}

export function duplicateItem(plan: LayoutPlan, id: string): { plan: LayoutPlan; item: LayoutItem | null } {
  const source = plan.items.find((item) => item.id === id);
  if (!source || plan.items.length >= MAX_ITEMS) return { plan, item: null };
  const copy = clampItemPosition(
    {
      ...source,
      id: makeId(source.source),
      xCm: source.xCm + 5,
      zCm: source.zCm + 5,
      locked: false,
    },
    plan.settings,
  );
  return { plan: addItem(plan, copy), item: copy };
}

export function rotateItem(plan: LayoutPlan, id: string, delta: number): LayoutPlan {
  const item = plan.items.find((entry) => entry.id === id);
  if (!item) return plan;
  const rotation = normaliseRotation(item.rotation + delta);
  const next = clampItemPosition({ ...item, rotation }, plan.settings);
  return updateItem(plan, id, next);
}

export function scaleItem(plan: LayoutPlan, id: string, factor: number): LayoutPlan {
  const item = plan.items.find((entry) => entry.id === id);
  if (!item) return plan;
  const nextScale = Math.max(0.35, Math.min(2, factor));
  const next = clampItemPosition(
    {
      ...item,
      widthCm: Math.max(2, round1(item.widthCm * nextScale)),
      depthCm: Math.max(2, round1(item.depthCm * nextScale)),
      heightCm: Math.max(1, round1(item.heightCm * nextScale)),
    },
    plan.settings,
  );
  return updateItem(plan, id, next);
}

export function normaliseRotation(value: number): number {
  const wrapped = value % 360;
  return wrapped < 0 ? wrapped + 360 : wrapped;
}

export function updateSettings(plan: LayoutPlan, patch: Partial<LayoutSettings>): LayoutPlan {
  const settings = { ...plan.settings, ...patch };
  settings.widthCm = clampNumber(settings.widthCm, MIN_TANK_CM, MAX_TANK_CM);
  settings.depthCm = clampNumber(settings.depthCm, MIN_TANK_CM, MAX_TANK_CM);
  settings.heightCm = clampNumber(settings.heightCm, MIN_TANK_CM, MAX_TANK_CM);
  settings.substrateCm = clampNumber(
    settings.substrateCm,
    MIN_SUBSTRATE_CM,
    Math.min(MAX_SUBSTRATE_CM, settings.heightCm - 1),
  );
  const substrateChanged = settings.substrateCm !== plan.settings.substrateCm;
  const items = substrateChanged
    ? plan.items.map((item) =>
        Math.abs(item.yCm - plan.settings.substrateCm) < 0.01
          ? { ...item, yCm: settings.substrateCm }
          : item,
      )
    : plan.items;
  return { ...plan, settings, items, updatedAt: new Date().toISOString() };
}

export function derivePlantGroups(plan: LayoutPlan, plantsById: Map<string, PlannerPlant>): string[] {
  const groups = new Set<string>();
  for (const item of plan.items) {
    if (item.source !== "plant") continue;
    const plant = plantsById.get(item.refId);
    if (plant) groups.add(plant.group);
  }
  return [...groups];
}

export function compatibilitySummary(plan: LayoutPlan, plantsById: Map<string, PlannerPlant>): CompatibilitySummary {
  const plants = plan.items
    .filter((item) => item.source === "plant")
    .map((item) => plantsById.get(item.refId))
    .filter((plant): plant is PlannerPlant => Boolean(plant));

  const lightRanks = plants.map((plant) => levelRank(plant.lightLevel)).filter((value): value is number => value != null);
  const humidityRanks = plants
    .map((plant) => levelRank(plant.humidity))
    .filter((value): value is number => value != null);

  const temperatures = plants
    .map((plant) => plant.temperature)
    .filter((temperature): temperature is NonNullable<PlannerPlant["temperature"]> => Boolean(temperature));
  const minTemps = temperatures.map((temperature) => temperature.minC).filter((value): value is number => value != null);
  const maxTemps = temperatures.map((temperature) => temperature.maxC).filter((value): value is number => value != null);
  const temperature =
    minTemps.length > 0 && maxTemps.length > 0
      ? { minC: Math.max(...minTemps), maxC: Math.min(...maxTemps) }
      : null;

  return {
    plantCount: plants.length,
    light:
      lightRanks.length > 0
        ? {
            min: Math.min(...lightRanks),
            max: Math.max(...lightRanks),
            minLabel: levelLabel(Math.min(...lightRanks)),
            maxLabel: levelLabel(Math.max(...lightRanks)),
          }
        : null,
    humidity:
      humidityRanks.length > 0
        ? {
            min: Math.min(...humidityRanks),
            max: Math.max(...humidityRanks),
            minLabel: levelLabel(Math.min(...humidityRanks)),
            maxLabel: levelLabel(Math.max(...humidityRanks)),
          }
        : null,
    temperature,
    petSafe: plants.filter((plant) => plant.toxicity === "non-toxic").length,
    toxic: plants.filter((plant) => plant.toxicity === "toxic" || plant.toxicity === "irritant").length,
    estimated: plan.items.filter((item) => item.source === "plant" && item.sizeEstimated).length,
    coverage: plantCoverage(plan),
  };
}

export function deriveWarnings(plan: LayoutPlan, plantsById: Map<string, PlannerPlant>): LayoutWarning[] {
  const warnings: LayoutWarning[] = [];
  const items = plan.items;
  const plantItems = items.filter((item) => item.source === "plant");

  for (const item of items) {
    if (isOutsideTank(item, plan.settings)) {
      warnings.push({
        id: `bounds-${item.id}`,
        code: "bounds",
        severity: "danger",
        message: `${item.name} extends outside the tank footprint. Move it inward or reduce its size.`,
        itemIds: [item.id],
      });
    }
    if (exceedsCeiling(item, plan.settings)) {
      warnings.push({
        id: `ceiling-${item.id}`,
        code: "ceiling",
        severity: "danger",
        message: `${item.name} is ${formatMeasurement(item.yCm + item.heightCm - plan.settings.heightCm)} cm taller than the tank allows.`,
        itemIds: [item.id],
      });
    }
    if (sitsInsideSubstrate(item, plan.settings)) {
      warnings.push({
        id: `substrate-${item.id}`,
        code: "substrate",
        severity: "warning",
        message: `${item.name} starts below the substrate surface. Raise it or accept it as partly buried.`,
        itemIds: [item.id],
      });
    }
    if (item.source === "plant" && item.sizeEstimated) {
      warnings.push({
        id: `estimated-${item.id}`,
        code: "estimated-size",
        severity: "info",
        message: `${item.name} uses a neutral planning block. Adjust W/D/H or apply the recorded mature size before buying.`,
        itemIds: [item.id],
      });
    }
  }

  const seenPairs = new Set<string>();
  for (let index = 0; index < items.length; index += 1) {
    for (let otherIndex = index + 1; otherIndex < items.length; otherIndex += 1) {
      const a = items[index]!;
      const b = items[otherIndex]!;
      const key = pairKey(a.id, b.id);
      if (seenPairs.has(key)) continue;
      if (!itemsOverlap(a, b)) continue;
      seenPairs.add(key);
      const bothPlants = a.source === "plant" && b.source === "plant";
      warnings.push({
        id: `overlap-${key}`,
        code: bothPlants ? "overlap-plant" : "overlap-hardscape",
        severity: bothPlants ? "info" : "warning",
        message: bothPlants
          ? `${a.name} and ${b.name} overlap in plan view. Canopy overlap may be intentional; check the section view.`
          : `${a.name} and ${b.name} overlap. Check whether the hardscape leaves room for the plant or access.`,
        itemIds: [a.id, b.id],
      });
    }
  }

  const summary = compatibilitySummary(plan, plantsById);
  if (summary.light && summary.light.max - summary.light.min >= 2) {
    warnings.push({
      id: "light-mix",
      code: "light-mix",
      severity: "warning",
      message: `Mixed light needs: ${summary.light.minLabel} to ${summary.light.maxLabel}. Choose one lighting zone or separate the plants.`,
      itemIds: plantItems.map((item) => item.id),
    });
  }
  if (summary.humidity && summary.humidity.max - summary.humidity.min >= 2) {
    warnings.push({
      id: "humidity-mix",
      code: "humidity-mix",
      severity: "warning",
      message: `Mixed humidity needs: ${summary.humidity.minLabel} to ${summary.humidity.maxLabel}. Check the enclosure and airflow.`,
      itemIds: plantItems.map((item) => item.id),
    });
  }
  if (summary.temperature && summary.temperature.minC > summary.temperature.maxC + 1) {
    warnings.push({
      id: "temperature-mix",
      code: "temperature-mix",
      severity: "warning",
      message: "The selected plants have no overlapping temperature range. Check the species records before planting.",
      itemIds: plantItems.map((item) => item.id),
    });
  }
  if (summary.coverage > 0.9) {
    warnings.push({
      id: "coverage",
      code: "coverage",
      severity: "info",
      message: `Plant footprints add up to ${Math.round(summary.coverage * 100)}% of the floor (overlaps counted). Leave access and planting room.`,
      itemIds: plantItems.map((item) => item.id),
    });
  }
  if (items.length === 0) {
    warnings.push({
      id: "empty",
      code: "empty",
      severity: "info",
      message: "The layout is empty. Add a plant or hardscape from the catalog.",
      itemIds: [],
    });
  }

  return warnings;
}

export function validatePlan(input: unknown): LayoutPlan {
  if (!input || typeof input !== "object") throw new PlanValidationError("The plan is not an object.");
  const candidate = input as Partial<LayoutPlan>;
  if (candidate.version !== LAYOUT_VERSION) throw new PlanValidationError("Unsupported plan version.");
  const settings = candidate.settings as Partial<LayoutSettings> | undefined;
  if (!settings || typeof settings !== "object") throw new PlanValidationError("The plan has no settings.");
  if (typeof settings.name !== "string" || !settings.name.trim() || settings.name.length > 100) {
    throw new PlanValidationError("The scape name must be between 1 and 100 characters.");
  }
  const numeric = (value: unknown, min: number, max: number) =>
    typeof value === "number" && Number.isFinite(value) && value >= min && value <= max;
  if (!numeric(settings.widthCm, MIN_TANK_CM, MAX_TANK_CM)) {
    throw new PlanValidationError(`Width must be between ${MIN_TANK_CM} and ${MAX_TANK_CM} cm.`);
  }
  if (!numeric(settings.depthCm, MIN_TANK_CM, MAX_TANK_CM)) {
    throw new PlanValidationError(`Depth must be between ${MIN_TANK_CM} and ${MAX_TANK_CM} cm.`);
  }
  if (!numeric(settings.heightCm, MIN_TANK_CM, MAX_TANK_CM)) {
    throw new PlanValidationError(`Height must be between ${MIN_TANK_CM} and ${MAX_TANK_CM} cm.`);
  }
  if (!numeric(settings.substrateCm, MIN_SUBSTRATE_CM, Math.min(MAX_SUBSTRATE_CM, settings.heightCm! - 1))) {
    throw new PlanValidationError("Substrate depth must be at least 1 cm and below the tank height.");
  }
  if (typeof settings.ecosystem !== "string") throw new PlanValidationError("Choose an ecosystem.");
  if (typeof settings.recipeId !== "string") throw new PlanValidationError("The recipe field is invalid.");
  if (typeof settings.hardscape !== "string") throw new PlanValidationError("The hardscape field is invalid.");
  if (typeof settings.lighting !== "string") throw new PlanValidationError("The lighting field is invalid.");
  if (!Array.isArray(candidate.items)) throw new PlanValidationError("The plan has no item list.");
  if (candidate.items.length > MAX_ITEMS) throw new PlanValidationError(`A plan can contain at most ${MAX_ITEMS} objects.`);

  const ids = new Set<string>();
  const items = candidate.items.map((raw, index) => {
    const item = raw as Partial<LayoutItem>;
    if (!item || typeof item !== "object") throw new PlanValidationError(`Object ${index + 1} is invalid.`);
    if (typeof item.id !== "string" || !item.id || ids.has(item.id)) {
      throw new PlanValidationError(`Object ${index + 1} has a missing or duplicate id.`);
    }
    ids.add(item.id);
    if (item.source !== "plant" && item.source !== "hardscape") {
      throw new PlanValidationError(`Object ${index + 1} has an unknown source.`);
    }
    if (typeof item.refId !== "string" || typeof item.name !== "string" || !item.name) {
      throw new PlanValidationError(`Object ${index + 1} is missing its reference or name.`);
    }
    const positive = (value: unknown, max: number) =>
      typeof value === "number" && Number.isFinite(value) && value > 0 && value <= max;
    if (!positive(item.widthCm, 200) || !positive(item.depthCm, 200) || !positive(item.heightCm, 200)) {
      throw new PlanValidationError(`Object ${index + 1} has invalid dimensions.`);
    }
    if (!numeric(item.xCm, -300, 500) || !numeric(item.zCm, -300, 500) || !numeric(item.yCm, 0, 240)) {
      throw new PlanValidationError(`Object ${index + 1} has an invalid position.`);
    }
    if (!numeric(item.rotation, -360, 360)) {
      throw new PlanValidationError(`Object ${index + 1} has an invalid rotation.`);
    }
    return {
      id: item.id,
      source: item.source,
      refId: item.refId,
      name: item.name,
      widthCm: item.widthCm!,
      depthCm: item.depthCm!,
      heightCm: item.heightCm!,
      xCm: item.xCm!,
      zCm: item.zCm!,
      yCm: item.yCm!,
      rotation: item.rotation!,
      sizeEstimated: Boolean(item.sizeEstimated),
      locked: Boolean(item.locked),
    } satisfies LayoutItem;
  });

  return {
    version: LAYOUT_VERSION,
    settings: {
      name: settings.name.trim(),
      widthCm: settings.widthCm!,
      depthCm: settings.depthCm!,
      heightCm: settings.heightCm!,
      substrateCm: settings.substrateCm!,
      ecosystem: settings.ecosystem,
      recipeId: settings.recipeId,
      hardscape: settings.hardscape,
      lighting: settings.lighting,
    },
    items,
    updatedAt: typeof candidate.updatedAt === "string" ? candidate.updatedAt : new Date().toISOString(),
  };
}

export function parsePlanPayload(text: string): LayoutPlan {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new PlanValidationError("That file is not valid JSON.");
  }
  if (parsed && typeof parsed === "object" && "plan" in parsed) {
    return validatePlan((parsed as { plan: unknown }).plan);
  }
  return validatePlan(parsed);
}

export function planToJson(plan: LayoutPlan): string {
  return JSON.stringify(
    {
      kind: "bioterralab-scape-layout",
      version: LAYOUT_VERSION,
      unit: "cm",
      exportedAt: new Date().toISOString(),
      plan,
    },
    null,
    2,
  );
}

export function createPlantMap(plants: PlannerPlant[]): Map<string, PlannerPlant> {
  return new Map(plants.map((plant) => [plant.id, plant]));
}

export function plantLabel(plant: PlannerPlant): string {
  return `${plant.title} (${plant.scientificName})`;
}

export function plantGroupText(plant: PlannerPlant): string {
  return plantGroupLabel(plant.group);
}

export function levelText(value?: string | null): string {
  return humanLevel(value);
}

function levelRank(value?: string | null): number | null {
  if (!value) return null;
  return LEVEL_RANK[value] ?? null;
}

function levelLabel(rank: number): string {
  const entry = Object.entries(LEVEL_RANK).find(([, value]) => value === rank);
  return entry ? humanLevel(entry[0]) : String(rank);
}

function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, value));
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}
