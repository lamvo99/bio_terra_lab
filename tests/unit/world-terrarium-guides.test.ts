import { describe, expect, it } from "vitest";
import { WORLD_BIOMES } from "@/content/world/taxonomy";
import { worldRegions } from "@/content/world/regions";
import { WORLD_RESOURCE_CATALOG } from "@/content/world/resources";
import {
  REGION_TERRARIUM_NOTES,
  TERRARIUM_GUIDES,
  getRegionTerrariumNote,
  getTerrariumGuide,
} from "@/content/world/terrarium-guides";
import { allDocuments } from "../../scripts/sanity/content";

function seedSlugsByType(): Map<string, Set<string>> {
  const map = new Map<string, Set<string>>();
  for (const doc of allDocuments) {
    const slug = (doc.slug as { current?: string } | undefined)?.current;
    if (!slug) continue;
    if (!map.has(doc._type)) map.set(doc._type, new Set());
    map.get(doc._type)!.add(slug);
  }
  return map;
}

const seedSlugs = seedSlugsByType();

describe("World terrarium build guides", () => {
  it("provides a complete, actionable guide for every biome", () => {
    expect(Object.keys(TERRARIUM_GUIDES).sort()).toEqual(WORLD_BIOMES.map((biome) => biome.id).sort());
    for (const biome of WORLD_BIOMES) {
      const guide = getTerrariumGuide(biome.id);
      expect(guide.title.length, `${biome.id} title`).toBeGreaterThan(5);
      expect(guide.summary.length, `${biome.id} summary`).toBeGreaterThan(50);
      expect(guide.difficulty.length, `${biome.id} difficulty`).toBeGreaterThan(15);
      for (const field of [
        "container",
        "substrate",
        "lighting",
        "watering",
        "humidity",
        "airflow",
        "temperature",
        "cleanupCrew",
      ] as const) {
        expect(guide[field].length, `${biome.id} ${field}`).toBeGreaterThan(35);
      }
      expect(guide.steps.length, `${biome.id} steps`).toBeGreaterThanOrEqual(4);
      for (const step of guide.steps) {
        expect(step.title.trim().length, `${biome.id} step title`).toBeGreaterThan(5);
        expect(step.detail.trim().length, `${biome.id} step detail`).toBeGreaterThan(40);
      }
      expect(guide.avoid.length, `${biome.id} avoid`).toBeGreaterThanOrEqual(3);
      expect(guide.safetyNote.length, `${biome.id} safety note`).toBeGreaterThan(60);
      expect(guide.terrariumTypeSlugs.length, `${biome.id} terrarium formats`).toBeGreaterThan(0);
      expect(guide.guideSlugs.length, `${biome.id} guides`).toBeGreaterThan(0);
      expect(guide.articleSlugs.length, `${biome.id} articles`).toBeGreaterThan(0);
    }
  });

  it("links only to real BioTerraLab plant profiles, substrates, guides, formats and articles", () => {
    for (const biome of WORLD_BIOMES) {
      const guide = getTerrariumGuide(biome.id);
      if (biome.id === "coral-reef") {
        expect(guide.plantPicks).toEqual([]);
      } else {
        expect(guide.plantPicks.length, `${biome.id} plant picks`).toBeGreaterThanOrEqual(1);
      }
      const pickedSlugs = new Set<string>();
      for (const pick of guide.plantPicks) {
        expect(pickedSlugs.has(pick.slug), `${biome.id} duplicate plant ${pick.slug}`).toBe(false);
        pickedSlugs.add(pick.slug);
        expect(WORLD_RESOURCE_CATALOG.plant[pick.slug], `${biome.id} catalog plant ${pick.slug}`).toBeTruthy();
        expect(seedSlugs.get("plant")?.has(pick.slug), `${biome.id} seed plant ${pick.slug}`).toBe(true);
        expect(pick.why.length, `${biome.id} why ${pick.slug}`).toBeGreaterThan(35);
      }
      if (guide.substrateSlug) {
        expect(
          WORLD_RESOURCE_CATALOG.substrate[guide.substrateSlug],
          `${biome.id} substrate ${guide.substrateSlug}`,
        ).toBeTruthy();
        expect(seedSlugs.get("substrate")?.has(guide.substrateSlug), `${biome.id} seed substrate`).toBe(true);
      }
      for (const slug of guide.terrariumTypeSlugs) {
        expect(WORLD_RESOURCE_CATALOG.terrariumType[slug], `${biome.id} type ${slug}`).toBeTruthy();
        expect(seedSlugs.get("terrariumType")?.has(slug), `${biome.id} seed type ${slug}`).toBe(true);
      }
      for (const slug of guide.guideSlugs) {
        expect(WORLD_RESOURCE_CATALOG.guide[slug], `${biome.id} guide ${slug}`).toBeTruthy();
        expect(seedSlugs.get("guide")?.has(slug), `${biome.id} seed guide ${slug}`).toBe(true);
      }
      for (const slug of guide.articleSlugs) {
        expect(WORLD_RESOURCE_CATALOG.article[slug], `${biome.id} article ${slug}`).toBeTruthy();
        expect(seedSlugs.get("article")?.has(slug), `${biome.id} seed article ${slug}`).toBe(true);
      }
    }
  });

  it("explains the limits of the reef, mangrove, polar and alpine analogues honestly", () => {
    expect(getTerrariumGuide("coral-reef").difficulty.toLowerCase()).toContain("not suitable");
    expect(getTerrariumGuide("mangrove").difficulty.toLowerCase()).toContain("specialist");
    expect(getTerrariumGuide("arctic-polar").safetyNote.toLowerCase()).toContain("never collect");
    expect(getTerrariumGuide("alpine").safetyNote.toLowerCase()).toContain("never collect");
  });

  it("gives every region a specific terrarium note", () => {
    expect(Object.keys(REGION_TERRARIUM_NOTES).sort()).toEqual(worldRegions.map((region) => region.slug).sort());
    for (const region of worldRegions) {
      const note = getRegionTerrariumNote(region.slug);
      expect(note, region.slug).toBeTruthy();
      expect(note!.length, `${region.slug} note`).toBeGreaterThan(80);
      expect(note!.toLowerCase()).not.toContain("undefined");
    }
    expect(getRegionTerrariumNote("not-a-region")).toBeUndefined();
  });
});
