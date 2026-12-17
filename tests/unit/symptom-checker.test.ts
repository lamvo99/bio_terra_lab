import { describe, expect, it } from "vitest";
import {
  SYMPTOMS,
  SYMPTOM_AREAS,
  severityRank,
  symptomsForArea,
  triageSymptom,
} from "@/features/tools/lib/symptom-checker";

describe("terrarium symptom checker", () => {
  it("covers every area with at least one symptom", () => {
    for (const area of SYMPTOM_AREAS) {
      expect(symptomsForArea(area.value).length).toBeGreaterThan(0);
    }
  });

  it("gives every symptom a cause, three moves and a link", () => {
    for (const symptom of SYMPTOMS) {
      expect(symptom.causes.length).toBeGreaterThanOrEqual(2);
      expect(symptom.firstMoves.length).toBeGreaterThanOrEqual(3);
      expect(Boolean(symptom.problemSlug || symptom.guideHref)).toBe(true);
    }
  });

  it("returns a triage result with a severity label", () => {
    const result = triageSymptom("white-fuzz");
    expect(result?.label).toMatch(/white fuzz/i);
    expect(result?.severityLabel).toBe("Act this week");
    expect(result?.problemSlug).toBe("mould-substrate");
  });

  it("returns null for an unknown symptom", () => {
    expect(triageSymptom("not-a-symptom")).toBeNull();
  });

  it("orders severity from low to high", () => {
    expect(severityRank("low")).toBeLessThan(severityRank("moderate"));
    expect(severityRank("moderate")).toBeLessThan(severityRank("high"));
  });

  it("uses unique symptom ids", () => {
    const ids = SYMPTOMS.map((symptom) => symptom.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("returns high-severity triage for a sour smell", () => {
    const result = triageSymptom("sour-smell");
    expect(result?.severity).toBe("high");
    expect(result?.severityLabel).toBe("Act now");
    expect(result?.problemSlug).toBe("root-rot");
  });

  it("filters symptoms by area", () => {
    expect(symptomsForArea("surface").length).toBeGreaterThan(0);
    expect(symptomsForArea("pests").length).toBeGreaterThan(0);
  });

  it("gives every symptom at least one linked problem or guide", () => {
    for (const symptom of SYMPTOMS) {
      expect(Boolean(symptom.problemSlug) || Boolean(symptom.guideHref)).toBe(true);
    }
  });

  it("uses severity labels consistently", () => {
    for (const symptom of SYMPTOMS) {
      const result = triageSymptom(symptom.id);
      expect(result?.severityLabel).toMatch(/Watch|Act/);
    }
  });
});
