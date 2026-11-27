export type EcosystemKind = "closed" | "semi-open" | "open" | "mossarium" | "paludarium" | "bioactive";
export type MaintenancePreference = "minimal" | "balanced" | "hands-on";

export interface MaintenanceInput {
  ecosystem: EcosystemKind;
  plantGroups: string[];
  humidity: "low" | "medium" | "high";
  setupDate?: string | null;
  preference: MaintenancePreference;
  /** Injectable for deterministic tests. */
  today?: Date;
}

export interface MaintenanceTask {
  id: string;
  title: string;
  category: "moisture" | "airflow" | "cleaning" | "plants" | "pests" | "water";
  intervalDays: number;
  nextDate: string;
  detail: string;
}

export interface MaintenanceResult {
  tasks: MaintenanceTask[];
  notes: string[];
}

const PREFERENCE_FACTOR: Record<MaintenancePreference, number> = {
  minimal: 1.35,
  balanced: 1,
  "hands-on": 0.75,
};

const MOISTURE_INTERVAL: Record<EcosystemKind, number> = {
  closed: 14,
  "semi-open": 7,
  open: 3,
  mossarium: 5,
  paludarium: 7,
  bioactive: 5,
};

function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function addDays(base: Date, days: number): Date {
  const next = new Date(base.getTime());
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

export function buildMaintenancePlan(input: MaintenanceInput): MaintenanceResult {
  const today = input.today ?? new Date();
  const factor = PREFERENCE_FACTOR[input.preference];
  const adjust = (days: number) => Math.max(1, Math.round(days * factor));

  const notes: string[] = [];
  const tasks: MaintenanceTask[] = [];

  const pushTask = (
    id: string,
    title: string,
    category: MaintenanceTask["category"],
    days: number,
    detail: string,
  ) => {
    const interval = adjust(days);
    tasks.push({
      id,
      title,
      category,
      intervalDays: interval,
      nextDate: isoDate(addDays(today, interval)),
      detail,
    });
  };

  pushTask(
    "moisture",
    "Check substrate moisture",
    "moisture",
    MOISTURE_INTERVAL[input.ecosystem],
    "Feel the substrate at depth and look at condensation. Water only when the mix tells you it needs it.",
  );

  pushTask(
    "glass",
    "Clean the glass and lid",
    "cleaning",
    input.ecosystem === "paludarium" ? 14 : 21,
    "Wipe condensation marks and algae before they harden. Use a soft cloth and low-mineral water.",
  );

  pushTask(
    "mould",
    "Inspect for mould and rot",
    "airflow",
    input.humidity === "high" ? 7 : 12,
    "Check wood, substrate edges and plant crowns. Remove affected material and increase airflow if it returns.",
  );

  pushTask(
    "pruning",
    "Prune and shape growth",
    "plants",
    30,
    "Cut growth away from the glass, remove dead leaves and stop any one plant from shading the scape.",
  );

  pushTask(
    "pests",
    "Check leaf undersides for pests",
    "pests",
    14,
    "Look for stippling, webbing and sticky residue. Quarantine any plant showing signs before it spreads.",
  );

  pushTask(
    "drainage",
    "Check the drainage layer",
    "water",
    input.ecosystem === "open" ? 30 : 45,
    "Water should not sit above the drainage stone. Siphon or reduce watering if it does.",
  );

  if (input.ecosystem === "paludarium" || input.ecosystem === "bioactive") {
    pushTask(
      "water-change",
      input.ecosystem === "paludarium" ? "Partial water change" : "Siphon standing water",
      "water",
      input.ecosystem === "paludarium" ? 7 : 21,
      input.ecosystem === "paludarium"
        ? "Replace 15–25% with dechlorinated water at a similar temperature."
        : "Empty the drainage reservoir and top up leaf litter if it has broken down.",
    );
  }

  if (input.humidity === "high") {
    notes.push("High humidity means airflow is the priority. Vent daily rather than sealing the container completely.");
  }
  if (input.ecosystem === "open") {
    notes.push("Open containers dry quickly. Check moisture more often in warm, bright rooms and less often in cool ones.");
  }
  if (input.plantGroups.includes("moss")) {
    notes.push("Moss has no roots: mist the surface itself and keep the base in contact with damp substrate.");
  }
  if (input.plantGroups.includes("succulent-arid")) {
    notes.push("For arid plants, a full dry-down between waterings matters more than any fixed schedule.");
  }
  if (input.setupDate) {
    const setup = new Date(input.setupDate);
    if (!Number.isNaN(setup.getTime())) {
      const ageDays = Math.max(0, Math.round((today.getTime() - setup.getTime()) / 86_400_000));
      if (ageDays < 14) {
        notes.push("This build is less than two weeks old. Check it more often while the substrate and plants settle.");
      } else if (ageDays > 365) {
        notes.push("The substrate is over a year old. Watch for compaction and plan a partial refresh.");
      }
    }
  }

  return { tasks, notes };
}

export function taskCategories(): MaintenanceTask["category"][] {
  return ["moisture", "airflow", "cleaning", "plants", "pests", "water"];
}
