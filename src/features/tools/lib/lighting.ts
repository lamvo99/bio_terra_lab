export type LightSource = "natural" | "led" | "fluorescent" | "none";
export type RoomCondition = "bright" | "medium" | "dim";
export type ContainerSize = "small" | "medium" | "large";

export interface LightingInput {
  plantGroup: string;
  lightSource: LightSource;
  distanceCm: number;
  photoperiodHours: number;
  roomConditions: RoomCondition;
  containerSize: ContainerSize;
}

export interface LightingResult {
  recommendedMinHours: number;
  recommendedMaxHours: number;
  recommendedDistanceMin: number;
  recommendedDistanceMax: number;
  intensityLabel: string;
  adjustments: string[];
  warnings: string[];
  explanation: string;
}

const HOURS: Record<string, [number, number]> = {
  moss: [6, 9],
  fern: [7, 10],
  tropical: [8, 12],
  aroid: [8, 12],
  groundcover: [8, 11],
  orchid: [10, 12],
  bromeliad: [10, 12],
  carnivorous: [10, 14],
  "succulent-arid": [10, 14],
  "aquatic-marginal": [8, 11],
};

const DISTANCE: Record<LightSource, [number, number]> = {
  led: [20, 40],
  fluorescent: [12, 25],
  natural: [0, 0],
  none: [0, 0],
};

export function calculateLighting(input: LightingInput): LightingResult {
  const [baseMin, baseMax] = HOURS[input.plantGroup] ?? HOURS.tropical!;
  let recommendedMinHours = baseMin;
  let recommendedMaxHours = baseMax;

  if (input.roomConditions === "dim") {
    recommendedMinHours = Math.max(4, baseMin - 1);
    recommendedMaxHours = Math.max(recommendedMinHours + 1, baseMax - 1);
  }
  if (input.roomConditions === "bright" && input.lightSource === "natural") {
    recommendedMinHours = baseMin;
    recommendedMaxHours = Math.max(baseMin + 2, baseMax - 1);
  }

  const [distanceMin, distanceMax] = DISTANCE[input.lightSource];

  const warnings: string[] = [];
  const adjustments: string[] = [];
  let intensityLabel = "Moderate";

  if (input.lightSource === "none") {
    warnings.push("There is no light source. Unless the room provides strong indirect light, plants will stretch and fade.");
    adjustments.push("Add a small full-spectrum LED on a timer.");
    intensityLabel = "Insufficient";
  }

  if (input.lightSource === "led" && input.distanceCm > 0) {
    if (input.distanceCm < 12) {
      warnings.push("A modern LED closer than 12 cm can bleach leaves and overheat a small container.");
      adjustments.push("Raise the light to 20–40 cm and increase the photoperiod instead of lowering it.");
      intensityLabel = "Too intense";
    } else if (input.distanceCm > 60) {
      warnings.push("At more than 60 cm, most small LEDs deliver little usable light to the plants.");
      adjustments.push("Lower the light or add a second fixture.");
      intensityLabel = "Low";
    } else {
      intensityLabel = "Within a typical range";
    }
  }

  if (input.photoperiodHours > 16) {
    warnings.push("Photoperiods above 16 hours stress most plants and encourage algae without improving growth.");
    adjustments.push("Bring the photoperiod down to the recommended range and keep it consistent.");
  }
  if (input.photoperiodHours < 4) {
    warnings.push("Less than four hours of light is unlikely to support active growth.");
    adjustments.push("Increase the photoperiod gradually by one hour every few days.");
  }
  if (input.photoperiodHours > recommendedMaxHours + 1) {
    adjustments.push(`Reduce the photoperiod toward ${recommendedMinHours}–${recommendedMaxHours} hours.`);
  } else if (input.photoperiodHours < recommendedMinHours - 1) {
    adjustments.push(`Increase the photoperiod toward ${recommendedMinHours}–${recommendedMaxHours} hours.`);
  }

  if (input.containerSize === "small" && input.lightSource !== "natural") {
    adjustments.push("Small sealed containers heat quickly. Check temperature at midday, not just in the morning.");
  }
  if (input.lightSource === "natural") {
    adjustments.push("Rotate the container weekly and use a diffusing blind during strong summer sun.");
  }

  return {
    recommendedMinHours,
    recommendedMaxHours,
    recommendedDistanceMin: distanceMin,
    recommendedDistanceMax: distanceMax,
    intensityLabel,
    adjustments,
    warnings,
    explanation:
      "These ranges are general cultivation guidance, not measured PPFD or DLI values. Without a quantum sensor and species-specific data, precise light numbers would be false precision.",
  };
}
