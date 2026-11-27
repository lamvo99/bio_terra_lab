import { describe, expect, it } from "vitest";
import { planRoom, type RoomPlannerInput } from "@/features/tools/lib/room-planner";

const base: RoomPlannerInput = {
  roomType: "living-room",
  surface: "Shelf",
  widthCm: 100,
  depthCm: 30,
  naturalLight: "medium",
  temperatureC: 21,
  humidity: "normal",
  maintenanceTime: "medium",
  aesthetic: "naturalistic",
};

describe("room-to-ecosystem planner", () => {
  it("recommends low-light options in a dim room", () => {
    const result = planRoom({ ...base, naturalLight: "low" });
    expect(result.recommendations.some((item) => item.key === "mossarium")).toBe(true);
    expect(result.lightingAdvice.toLowerCase()).toContain("led");
  });

  it("recommends an arid display in bright, dry conditions", () => {
    const result = planRoom({ ...base, naturalLight: "bright", humidity: "dry", maintenanceTime: "low" });
    expect(result.recommendations.some((item) => item.key === "open-desert")).toBe(true);
  });

  it("suggests a paludarium when the surface and time allow it", () => {
    const result = planRoom({
      ...base,
      aesthetic: "water-inspired",
      widthCm: 120,
      depthCm: 45,
      maintenanceTime: "high",
    });
    expect(result.recommendations.some((item) => item.key === "paludarium")).toBe(true);
  });

  it("always returns at least one recommendation", () => {
    const result = planRoom({ ...base, naturalLight: "none", maintenanceTime: "low" });
    expect(result.recommendations.length).toBeGreaterThan(0);
  });

  it("warns about small surfaces", () => {
    const result = planRoom({ ...base, widthCm: 20, depthCm: 20 });
    expect(result.notes.some((note) => note.includes("small"))).toBe(true);
  });

  it("describes a maintenance profile", () => {
    const result = planRoom({ ...base, maintenanceTime: "low" });
    expect(result.maintenanceProfile.toLowerCase()).toContain("fortnight");
  });
});
