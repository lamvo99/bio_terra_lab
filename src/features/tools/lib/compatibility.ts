import type { Airflow, Level } from "@/types/content";

export type CompatibilityStatus = "good" | "workable" | "risky" | "conflict";

export interface PlantTrait {
  id: string;
  title: string;
  image?: string | null;
  plantGroup?: string | null;
  lightLevel?: Level | null;
  humidity?: Level | null;
  temperature?: { minC?: number | null; maxC?: number | null } | null;
  airflow?: Airflow | null;
  aquatic?: boolean | null;
  suitability?: "excellent" | "good" | "limited" | "not-suitable" | "unknown" | null;
}

export interface EnvironmentInput {
  enclosure: "closed" | "semi-open" | "open";
  light: Level;
  humidity: Level;
  temperatureC: number;
  airflow: Airflow;
}

export interface PlantAssessment {
  id: string;
  title: string;
  score: number;
  status: CompatibilityStatus;
  issues: string[];
}

export interface CompatibilityResult {
  score: number;
  status: CompatibilityStatus;
  statusLabel: string;
  assessments: PlantAssessment[];
  conflicts: string[];
  missingData: string[];
  adjustments: string[];
  explanation: string;
}

const LEVEL_RANK: Record<Level, number | null> = {
  low: 1,
  "low-medium": 2,
  medium: 3,
  "medium-high": 4,
  high: 5,
  "very-high": 6,
  unknown: null,
};

const AIRFLOW_RANK: Record<Airflow, number | null> = {
  still: 1,
  gentle: 2,
  moderate: 3,
  strong: 4,
  unknown: null,
};

const STATUS_LABEL: Record<CompatibilityStatus, string> = {
  good: "Good fit",
  workable: "Workable with adjustments",
  risky: "Risky",
  conflict: "Likely conflict",
};

function statusFor(score: number): CompatibilityStatus {
  if (score >= 82) return "good";
  if (score >= 64) return "workable";
  if (score >= 42) return "risky";
  return "conflict";
}

function assessPlant(trait: PlantTrait, env: EnvironmentInput): PlantAssessment {
  let score = 100;
  const issues: string[] = [];

  if (trait.aquatic) {
    score -= 18;
    issues.push("Aquatic or marginal: confirm a permanent water section before planting it in a terrestrial build.");
  }

  if (trait.suitability === "not-suitable") {
    score -= 40;
    issues.push("Recorded as not suitable for this kind of enclosure.");
  } else if (trait.suitability === "limited") {
    score -= 15;
    issues.push("Only a limited fit for this enclosure type.");
  }

  const plantLight = trait.lightLevel ? LEVEL_RANK[trait.lightLevel] : null;
  const envLight = LEVEL_RANK[env.light];
  if (plantLight != null && envLight != null) {
    const diff = Math.abs(plantLight - envLight);
    score -= diff * 11;
    if (diff >= 2) {
      issues.push(
        plantLight > envLight
          ? "Needs more light than the chosen position provides."
          : "Likely to be over-lit; expect bleaching or algae.",
      );
    }
  }

  const plantHumidity = trait.humidity ? LEVEL_RANK[trait.humidity] : null;
  const envHumidity = LEVEL_RANK[env.humidity];
  if (plantHumidity != null && envHumidity != null) {
    const diff = Math.abs(plantHumidity - envHumidity);
    score -= diff * 12;
    if (diff >= 2) {
      issues.push(
        plantHumidity > envHumidity
          ? "Wants more humidity than this enclosure will hold."
          : "Prefers drier air than this enclosure provides.",
      );
    }
  }

  const min = trait.temperature?.minC;
  const max = trait.temperature?.maxC;
  if (min != null && max != null && Number.isFinite(env.temperatureC)) {
    if (env.temperatureC < min) {
      const gap = min - env.temperatureC;
      score -= Math.min(40, 14 + gap * 5);
      issues.push(`Too cold: the record suggests a minimum of ${min} °C.`);
    } else if (env.temperatureC > max) {
      const gap = env.temperatureC - max;
      score -= Math.min(40, 14 + gap * 5);
      issues.push(`Too warm: the record suggests a maximum of ${max} °C.`);
    }
  }

  const plantAirflow = trait.airflow ? AIRFLOW_RANK[trait.airflow] : null;
  const envAirflow = AIRFLOW_RANK[env.airflow];
  if (plantAirflow != null && envAirflow != null) {
    const diff = Math.abs(plantAirflow - envAirflow);
    score -= diff * 7;
    if (diff >= 2) {
      issues.push(plantAirflow > envAirflow ? "Needs more air movement." : "Prefers stiller air than provided.");
    }
  }

  const normalised = Math.max(0, Math.min(100, Math.round(score)));
  return {
    id: trait.id,
    title: trait.title,
    score: normalised,
    status: statusFor(normalised),
    issues,
  };
}

