import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { WORLD_MAP_MEDIA } from "@/content/world/media";
import {
  getWorldRegion,
  nearbyWorldRegions,
  summarizeWorldRegion,
  worldCatalog,
  worldNoteIndex,
  worldRegions,
  worldSpeciesIndex,
} from "@/content/world/regions";
import {
  WORLD_BIOMES,
  WORLD_CONTINENTS,
  biomeMeta,
  continentLabel,
  ecosystemLabel,
} from "@/content/world/taxonomy";
import {
  WORLD_RESOURCE_CATALOG,
  WORLD_RESOURCE_GROUPS,
  resolveRelatedResources,
  resourceHref,
} from "@/content/world/resources";
import { allDocuments } from "../../scripts/sanity/content";

const REQUIRED_SLUGS = [
  "amazon-rainforest",
  "congo-basin",
  "borneo-rainforest",
  "daintree-rainforest",
  "new-guinea-rainforest",
  "olympic-national-park",
  "tongass-national-forest",
  "bialowieza-forest",
  "fiordland",
  "sahara-desert",
  "taklamakan-desert",
  "gobi-desert",
  "atacama-desert",
  "namib-desert",
  "mojave-desert",
  "svalbard",
  "greenland",
  "arctic-tundra",
  "antarctic-peninsula",
  "mcmurdo-dry-valleys",
  "monteverde-cloud-forest",
  "pantanal",
  "sundarbans",
  "great-barrier-reef",
  "swiss-alps",
];

const REQUIRED_DETAILED = [
  "amazon-rainforest",
  "sahara-desert",
  "taklamakan-desert",
  "svalbard",
  "antarctic-peninsula",
];

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

const longText = (value: string, label: string) => expect(value.trim().length, label).toBeGreaterThan(20);
const present = (value: string, label: string) => expect(value.trim().length, label).toBeGreaterThan(2);

function seedSlugsByType(): Map<string, Set<string>> {
  const map = new Map<string, Set<string>>();
  for (const doc of allDocuments) {
    const slug = (doc.slug as { current?: string } | undefined)?.current;
    if (!slug) continue;
    const type = doc._type;
    if (!map.has(type)) map.set(type, new Set());
    map.get(type)!.add(slug);
  }
  return map;
}

const seedSlugs = seedSlugsByType();
const biomeIds = new Set(WORLD_BIOMES.map((biome) => biome.id));
const continentIds = new Set(WORLD_CONTINENTS.map((continent) => continent.id));

