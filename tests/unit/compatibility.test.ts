import { describe, expect, it } from "vitest";
import { checkCompatibility, type EnvironmentInput, type PlantTrait } from "@/features/tools/lib/compatibility";

const closedHumid: EnvironmentInput = {
  enclosure: "closed",
  light: "medium",
  humidity: "high",
  temperatureC: 22,
  airflow: "gentle",
};

const fittonia: PlantTrait = {
  id: "fittonia",
  title: "Nerve plant",
  lightLevel: "low-medium",
  humidity: "high",
  temperature: { minC: 18, maxC: 26 },
  airflow: "gentle",
  suitability: "excellent",
};

const succulent: PlantTrait = {
  id: "haworthia",
  title: "Window haworthia",
  lightLevel: "high",
  humidity: "low",
  temperature: { minC: 8, maxC: 30 },
  airflow: "moderate",
  suitability: "limited",
};

describe("plant compatibility checker", () => {
  it("scores a well-matched plant highly", () => {
    const result = checkCompatibility([fittonia], closedHumid);
    expect(result.score).toBeGreaterThanOrEqual(82);
    expect(result.status).toBe("good");
  });

  it("penalises a succulent in a closed humid container", () => {
    const result = checkCompatibility([succulent], closedHumid);
    expect(result.score).toBeLessThan(70);
    expect(result.assessments[0]?.issues.length).toBeGreaterThan(0);
  });

  it("detects conflicting pairs rather than averaging them away", () => {
    const result = checkCompatibility([fittonia, succulent], closedHumid);
    expect(result.conflicts.length).toBeGreaterThan(0);
    expect(result.status).not.toBe("good");
  });

  it("reports missing data instead of treating it as a perfect match", () => {
    const result = checkCompatibility([{ id: "unknown", title: "Unverified plant" }], closedHumid);
    expect(result.missingData.length).toBeGreaterThan(0);
    expect(result.adjustments.some((line) => line.includes("unverified"))).toBe(true);
  });

  it("flags temperatures outside the recorded range", () => {
    const result = checkCompatibility([{ ...fittonia, temperature: { minC: 24, maxC: 28 } }], {
      ...closedHumid,
      temperatureC: 16,
    });
    expect(result.assessments[0]?.issues.some((issue) => issue.includes("cold"))).toBe(true);
  });

  it("explains that the score is a heuristic", () => {
    const result = checkCompatibility([fittonia], closedHumid);
    expect(result.explanation.toLowerCase()).toContain("heuristic");
  });

  it("limits the plant list to a workable number", () => {
    const many = Array.from({ length: 12 }, (_, index) => ({ ...fittonia, id: `p${index}`, title: `Plant ${index}` }));
    const result = checkCompatibility(many, closedHumid);
    expect(result.assessments).toHaveLength(8);
  });

  it("adds enclosure-specific adjustments", () => {
    const closed = checkCompatibility([fittonia], closedHumid);
    const open = checkCompatibility([fittonia], { ...closedHumid, enclosure: "open" });
    expect(closed.adjustments.some((line) => line.includes("sealed container"))).toBe(true);
    expect(open.adjustments.some((line) => line.includes("open container"))).toBe(true);
  });

  it("flags inadequate light and humidity", () => {
    const result = checkCompatibility(
      [
        {
          ...fittonia,
          lightLevel: "high",
          humidity: "high",
        },
      ],
      { ...closedHumid, light: "low", humidity: "medium" },
    );
    expect(result.assessments[0]?.issues.some((issue) => issue.includes("more light"))).toBe(true);
    expect(result.assessments[0]?.issues.some((issue) => issue.includes("more humidity"))).toBe(true);
  });

  it("returns a lower score for unsuitable records", () => {
    const unsuitable = checkCompatibility([{ ...fittonia, suitability: "not-suitable" }], closedHumid);
    expect(unsuitable.assessments[0]?.score).toBeLessThan(70);
    expect(unsuitable.assessments[0]?.issues.some((issue) => issue.includes("not suitable"))).toBe(true);
  });
});
