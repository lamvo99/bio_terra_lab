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
});