function pairConflicts(a: PlantTrait, b: PlantTrait): string[] {
  const conflicts: string[] = [];
  const aLight = a.lightLevel ? LEVEL_RANK[a.lightLevel] : null;
  const bLight = b.lightLevel ? LEVEL_RANK[b.lightLevel] : null;
  if (aLight != null && bLight != null && Math.abs(aLight - bLight) >= 2) {
    conflicts.push(`${a.title} and ${b.title} disagree on light level.`);
  }

  const aHumidity = a.humidity ? LEVEL_RANK[a.humidity] : null;
  const bHumidity = b.humidity ? LEVEL_RANK[b.humidity] : null;
  if (aHumidity != null && bHumidity != null && Math.abs(aHumidity - bHumidity) >= 2) {
    conflicts.push(`${a.title} and ${b.title} need different humidity ranges.`);
  }

  const aMin = a.temperature?.minC;
  const aMax = a.temperature?.maxC;
  const bMin = b.temperature?.minC;
  const bMax = b.temperature?.maxC;
  if (aMin != null && aMax != null && bMin != null && bMax != null) {
    if (aMin > bMax || bMin > aMax) {
      conflicts.push(`${a.title} and ${b.title} have temperature ranges that do not overlap.`);
    }
  }

  return conflicts;
}

export function checkCompatibility(plants: PlantTrait[], env: EnvironmentInput): CompatibilityResult {
  const selected = plants.slice(0, 8);
  const assessments = selected.map((plant) => assessPlant(plant, env));
  const missingData: string[] = [];

  for (const plant of selected) {
    const missing: string[] = [];
    if (!plant.lightLevel || plant.lightLevel === "unknown") missing.push("light");
    if (!plant.humidity || plant.humidity === "unknown") missing.push("humidity");
    if (plant.temperature?.minC == null || plant.temperature?.maxC == null) missing.push("temperature");
    if (!plant.airflow || plant.airflow === "unknown") missing.push("airflow");
    if (missing.length) missingData.push(`${plant.title}: ${missing.join(", ")} not verified`);
  }

  const conflicts: string[] = [];
  for (let i = 0; i < selected.length; i += 1) {
    for (let j = i + 1; j < selected.length; j += 1) {
      const first = selected[i];
      const second = selected[j];
      if (first && second) conflicts.push(...pairConflicts(first, second));
    }
  }

  const baseScore =
    assessments.length > 0 ? assessments.reduce((sum, item) => sum + item.score, 0) / assessments.length : 0;
  const score = Math.max(0, Math.min(100, Math.round(baseScore - conflicts.length * 7)));

  const adjustments: string[] = [];
  if (env.enclosure === "open") {
    adjustments.push("An open container will follow room humidity. Mist more often or choose species that tolerate drier air.");
  }
  if (env.enclosure === "closed") {
    adjustments.push("Vent a sealed container for a few minutes daily and keep the substrate surface from staying saturated.");
  }
  if (assessments.some((item) => item.issues.some((issue) => issue.startsWith("Needs more light")))) {
    adjustments.push("Move the build closer to a bright window or add a small LED for 8–10 hours.");
  }
  if (assessments.some((item) => item.issues.some((issue) => issue.startsWith("Wants more humidity")))) {
    adjustments.push("Use a semi-open lid to raise humidity without sealing the container completely.");
  }
  if (conflicts.length > 0) {
    adjustments.push("Consider splitting the planting into two containers rather than compromising both groups.");
  }
  if (missingData.length > 0) {
    adjustments.push("Records with unverified fields are scored on the data that exists. Treat the result as a starting point.");
  }

  return {
    score,
    status: statusFor(score),
    statusLabel: STATUS_LABEL[statusFor(score)],
    assessments,
    conflicts,
    missingData,
    adjustments,
    explanation:
      "This is a heuristic based on the light, humidity, temperature and airflow fields in the database. It is not a biological guarantee, and missing fields reduce confidence rather than being treated as perfect matches.",
  };
}

export function levelRank(level: Level): number | null {
  return LEVEL_RANK[level];
}
