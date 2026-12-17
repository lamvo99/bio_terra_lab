import { describe, expect, it } from "vitest";
import { calculateSubstrate, formatLitres, totalParts, validateSubstrateInput } from "@/features/tools/lib/substrate";

const parts = [
  { id: "coir", name: "Coco coir", parts: 3 },
  { id: "bark", name: "Bark", parts: 2 },
  { id: "pumice", name: "Pumice", parts: 1 },
];

describe("substrate calculator", () => {
  it("normalises ratios into litres", () => {
    const result = calculateSubstrate(6, parts);
    expect(result.partsTotal).toBe(6);
    expect(result.lines[0]?.litres).toBeCloseTo(3, 3);
    expect(result.lines[1]?.litres).toBeCloseTo(2, 3);
    expect(result.lines[2]?.litres).toBeCloseTo(1, 3);
    expect(result.totalLitres).toBeCloseTo(6, 3);
  });

  it("applies a waste allowance to the total and to each ingredient", () => {
    const result = calculateSubstrate(10, parts, 10);
    expect(result.totalLitres).toBeCloseTo(11, 3);
    const sum = result.lines.reduce((total, line) => total + line.litres, 0);
    expect(sum).toBeCloseTo(11, 2);
  });

  it("handles ratios that do not sum to ten", () => {
    const result = calculateSubstrate(9, [
      { id: "a", name: "A", parts: 1 },
      { id: "b", name: "B", parts: 2 },
    ]);
    expect(result.lines[0]?.fraction).toBeCloseTo(1 / 3, 5);
    expect(result.lines[1]?.litres).toBeCloseTo(6, 3);
  });

  it("rejects zero or negative parts", () => {
    const validation = validateSubstrateInput(5, [{ id: "a", name: "A", parts: 0 }], 0);
    expect(validation.ok).toBe(false);
    expect(validation.errors.parts).toBeTruthy();
  });

  it("rejects invalid target volumes and waste values", () => {
    expect(validateSubstrateInput(0, parts, 0).ok).toBe(false);
    expect(validateSubstrateInput(5, parts, -1).ok).toBe(false);
    expect(validateSubstrateInput(5, parts, 60).ok).toBe(false);
    expect(validateSubstrateInput(5, parts, 0).ok).toBe(true);
  });

  it("counts total parts", () => {
    expect(totalParts(parts)).toBe(6);
  });

  it("formats litres sensibly", () => {
    expect(formatLitres(0.05)).toBe("50 ml");
    expect(formatLitres(0.5)).toBe("0.50 L");
    expect(formatLitres(3.25)).toBe("3.3 L");
  });

  it("warns about single-component mixes", () => {
    const result = calculateSubstrate(2, [{ id: "a", name: "Only", parts: 1 }]);
    expect(result.warnings.length).toBeGreaterThan(0);
  });

  it("rejects target volumes over 2000 litres and parts over 100", () => {
    expect(validateSubstrateInput(2001, parts, 0).ok).toBe(false);
    expect(validateSubstrateInput(5, [{ id: "a", name: "A", parts: 101 }], 0).ok).toBe(false);
  });

  it("rejects more than twelve ingredients", () => {
    const many = Array.from({ length: 13 }, (_, index) => ({ id: `p${index}`, name: `Part ${index}`, parts: 1 }));
    const validation = validateSubstrateInput(5, many, 0);
    expect(validation.ok).toBe(false);
    expect(validation.errors.parts).toContain("12");
  });

  it("warns when one ingredient dominates the mix", () => {
    const result = calculateSubstrate(4, [
      { id: "a", name: "Coir", parts: 8 },
      { id: "b", name: "Pumice", parts: 1 },
    ]);
    expect(result.warnings.some((line) => line.includes("75%"))).toBe(true);
  });
});
