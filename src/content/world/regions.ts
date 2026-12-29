import type {
  WorldCatalog,
  WorldNoteIndexEntry,
  WorldRegion,
  WorldRegionSummary,
  WorldSpeciesIndexEntry,
} from "@/types/world";
import { biomeMeta, continentLabel, ecosystemLabel } from "./taxonomy";
import { WORLD_REGION_MEDIA } from "./media";
import { detailedRegions } from "./regions-detailed";
import { forestRegions } from "./regions-forests";
import { remainingRegions } from "./regions-remaining";

const baseRegions: Omit<WorldRegion, "media">[] = [
  ...detailedRegions,
  ...forestRegions,
  ...remainingRegions,
];

export const worldRegions: WorldRegion[] = baseRegions.map((region) => {
  const media = WORLD_REGION_MEDIA[region.slug];
  if (!media) throw new Error(`Missing World media metadata for ${region.slug}`);
  return { ...region, media };
});

const regionBySlug = new Map(worldRegions.map((region) => [region.slug, region]));

export function getWorldRegion(slug: string): WorldRegion | undefined {
  return regionBySlug.get(slug);
}

export function getAllWorldSlugs(): string[] {
  return worldRegions.map((region) => region.slug);
}

export function summarizeWorldRegion(region: WorldRegion): WorldRegionSummary {
  const biome = biomeMeta(region.biome);
  return {
    id: region.id,
    slug: region.slug,
    name: region.name,
    alternateNames: region.alternateNames,
    continent: region.continent,
    continentLabel: continentLabel(region.continent),
    countries: region.countries,
    countryLabel: region.countries.join(", "),
    latitude: region.latitude,
    longitude: region.longitude,
    biome: region.biome,
    biomeLabel: biome.label,
    biomeColor: biome.color,
    ecosystemTypes: region.ecosystemTypes,
    ecosystemLabels: region.ecosystemTypes.map(ecosystemLabel),
    geographicType: region.geographicType,
    description: region.description,
    climateBrief: region.climate.classification,
    temperatureBrief: region.climate.temperature,
    precipitationBrief: region.climate.precipitation,
    seasonsBrief: region.climate.seasons,
    media: region.media,
    featured: region.featured,
    detailed: region.detailed,
  };
}

export const worldRegionSummaries: WorldRegionSummary[] = worldRegions.map(summarizeWorldRegion);

export const worldSpeciesIndex: WorldSpeciesIndexEntry[] = worldRegions.flatMap((region) => [
  ...region.flora.map((species) => ({
    key: `${region.slug}:${species.id}`,
    regionSlug: region.slug,
    regionName: region.name,
    speciesId: species.id,
    commonName: species.commonName,
    scientificName: species.scientificName,
    group: species.group,
    description: species.description,
    ecologicalRole: species.ecologicalRole,
  })),
  ...region.fauna.map((species) => ({
    key: `${region.slug}:${species.id}`,
    regionSlug: region.slug,
    regionName: region.name,
    speciesId: species.id,
    commonName: species.commonName,
    scientificName: species.scientificName,
    group: species.group,
    description: species.description,
    ecologicalRole: species.ecologicalRole,
  })),
]);

export const worldNoteIndex: WorldNoteIndexEntry[] = worldRegions.flatMap((region) =>
  region.visualEnvironment.objects.map((object) => ({
    key: `${region.slug}:${object.id}`,
    regionSlug: region.slug,
    regionName: region.name,
    objectId: object.id,
    label: object.label,
    detail: object.detail,
    ...(object.layer ? { layer: object.layer } : {}),
  })),
);

export const worldCatalog: WorldCatalog = {
  regions: worldRegionSummaries,
  species: worldSpeciesIndex,
  notes: worldNoteIndex,
};

/** Regions sharing a biome, used for related-region links and comparison activities. */
export function worldRegionsByBiome(biome: WorldRegion["biome"], excludeSlug?: string): WorldRegionSummary[] {
  return worldRegionSummaries.filter((region) => region.biome === biome && region.slug !== excludeSlug);
}

/** Other regions on the same continent, falling back to featured regions when none exist. */
export function nearbyWorldRegions(region: WorldRegion, limit = 3): WorldRegionSummary[] {
  const sameContinent = worldRegionSummaries.filter(
    (candidate) => candidate.continent === region.continent && candidate.slug !== region.slug,
  );
  const sameBiome = worldRegionsByBiome(region.biome, region.slug);
  const ordered = [...sameContinent, ...sameBiome, ...worldRegionSummaries.filter((candidate) => candidate.featured)];
  const seen = new Set<string>([region.slug]);
  const result: WorldRegionSummary[] = [];
  for (const candidate of ordered) {
    if (seen.has(candidate.slug)) continue;
    seen.add(candidate.slug);
    result.push(candidate);
    if (result.length >= limit) break;
  }
  return result;
}

export function regionSlugExists(slug: string): boolean {
  return regionBySlug.has(slug);
}
