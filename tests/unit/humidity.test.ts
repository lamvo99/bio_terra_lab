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

  it("flags an explicit target below the plant-group range", () => {
    const result = calculateHumidity({
      enclosure: "closed",
      plantGroups: ["moss"],
      roomHumidity: 50,
      ventilation: "low",
      targetHumidity: 40,
    });
    expect(result.guidance.some((line) => line.includes("below the range"))).toBe(true);
  });

  it("warns when high ventilation blocks a humid target", () => {
    const result = calculateHumidity({
      enclosure: "semi-open",
      plantGroups: ["moss"],
      roomHumidity: 55,
      ventilation: "high",
    });
    expect(result.risks.some((line) => line.includes("High ventilation"))).toBe(true);
  });

  it("adds monitoring advice for every result", () => {
    const result = calculateHumidity({
      enclosure: "semi-open",
      plantGroups: ["fern"],
      roomHumidity: 45,
      ventilation: "moderate",
    });
    expect(result.monitoring.length).toBeGreaterThanOrEqual(4);
    expect(result.monitoring.some((line) => line.includes("hygrometer"))).toBe(true);
  });

  it("gives different guidance for open and semi-open enclosures", () => {
    const open = calculateHumidity({ enclosure: "open", plantGroups: ["tropical"], roomHumidity: 50, ventilation: "low" });
    const semi = calculateHumidity({ enclosure: "semi-open", plantGroups: ["fern"], roomHumidity: 50, ventilation: "low" });
    expect(open.guidance.some((line) => line.includes("pebble tray"))).toBe(true);
    expect(semi.guidance.some((line) => line.includes("vented lid"))).toBe(true);
  });
});
