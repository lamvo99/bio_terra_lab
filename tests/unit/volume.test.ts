import { describe, expect, it } from "vitest";
import { calculateVolume, drainageEstimate, validateVolumeInput } from "@/features/tools/lib/volume";

describe("terrarium volume calculator", () => {
  it("calculates a rectangular box in litres", () => {
    const result = calculateVolume({
      shape: "rectangular",
      width: 30,
      length: 30,
      height: 30,
      unit: "cm",
    });
    expect(result.grossCm3).toBeCloseTo(27_000, 0);
    expect(result.grossLiters).toBeCloseTo(27, 3);
    expect(result.usableLiters).toBeCloseTo(27, 3);
  });

  it("converts inches correctly", () => {
    const result = calculateVolume({
      shape: "rectangular",
      width: 12,
      length: 12,
      height: 12,
      unit: "in",
    });
    // 12 in = 30.48 cm -> 30.48^3 = 28,316.8 cm3
    expect(result.grossCm3).toBeCloseTo(28_316.8, 0);
    expect(result.grossCubicInches).toBeCloseTo(1728, 0);
  });

  it("uses the diameter for cylinders", () => {
    const result = calculateVolume({
      shape: "cylindrical",
      width: 20,
      length: 20,
      height: 30,
      unit: "cm",
    });
    const expected = Math.PI * 10 ** 2 * 30;
    expect(result.grossCm3).toBeCloseTo(expected, 0);
  });

  it("applies fill height and usable percentage", () => {
    const result = calculateVolume({
      shape: "rectangular",
      width: 40,
      length: 20,
      height: 30,
      unit: "cm",
      fillHeight: 15,
      usablePercent: 80,
    });
    expect(result.grossLiters).toBeCloseTo(24, 2);
    expect(result.usableLiters).toBeCloseTo(9.6, 3);
    expect(result.fillCm).toBe(15);
  });

  it("rejects a fill height above the container height", () => {
    const result = validateVolumeInput({
      shape: "rectangular",
      width: 10,
      length: 10,
      height: 10,
      unit: "cm",
      fillHeight: 25,
    });
    expect(result.ok).toBe(false);
    expect(result.errors.fillHeight).toContain("cannot exceed");
  });

  it("rejects invalid dimensions", () => {
    const validation = validateVolumeInput({
      shape: "rectangular",
      width: 0,
      length: 20,
      height: -1,
      unit: "cm",
    });
    expect(validation.ok).toBe(false);
    expect(validation.errors.width).toBeTruthy();
    expect(validation.errors.height).toBeTruthy();
    expect(() => calculateVolume({ shape: "rectangular", width: 0, length: 20, height: 10, unit: "cm" })).toThrow();
  });

  it("rejects a fill height greater than the container", () => {
    const validation = validateVolumeInput({
      shape: "rectangular",
      width: 10,
      length: 10,
      height: 10,
      unit: "cm",
      fillHeight: 20,
    });
    expect(validation.ok).toBe(false);
    expect(validation.errors.fillHeight).toContain("cannot exceed");
  });

  it("warns when the usable percentage is very low", () => {
    const result = calculateVolume({
      shape: "rectangular",
      width: 20,
      length: 20,
      height: 20,
      unit: "cm",
      usablePercent: 20,
    });
    expect(result.warnings.length).toBeGreaterThan(0);
  });

  it("estimates a drainage range", () => {
    expect(drainageEstimate(10)).toEqual({ minLiters: 1.2, maxLiters: 2 });
    expect(drainageEstimate(0)).toEqual({ minLiters: 0, maxLiters: 0 });
  });

  it("rejects zero or negative usable percentages", () => {
    const validation = validateVolumeInput({
      shape: "rectangular",
      width: 10,
      length: 10,
      height: 10,
      unit: "cm",
      usablePercent: 0,
    });
    expect(validation.ok).toBe(false);
    expect(validation.errors.usablePercent).toBeTruthy();
  });

  it("applies fill height and usable percentage to a cylinder in inches", () => {
    const result = calculateVolume({
      shape: "cylindrical",
      width: 10,
      length: 10,
      height: 12,
      unit: "in",
      fillHeight: 3,
      usablePercent: 50,
    });
    const radiusCm = (10 * 2.54) / 2;
    const expectedFilled = Math.PI * radiusCm ** 2 * (3 * 2.54);
    expect(result.usableCm3).toBeCloseTo(expectedFilled * 0.5, 0);
    expect(result.warnings.some((line) => line.includes("tall cylinder"))).toBe(true);
  });
});
