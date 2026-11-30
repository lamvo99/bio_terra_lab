import type { Level, PlantGroup, Toxicity } from "@/types/content";

export type PlannerView = "top" | "section";
export type PlannerGridStep = 0 | 1 | 5;
export type PlannerTab = "add" | "item" | "build" | "check";
export type PlannerCatalogTab = "plants" | "hardscape";

export interface PlannerTemperature {
  minC: number | null;
  maxC: number | null;
  note?: string | null;
}

export interface PlannerPlant {
  id: string;
  slug: string;
  title: string;
  scientificName: string;
  group: PlantGroup;
  summary: string;
  difficulty: string;
  lightLevel: Level | null;
  humidity: Level | null;
  toxicity: Toxicity | null;
  aquatic: boolean;
  growthHabit?: string | null;
  heightCm: number | null;
  spreadCm: number | null;
  temperature: PlannerTemperature | null;
  image: string | null;
}

export type HardscapeShape = "branch" | "wood" | "rock" | "stone" | "tube" | "hide" | "bowl" | "bamboo";

export interface HardscapeOption {
  id: string;
  title: string;
  shape: HardscapeShape;
  widthCm: number;
  depthCm: number;
  heightCm: number;
  description: string;
}

export type LayoutItemSource = "plant" | "hardscape";

export interface LayoutItem {
  id: string;
  source: LayoutItemSource;
  refId: string;
  name: string;
  widthCm: number;
  depthCm: number;
  heightCm: number;
  /** Centre, measured from the left inner wall. */
  xCm: number;
  /** Centre, measured from the back inner wall. */
  zCm: number;
  /** Bottom of the object above the floor. */
  yCm: number;
  /** Degrees, clockwise in the top view. */
  rotation: number;
  /** True when the plant record had no usable mature size. */
  sizeEstimated?: boolean;
  locked?: boolean;
}

export interface LayoutSettings {
  name: string;
  widthCm: number;
  depthCm: number;
  heightCm: number;
  substrateCm: number;
  ecosystem: string;
  recipeId: string;
  hardscape: string;
  lighting: string;
}

export interface LayoutPlan {
  version: 1;
  settings: LayoutSettings;
  items: LayoutItem[];
  updatedAt: string;
}

export type WarningSeverity = "info" | "warning" | "danger";

export interface LayoutWarning {
  id: string;
  code:
    | "bounds"
    | "ceiling"
    | "substrate"
    | "overlap-plant"
    | "overlap-hardscape"
    | "estimated-size"
    | "light-mix"
    | "humidity-mix"
    | "temperature-mix"
    | "coverage"
    | "empty";
  severity: WarningSeverity;
  message: string;
  itemIds: string[];
}

export interface CompatibilitySummary {
  plantCount: number;
  light: { min: number; max: number; minLabel: string; maxLabel: string } | null;
  humidity: { min: number; max: number; minLabel: string; maxLabel: string } | null;
  temperature: { minC: number; maxC: number } | null;
  petSafe: number;
  toxic: number;
  estimated: number;
  coverage: number;
}

export interface SavedProject {
  id: string;
  name: string;
  updatedAt: string;
  plan: LayoutPlan;
}

export interface ProjectLibrary {
  version: 1;
  activeId: string;
  projects: SavedProject[];
}

export interface ScapePreset {
  slug: string;
  title: string;
  containerType?: string | null;
  dimensions?: {
    width?: number | null;
    length?: number | null;
    height?: number | null;
    unit?: string | null;
  } | null;
  ecosystem?: string | null;
  recipe?: string | null;
}

export interface PlantPreset {
  slug: string;
  title: string;
  plantGroup?: string | null;
}

export const LAYOUT_VERSION = 1 as const;
export const PLANNER_STORAGE_KEY = "bioterralab:scape-layouts:v1";
export const MAX_PROJECTS = 12;
export const MAX_ITEMS = 100;
export const MIN_TANK_CM = 20;
export const MAX_TANK_CM = 240;
export const MIN_SUBSTRATE_CM = 1;
export const MAX_SUBSTRATE_CM = 40;
export const MAX_IMPORT_BYTES = 2 * 1024 * 1024;
export const HISTORY_LIMIT = 50;
