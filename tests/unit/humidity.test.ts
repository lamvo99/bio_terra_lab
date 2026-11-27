import { describe, expect, it } from "vitest";
import { calculateHumidity } from "@/features/tools/lib/humidity";

describe("humidity planner", () => {
  it("widens the target range for mixed plant groups", () => {
    const result = calculateHumidity({
      enclosure: "closed",
      plantGroups: ["moss", "tropical"],
      roomHumidity: 45,
      ventilation: "low",
    });
    expect(result.targetMin).toBe(55);
    expect(result.targetMax).toBe(95);
  });

  it("shows a closed enclosure reaching higher humidity than an open one", () => {
    const closed = calculateHumidity({
      enclosure: "closed",
      plantGroups: ["fern"],
      roomHumidity: 45,
      ventilation: "low",
    });
    const open = calculateHumidity({
      enclosure: "open",
      plantGroups: ["fern"],
      roomHumidity: 45,
      ventilation: "high",
    });
    expect(closed.expectedCeiling).toBeGreaterThan(open.expectedCeiling);
  });

  it("warns when a room cannot reach the target", () => {
    const result = calculateHumidity({
      enclosure: "open",
      plantGroups: ["moss"],
      roomHumidity: 20,
      ventilation: "high",
    });
    expect(result.achievable).toBe("no");
    expect(result.guidance.some((line) => line.includes("cannot reach"))).toBe(true);
  });

  it("flags still air at very high humidity", () => {
    const result = calculateHumidity({
      enclosure: "closed",
      plantGroups: ["moss"],
      roomHumidity: 60,
      ventilation: "none",
    });
    expect(result.risks.some((line) => line.toLowerCase().includes("mould"))).toBe(true);
  });

  it("warns about incompatible groups", () => {
    const result = calculateHumidity({
      enclosure: "semi-open",
      plantGroups: ["moss", "succulent-arid"],
      roomHumidity: 45,
      ventilation: "moderate",
    });
    expect(result.warnings.length).toBeGreaterThan(0);
  });

  it("respects an explicit target above the achievable ceiling", () => {
    const result = calculateHumidity({
      enclosure: "open",
      plantGroups: ["tropical"],
      roomHumidity: 30,
      ventilation: "moderate",
      targetHumidity: 85,
    });
    expect(result.guidance.some((line) => line.includes("above what this setup can hold"))).toBe(true);
  });
});