describe("BioTerra World region dataset", () => {
  it("contains the 25 required locations with unique ids and slugs", () => {
    expect(worldRegions).toHaveLength(25);
    expect(worldRegions.map((region) => region.slug).sort()).toEqual([...REQUIRED_SLUGS].sort());
    expect(new Set(worldRegions.map((region) => region.slug)).size).toBe(25);
    expect(new Set(worldRegions.map((region) => region.id)).size).toBe(25);
  });

  it("marks exactly the five Phase 1 regions as detailed and featured", () => {
    const detailed = worldRegions.filter((region) => region.detailed).map((region) => region.slug).sort();
    expect(detailed).toEqual([...REQUIRED_DETAILED].sort());
    expect(worldRegions.filter((region) => region.featured).map((region) => region.slug).sort()).toEqual(
      [...REQUIRED_DETAILED].sort(),
    );
  });

  it("uses valid taxonomy, real coordinates and clean palette tokens for every region", () => {
    for (const region of worldRegions) {
      expect(biomeIds.has(region.biome), `${region.slug} biome`).toBe(true);
      expect(continentIds.has(region.continent), `${region.slug} continent`).toBe(true);
      expect(region.latitude, region.slug).toBeGreaterThanOrEqual(-90);
      expect(region.latitude, region.slug).toBeLessThanOrEqual(90);
      expect(region.longitude, region.slug).toBeGreaterThanOrEqual(-180);
      expect(region.longitude, region.slug).toBeLessThanOrEqual(180);
      expect(region.publishedStatus, region.slug).toBe("published");
      expect(region.updatedAt, region.slug).toMatch(ISO_DATE);

      const palette = region.visualEnvironment.palette;
      for (const key of ["skyTop", "skyBottom", "terrain", "terrainDark", "strata", "accent"] as const) {
        expect(palette[key], `${region.slug} palette.${key}`).toMatch(HEX_COLOR);
      }
      if (palette.water) expect(palette.water, `${region.slug} palette.water`).toMatch(HEX_COLOR);

      expect(region.ecosystemTypes.length, region.slug).toBeGreaterThanOrEqual(1);
      for (const type of region.ecosystemTypes) {
        expect(ecosystemLabel(type), `${region.slug} ecosystem label ${type}`).not.toBe(type.replace(/-/g, " "));
      }
    }
  });

  it("provides complete structured content for every region", () => {
    for (const region of worldRegions) {
      const where = region.slug;
      longText(region.description, `${where} description`);
      longText(region.heroDescription, `${where} heroDescription`);
      longText(region.classificationNote, `${where} classificationNote`);
      present(region.geographicType, `${where} geographicType`);
      expect(region.countries.length, `${where} countries`).toBeGreaterThan(0);
      expect(region.alternateNames.length, `${where} alternateNames`).toBeGreaterThan(0);

      longText(region.geography.position, `${where} geography.position`);
      longText(region.geography.terrain, `${where} geography.terrain`);
      longText(region.geography.elevation, `${where} geography.elevation`);
      longText(region.geography.context, `${where} geography.context`);
      expect(region.geography.features.length, `${where} geography.features`).toBeGreaterThanOrEqual(3);

      longText(region.climate.classification, `${where} climate.classification`);
      longText(region.climate.temperature, `${where} climate.temperature`);
      longText(region.climate.precipitation, `${where} climate.precipitation`);
      longText(region.climate.seasons, `${where} climate.seasons`);
      longText(region.climate.conditions, `${where} climate.conditions`);

      longText(region.ecosystem.vegetation, `${where} ecosystem.vegetation`);
      longText(region.ecosystem.soil, `${where} ecosystem.soil`);
      longText(region.ecosystem.water, `${where} ecosystem.water`);
      longText(region.ecosystem.nutrientCycles, `${where} ecosystem.nutrientCycles`);
      expect(region.ecosystem.microhabitats.length, `${where} microhabitats`).toBeGreaterThanOrEqual(3);
      expect(region.ecosystem.interactions.length, `${where} interactions`).toBeGreaterThanOrEqual(3);

      expect(region.flora.length, `${where} flora`).toBeGreaterThanOrEqual(2);
      expect(region.fauna.length, `${where} fauna`).toBeGreaterThanOrEqual(3);
      expect(region.adaptations.length, `${where} adaptations`).toBeGreaterThanOrEqual(3);

      expect(region.conservation.threats.length, `${where} threats`).toBeGreaterThanOrEqual(2);
      expect(region.conservation.degradation.length, `${where} degradation`).toBeGreaterThanOrEqual(1);
      expect(region.conservation.challenges.length, `${where} challenges`).toBeGreaterThanOrEqual(2);
      expect(region.conservation.initiatives.length, `${where} initiatives`).toBeGreaterThanOrEqual(1);
      for (const initiative of region.conservation.initiatives) {
        present(initiative.name, `${where} initiative name`);
        longText(initiative.detail, `${where} initiative detail`);
        if (initiative.url) expect(initiative.url, `${where} initiative url`).toMatch(/^https?:\/\//);
      }
    }
  });

  it("keeps species, scene objects and species references internally consistent", () => {
    for (const region of worldRegions) {
      const where = region.slug;
      const allSpecies = [...region.flora, ...region.fauna];
      const speciesIds = allSpecies.map((species) => species.id);
      expect(new Set(speciesIds).size, `${where} duplicate species id`).toBe(speciesIds.length);

      for (const species of allSpecies) {
        present(species.commonName, `${where} ${species.id} commonName`);
        present(species.scientificName, `${where} ${species.id} scientificName`);
        longText(species.description, `${where} ${species.id} description`);
        longText(species.habitat, `${where} ${species.id} habitat`);
        longText(species.ecologicalRole, `${where} ${species.id} ecologicalRole`);
        longText(species.adaptations, `${where} ${species.id} adaptations`);
        expect(["flora", "fauna"], `${where} ${species.id} group`).toContain(species.group);
        if (species.relatedPlantSlug) {
          expect(WORLD_RESOURCE_CATALOG.plant[species.relatedPlantSlug], `${where} related plant catalog`).toBeTruthy();
          expect(seedSlugs.get("plant")?.has(species.relatedPlantSlug), `${where} related plant seed`).toBe(true);
        }
      }

      const environment = region.visualEnvironment;
      longText(environment.caption, `${where} scene caption`);
      expect(environment.objects.length, `${where} scene objects`).toBeGreaterThanOrEqual(5);
      expect(environment.legend.length, `${where} legend`).toBeGreaterThanOrEqual(3);
      const objectIds = environment.objects.map((object) => object.id);
      expect(new Set(objectIds).size, `${where} duplicate scene object id`).toBe(objectIds.length);
      const speciesSet = new Set(speciesIds);
      for (const object of environment.objects) {
        present(object.label, `${where} ${object.id} label`);
        present(object.kind, `${where} ${object.id} kind`);
        longText(object.detail, `${where} ${object.id} detail`);
        expect(object.grid.x, `${where} ${object.id} grid.x`).toBeGreaterThanOrEqual(0);
        expect(object.grid.x, `${where} ${object.id} grid.x`).toBeLessThanOrEqual(8);
        expect(object.grid.y, `${where} ${object.id} grid.y`).toBeGreaterThanOrEqual(0);
        expect(object.grid.y, `${where} ${object.id} grid.y`).toBeLessThanOrEqual(8);
        if (object.scale != null) {
          expect(object.scale, `${where} ${object.id} scale`).toBeGreaterThan(0.4);
          expect(object.scale, `${where} ${object.id} scale`).toBeLessThanOrEqual(2);
        }
        if (object.speciesId) {
          expect(speciesSet.has(object.speciesId), `${where} ${object.id} speciesId ${object.speciesId}`).toBe(true);
        }
      }
      // At least one scene object must link to a species so discovery tracking is usable.
      expect(environment.objects.some((object) => object.speciesId), `${where} species-linked object`).toBe(true);
    }
  });

  it("provides a licensed real-world photograph for every region plus the satellite base map", () => {
    const allowedLicense = /^(CC BY(-SA)? \d\.\d|CC0|Public domain|GFDL)/i;
    const sources = new Set<string>();
    for (const region of worldRegions) {
      const media = region.media;
      expect(media, `${region.slug} media`).toBeTruthy();
      expect(media.src, `${region.slug} media src`).toBe(`/world/regions/${region.slug}.jpg`);
      expect(sources.has(media.src), `${region.slug} unique media src`).toBe(false);
      sources.add(media.src);
      longText(media.alt, `${region.slug} media alt`);
      longText(media.caption, `${region.slug} media caption`);
      present(media.credit, `${region.slug} media credit`);
      expect(media.credit, `${region.slug} media credit`).not.toMatch(/\?/);
      expect(media.licenseName, `${region.slug} media license`).toMatch(allowedLicense);
      expect(media.licenseUrl, `${region.slug} media license URL`).toMatch(/^https:\/\//);
      expect(media.sourceName, `${region.slug} media source`).toContain("Wikimedia Commons");
      expect(media.sourceUrl, `${region.slug} media source URL`).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
      expect(media.width, `${region.slug} media width`).toBeGreaterThanOrEqual(900);
      expect(media.height, `${region.slug} media height`).toBeGreaterThanOrEqual(600);

      const file = path.join(process.cwd(), "public", media.src.replace(/^\//, ""));
      expect(fs.existsSync(file), `${region.slug} local image file`).toBe(true);
      expect(fs.statSync(file).size, `${region.slug} local image size`).toBeGreaterThan(20_000);

      const summary = summarizeWorldRegion(region);
      expect(summary.media, `${region.slug} summary media`).toEqual(media);
    }

    expect(WORLD_MAP_MEDIA.src).toBe("/world/world-map.jpg");
    expect(WORLD_MAP_MEDIA.licenseName).toMatch(/Public domain/i);
    expect(WORLD_MAP_MEDIA.sourceUrl).toContain("Blue_Marble_2002");
    expect(WORLD_MAP_MEDIA.width / WORLD_MAP_MEDIA.height).toBeCloseTo(2, 2);
    const mapFile = path.join(process.cwd(), "public", WORLD_MAP_MEDIA.src.replace(/^\//, ""));
    expect(fs.existsSync(mapFile), "world-map.jpg exists").toBe(true);
    expect(fs.statSync(mapFile).size, "world-map.jpg size").toBeGreaterThan(50_000);
  });

  it("ships the local CC0 surface textures required by the 3D landscape models", () => {
    for (const file of [
      "sand_diff.jpg",
      "sand_normal.jpg",
      "forest_diff.jpg",
      "forest_normal.jpg",
      "rock_diff.jpg",
      "rock_normal.jpg",
      "snow_diff.jpg",
      "snow_normal.jpg",
      "coral_diff.jpg",
      "coral_normal.jpg",
    ]) {
      const asset = path.join(process.cwd(), "public", "world", "3d", "textures", file);
      expect(fs.existsSync(asset), `${file} exists`).toBe(true);
      expect(fs.statSync(asset).size, `${file} size`).toBeGreaterThan(100_000);
    }
  });

  it("gives every region credible institutional references with access dates", () => {
    for (const region of worldRegions) {
      expect(region.references.length, `${region.slug} references`).toBeGreaterThanOrEqual(2);
      const urls = new Set<string>();
      for (const reference of region.references) {
        present(reference.title, `${region.slug} reference title`);
        present(reference.publisher, `${region.slug} reference publisher`);
        expect(reference.url, `${region.slug} reference URL`).toMatch(/^https?:\/\/[^\s]+$/);
        expect(reference.accessedAt, `${region.slug} access date`).toMatch(ISO_DATE);
        expect(urls.has(reference.url), `${region.slug} duplicate reference URL`).toBe(false);
        urls.add(reference.url);
      }
    }
  });

  it("only links related resources to real existing BioTerraLab records", () => {
    for (const region of worldRegions) {
      for (const group of WORLD_RESOURCE_GROUPS) {
        for (const slug of region.related[group.key]) {
          expect(WORLD_RESOURCE_CATALOG[group.type][slug], `${region.slug} catalog ${group.type}:${slug}`).toBeTruthy();
          expect(seedSlugs.get(group.type)?.has(slug), `${region.slug} seed ${group.type}:${slug}`).toBe(true);
          expect(resourceHref(group.type, slug)).toContain(`/${slug}`);
        }
      }
      const resolved = resolveRelatedResources(region.related);
      const expectedCount = WORLD_RESOURCE_GROUPS.reduce((sum, group) => sum + region.related[group.key].length, 0);
      expect(resolved.length, `${region.slug} resolved related count`).toBe(expectedCount);
    }
  });

  it("builds map summaries, species and note catalogues without drift", () => {
    expect(worldCatalog.regions).toHaveLength(worldRegions.length);
    const expectedSpecies = worldRegions.reduce((sum, region) => sum + region.flora.length + region.fauna.length, 0);
    const expectedNotes = worldRegions.reduce((sum, region) => sum + region.visualEnvironment.objects.length, 0);
    expect(worldSpeciesIndex).toHaveLength(expectedSpecies);
    expect(worldNoteIndex).toHaveLength(expectedNotes);
    expect(new Set(worldSpeciesIndex.map((entry) => entry.key)).size).toBe(expectedSpecies);
    expect(new Set(worldNoteIndex.map((entry) => entry.key)).size).toBe(expectedNotes);

    const amazon = getWorldRegion("amazon-rainforest")!;
    const summary = summarizeWorldRegion(amazon);
    expect(summary.continentLabel).toBe(continentLabel("south-america"));
    expect(summary.biomeLabel).toBe(biomeMeta("tropical-rainforest").label);
    expect(summary.biomeColor).toMatch(HEX_COLOR);
    expect(summary.ecosystemLabels).toHaveLength(amazon.ecosystemTypes.length);
    expect(summary.countryLabel).toContain("Brazil");
    expect(getWorldRegion("not-a-real-place")).toBeUndefined();
  });

  it("returns nearby regions without duplicates or the current region", () => {
    const neighbors = nearbyWorldRegions(getWorldRegion("svalbard")!, 5);
    expect(neighbors).toHaveLength(5);
    expect(new Set(neighbors.map((region) => region.slug)).size).toBe(5);
    expect(neighbors.some((region) => region.slug === "svalbard")).toBe(false);
    expect(neighbors.map((region) => region.slug)).toEqual(expect.arrayContaining(["greenland", "antarctic-peninsula"]));
  });
});
