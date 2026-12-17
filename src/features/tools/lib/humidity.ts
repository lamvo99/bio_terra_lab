export type EnclosureType = "closed" | "semi-open" | "open";
export type Ventilation = "none" | "low" | "moderate" | "high";

export interface HumidityInput {
  enclosure: EnclosureType;
  plantGroups: string[];
  /** Room relative humidity in percent. */
  roomHumidity: number;
  ventilation: Ventilation;
  targetHumidity?: number | null;
}

export interface HumidityResult {
  targetMin: number;
  targetMax: number;
  expectedCeiling: number;
  achievable: "yes" | "marginal" | "no";
  guidance: string[];
  monitoring: string[];
  risks: string[];
  warnings: string[];
}

const GROUP_RANGE: Record<string, [number, number]> = {
  moss: [70, 95],
  fern: [60, 85],
  tropical: [55, 85],
  aroid: [55, 85],
  groundcover: [60, 90],
  orchid: [50, 75],
  carnivorous: [50, 80],
  bromeliad: [45, 75],
  "aquatic-marginal": [70, 95],
  "succulent-arid": [25, 50],
};

const ENCLOSURE_BONUS: Record<EnclosureType, number> = {
  closed: 32,
  "semi-open": 18,
  open: 4,
};

const VENTILATION_PENALTY: Record<Ventilation, number> = {
  none: 0,
  low: 2,
  moderate: 6,
  high: 12,
};

export function calculateHumidity(input: HumidityInput): HumidityResult {
  const groups = input.plantGroups.length > 0 ? input.plantGroups : ["tropical"];
  const ranges = groups.map((group) => GROUP_RANGE[group] ?? GROUP_RANGE.tropical!);
  const targetMin = Math.min(...ranges.map(([min]) => min));
  const targetMax = Math.max(...ranges.map(([, max]) => max));
  const spread = targetMax - targetMin;

  const warnings: string[] = [];
  if (spread > 35) {
    warnings.push(
      "The selected plant groups have very different humidity needs. A single enclosure is unlikely to suit all of them.",
    );
  }

  const room = Number.isFinite(input.roomHumidity) ? Math.max(0, Math.min(100, input.roomHumidity)) : 45;
  const ceiling = Math.max(15, Math.min(98, room + ENCLOSURE_BONUS[input.enclosure] - VENTILATION_PENALTY[input.ventilation]));
  const expectedCeiling = Math.round(ceiling);

  let achievable: HumidityResult["achievable"] = "yes";
  if (ceiling < targetMin - 7) achievable = "no";
  else if (ceiling < targetMin) achievable = "marginal";

  const guidance: string[] = [];
  const risks: string[] = [];

  if (input.enclosure === "closed") {
    guidance.push("A sealed container will hold moisture, so add water sparingly and vent briefly during the first weeks.");
  } else if (input.enclosure === "semi-open") {
    guidance.push("A vented lid gives the most stable middle ground: humidity stays high while air still moves.");
  } else {
    guidance.push("An open container tracks room humidity closely. A pebble tray or grouping plants can raise local humidity slightly.");
  }

  if (input.ventilation === "none" && targetMax > 85) {
    risks.push("Still air at very high humidity is the classic mould and rot combination. Add a small vent or open the lid daily.");
  }
  if (input.ventilation === "high" && targetMin >= 70) {
    risks.push("High ventilation will stop this enclosure reaching the humidity the plants need.");
  }
  if (achievable === "no") {
    guidance.push(
      `Room humidity of ${room}% cannot reach the ${targetMin}–${targetMax}% target with this enclosure. Use a closed container or raise room humidity.`,
    );
  }
  if (achievable === "marginal") {
    guidance.push("Expect the enclosure to sit just below the target range. Mist more often or reduce ventilation.");
  }
  if (input.targetHumidity != null && Number.isFinite(input.targetHumidity)) {
    if (input.targetHumidity > ceiling) {
      guidance.push(`Your ${input.targetHumidity}% target is above what this setup can hold without active humidification.`);
    } else if (input.targetHumidity < targetMin) {
      guidance.push(`Your ${input.targetHumidity}% target is below the range these plant groups normally need.`);
    }
  }

  const monitoring = [
    "Place a hygrometer at plant level, not against the glass.",
    "Read it at the same time each day and note the morning and evening values.",
    "Watch condensation: a light morning film is healthy, all-day runoff is not.",
    "Record changes after misting so you learn how your enclosure behaves.",
  ];

  return {
    targetMin,
    targetMax,
    expectedCeiling,
    achievable,
    guidance,
    monitoring,
    risks,
    warnings,
  };
}
