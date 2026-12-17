import { describe, expect, it } from "vitest";
import { calculateLighting, type LightingInput } from "@/features/tools/lib/lighting";

const base: LightingInput = {
  plantGroup: "tropical",
  lightSource: "led",
  distanceCm: 30,
  photoperiodHours: 9,
  roomConditions: "medium",
  containerSize: "medium",
};

describe("lighting planner", () => {
  it("returns a range that contains the base photoperiod", () => {
    const result = calculateLighting(base);
    expect(result.recommendedMinHours).toBe(8);
    expect(result.recommendedMaxHours).toBe(12);
  });

  it("warns about excessive photoperiod", () => {
    const result = calculateLighting({ ...base, photoperiodHours: 20 });
    expect(result.warnings.some((line) => line.includes("16 hours"))).toBe(true);
  });

  it("warns about an LED that is too close", () => {
    const result = calculateLighting({ ...base, distanceCm: 8 });
    expect(result.intensityLabel).toBe("Too intense");
    expect(result.warnings.length).toBeGreaterThan(0);
  });

  it("warns when there is no light source", () => {
    const result = calculateLighting({ ...base, lightSource: "none" });
    expect(result.intensityLabel).toBe("Insufficient");
    expect(result.adjustments.some((line) => line.includes("LED"))).toBe(true);
  });

  it("does not claim PPFD numbers", () => {
    const result = calculateLighting(base);
    expect(result.explanation).toContain("PPFD");
  });

  it("adjusts recommendations in a dim room", () => {
    const result = calculateLighting({ ...base, roomConditions: "dim" });
    expect(result.recommendedMinHours).toBe(7);
  });

  it("uses species group ranges", () => {
    const succulent = calculateLighting({ ...base, plantGroup: "succulent-arid" });
    expect(succulent.recommendedMinHours).toBe(10);
    expect(succulent.recommendedMaxHours).toBe(14);
  });

  it("warns when an LED is too far away", () => {
    const result = calculateLighting({ ...base, distanceCm: 70 });
    expect(result.intensityLabel).toBe("Low");
    expect(result.warnings.some((line) => line.includes("60 cm"))).toBe(true);
  });

  it("warns about very short photoperiods", () => {
    const result = calculateLighting({ ...base, photoperiodHours: 3 });
    expect(result.warnings.some((line) => line.includes("Less than four hours"))).toBe(true);
  });

  it("uses fluorescent and natural distance guidance", () => {
    const fluorescent = calculateLighting({ ...base, lightSource: "fluorescent", distanceCm: 20 });
    expect(fluorescent.recommendedDistanceMin).toBe(12);
    expect(fluorescent.recommendedDistanceMax).toBe(25);
    const natural = calculateLighting({ ...base, lightSource: "natural", distanceCm: 0 });
    expect(natural.recommendedDistanceMax).toBe(0);
    expect(natural.adjustments.some((line) => line.includes("Rotate"))).toBe(true);
  });
});
