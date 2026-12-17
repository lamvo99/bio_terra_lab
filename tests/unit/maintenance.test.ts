import { describe, expect, it } from "vitest";
import { buildMaintenancePlan } from "@/features/tools/lib/maintenance";

const today = new Date("2026-05-01T00:00:00.000Z");

describe("maintenance planner", () => {
  it("builds a schedule with future dates", () => {
    const result = buildMaintenancePlan({
      ecosystem: "closed",
      plantGroups: ["tropical"],
      humidity: "high",
      preference: "balanced",
      today,
    });
    expect(result.tasks.length).toBeGreaterThan(4);
    for (const task of result.tasks) {
      expect(task.intervalDays).toBeGreaterThan(0);
      expect(new Date(task.nextDate).getTime()).toBeGreaterThanOrEqual(today.getTime());
    }
  });

  it("checks open ecosystems more often than closed ones", () => {
    const closed = buildMaintenancePlan({
      ecosystem: "closed",
      plantGroups: ["fern"],
      humidity: "high",
      preference: "balanced",
      today,
    });
    const open = buildMaintenancePlan({
      ecosystem: "open",
      plantGroups: ["fern"],
      humidity: "low",
      preference: "balanced",
      today,
    });
    const closedMoisture = closed.tasks.find((task) => task.id === "moisture")!;
    const openMoisture = open.tasks.find((task) => task.id === "moisture")!;
    expect(openMoisture.intervalDays).toBeLessThan(closedMoisture.intervalDays);
  });

  it("stretches intervals for minimal maintenance preferences", () => {
    const balanced = buildMaintenancePlan({
      ecosystem: "semi-open",
      plantGroups: ["fern"],
      humidity: "medium",
      preference: "balanced",
      today,
    });
    const minimal = buildMaintenancePlan({
      ecosystem: "semi-open",
      plantGroups: ["fern"],
      humidity: "medium",
      preference: "minimal",
      today,
    });
    const a = balanced.tasks.find((task) => task.id === "pruning")!;
    const b = minimal.tasks.find((task) => task.id === "pruning")!;
    expect(b.intervalDays).toBeGreaterThan(a.intervalDays);
  });

  it("adds water tasks for paludaria", () => {
    const result = buildMaintenancePlan({
      ecosystem: "paludarium",
      plantGroups: ["aquatic-marginal"],
      humidity: "high",
      preference: "balanced",
      today,
    });
    expect(result.tasks.some((task) => task.id === "water-change")).toBe(true);
  });

  it("adds moss-specific notes", () => {
    const result = buildMaintenancePlan({
      ecosystem: "mossarium",
      plantGroups: ["moss"],
      humidity: "high",
      preference: "balanced",
      today,
    });
    expect(result.notes.some((note) => note.toLowerCase().includes("moss"))).toBe(true);
  });

  it("notes young builds", () => {
    const result = buildMaintenancePlan({
      ecosystem: "closed",
      plantGroups: ["tropical"],
      humidity: "high",
      preference: "balanced",
      setupDate: "2026-04-28",
      today,
    });
    expect(result.notes.some((note) => note.includes("less than two weeks"))).toBe(true);
  });

  it("shortens intervals for hands-on care", () => {
    const balanced = buildMaintenancePlan({
      ecosystem: "closed",
      plantGroups: ["fern"],
      humidity: "high",
      preference: "balanced",
      today,
    });
    const handsOn = buildMaintenancePlan({
      ecosystem: "closed",
      plantGroups: ["fern"],
      humidity: "high",
      preference: "hands-on",
      today,
    });
    expect(handsOn.tasks.find((task) => task.id === "pruning")!.intervalDays).toBeLessThan(
      balanced.tasks.find((task) => task.id === "pruning")!.intervalDays,
    );
  });

  it("checks mould more often in high humidity", () => {
    const high = buildMaintenancePlan({ ecosystem: "closed", plantGroups: ["fern"], humidity: "high", preference: "balanced", today });
    const medium = buildMaintenancePlan({ ecosystem: "closed", plantGroups: ["fern"], humidity: "medium", preference: "balanced", today });
    expect(high.tasks.find((task) => task.id === "mould")!.intervalDays).toBeLessThan(
      medium.tasks.find((task) => task.id === "mould")!.intervalDays,
    );
  });

  it("adds arid and bioactive specific tasks", () => {
    const arid = buildMaintenancePlan({ ecosystem: "open", plantGroups: ["succulent-arid"], humidity: "low", preference: "balanced", today });
    const bioactive = buildMaintenancePlan({ ecosystem: "bioactive", plantGroups: ["tropical"], humidity: "medium", preference: "balanced", today });
    expect(arid.notes.some((note) => note.includes("dry-down"))).toBe(true);
    expect(bioactive.tasks.some((task) => task.id === "water-change")).toBe(true);
  });

  it("notes older substrates over a year old", () => {
    const result = buildMaintenancePlan({
      ecosystem: "closed",
      plantGroups: ["fern"],
      humidity: "medium",
      preference: "balanced",
      setupDate: "2025-01-01",
      today,
    });
    expect(result.notes.some((note) => note.includes("over a year old"))).toBe(true);
  });
});
