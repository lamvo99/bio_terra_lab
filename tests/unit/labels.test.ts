import { describe, expect, it } from "vitest";
import {
  buildScapeLayers,
  difficultyLabel,
  difficultyLevel,
  difficultyQueryValues,
  effectiveEditorialConfidence,
  normalizeDifficulty,
  plantGroupLabel,
  sourceUrlIsSpecific,
} from "@/lib/content/labels";
import { headingIdMap, extractHeadings } from "@/lib/content/portable-text";
import type { PortableTextBlock } from "@/types/content";

describe("plant and ecosystem labels", () => {
  it("uses one label for filters and cards", () => {
    expect(plantGroupLabel("moss")).toBe("Moss");
    expect(plantGroupLabel("aquatic-marginal")).toBe("Aquatic / marginal");
    expect(plantGroupLabel("tropical")).toBe("Tropical foliage");
  });

  it("normalises beginner to easy without losing the display label", () => {
    expect(normalizeDifficulty("beginner")).toBe("easy");
    expect(difficultyLabel("beginner")).toBe("Easy");
    expect(difficultyLabel("advanced")).toBe("Advanced");
    expect(difficultyLevel("beginner")).toBe(1);
    expect(difficultyQueryValues("easy")).toEqual(["easy", "beginner"]);
    expect(difficultyQueryValues("advanced")).toEqual(["advanced"]);
  });
});

describe("source URL validation", () => {
  it("accepts specific records and rejects homepages and indexes", () => {
    expect(sourceUrlIsSpecific("https://extension.wsu.edu/houseplants/selection-and-care/")).toBe(true);
    expect(sourceUrlIsSpecific("https://www.aspca.org/pet-care/animal-poison-control/toxic-and-non-toxic-plants/fittonia")).toBe(true);
    expect(sourceUrlIsSpecific("https://www.aspca.org/pet-care/animal-poison-control/toxic-and-non-toxic-plants")).toBe(false);
    expect(sourceUrlIsSpecific("https://www.missouribotanicalgarden.org/PlantFinder/PlantFinderSearch.aspx")).toBe(false);
    expect(sourceUrlIsSpecific("https://www.rhs.org.uk/plants")).toBe(false);
    expect(sourceUrlIsSpecific("https://extension.wsu.edu/")).toBe(false);
    expect(sourceUrlIsSpecific("https://example.org/search?q=moss")).toBe(false);
    expect(sourceUrlIsSpecific("not-a-url")).toBe(false);
    expect(sourceUrlIsSpecific(null)).toBe(false);
  });

  it("never displays a confidence label stronger than the attached evidence", () => {
    const homeOnly = [{ url: "https://extension.wsu.edu/" }];
    const oneSpecific = [{ url: "https://extension.psu.edu/creating-a-closed-terrarium" }];
    const twoSpecific = [
      { url: "https://extension.psu.edu/creating-a-closed-terrarium" },
      { url: "https://extension.msstate.edu/publications/how-design-closed-system-terrarium" },
    ];

    expect(effectiveEditorialConfidence("verified", homeOnly)?.value).toBe("needs-review");
    expect(effectiveEditorialConfidence("well-supported", homeOnly)?.value).toBe("needs-review");
    expect(effectiveEditorialConfidence("well-supported", oneSpecific)?.value).toBe("needs-review");
    expect(effectiveEditorialConfidence("well-supported", twoSpecific)?.value).toBe("well-supported");
    expect(effectiveEditorialConfidence("verified", [], ["https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/golden-pothos"])?.value).toBe("verified");
    expect(effectiveEditorialConfidence("community-observation", homeOnly)?.value).toBe("community-observation");
    expect(effectiveEditorialConfidence("needs-review", twoSpecific)?.value).toBe("needs-review");
    expect(effectiveEditorialConfidence(null, twoSpecific)).toBeNull();
  });
});

describe("scape strata derivation", () => {
  it("prefers explicit layers from the CMS", () => {
    const layers = buildScapeLayers(null, 40, [
      { label: "Drainage", depthCm: 4, colorToken: "var(--data-cool)" },
      { label: "Substrate", depthCm: 10, colorToken: "var(--warm)" },
    ]);
    expect(layers).toEqual([
      { label: "Drainage", depthCm: 4, color: "var(--data-cool)", note: undefined },
      { label: "Substrate", depthCm: 10, color: "var(--warm)", note: undefined },
    ]);
  });

  it("derives a fallback cross-section when no recipe exists", () => {
    const layers = buildScapeLayers(null, 30);
    expect(layers).toHaveLength(3);
    expect(layers.every((layer) => layer.depthCm > 0)).toBe(true);
    expect(layers[0]?.label).toBe("Drainage");
  });
});

describe("heading anchors", () => {
  const blocks = [
    { _type: "block", _key: "a", style: "h2", children: [{ _type: "span", _key: "s1", marks: [], text: "Why it works" }] },
    { _type: "block", _key: "b", style: "h2", children: [{ _type: "span", _key: "s2", marks: [], text: "Why it works" }] },
    { _type: "block", _key: "c", style: "h3", children: [{ _type: "span", _key: "s3", marks: [], text: "Drainage & layers" }] },
  ] as PortableTextBlock[];

  it("produces stable human-readable, unique anchors", () => {
    const ids = headingIdMap(blocks);
    expect(ids.get("a")).toBe("why-it-works");
    expect(ids.get("b")).toBe("why-it-works-2");
    expect(ids.get("c")).toBe("drainage-layers");
    expect(extractHeadings(blocks).map((heading) => heading.id)).toEqual([
      "why-it-works",
      "why-it-works-2",
      "drainage-layers",
    ]);
  });
});
