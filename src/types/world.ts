export type WorldContinentId =
  | "south-america"
  | "africa"
  | "asia"
  | "oceania"
  | "north-america"
  | "europe"
  | "antarctica";

export type WorldBiomeId =
  | "tropical-rainforest"
  | "temperate-forest"
  | "desert"
  | "arctic-polar"
  | "cloud-forest"
  | "wetland"
  | "mangrove"
  | "coral-reef"
  | "alpine";

export type WorldSceneType =
  | "rainforest"
  | "temperate-forest"
  | "desert"
  | "arctic"
  | "antarctic"
  | "cloud-forest"
  | "wetland"
  | "mangrove"
  | "reef"
  | "alpine";

export type WorldObjectVisual =
  | "emergent-tree"
  | "tree"
  | "canopy"
  | "fern"
  | "shrub"
  | "flower"
  | "moss"
  | "log"
  | "water"
  | "dune"
  | "rock"
  | "ice"
  | "glacier"
  | "mountain"
  | "cloud"
  | "coral"
  | "animal"
  | "bird"
  | "marine"
  | "insect"
  | "microbe"
  | "soil"
  | "oasis";

export interface WorldReference {
  title: string;
  publisher: string;
  url: string;
  accessedAt: string;
  note?: string;
}

/** Licensed real-world photography for a region, stored locally under /public. */
export interface WorldRegionMedia {
  src: string;
  alt: string;
  caption: string;
  credit: string;
  licenseName: string;
  licenseUrl: string;
  sourceName: string;
  sourceUrl: string;
  width: number;
  height: number;
}

export interface WorldSpecies {
  id: string;
  commonName: string;
  scientificName: string;
  group: "flora" | "fauna";
  description: string;
  habitat: string;
  ecologicalRole: string;
  adaptations: string;
  /** Existing BioTerraLab plant record that documents this species or a close terrarium analogue. */
  relatedPlantSlug?: string;
  /** True when relatedPlantSlug is an analogue rather than the exact wild species. */
  relatedPlantIsAnalogue?: boolean;
}

export interface WorldAdaptation {
  title: string;
  detail: string;
  species?: string;
}

export interface WorldConservation {
  status?: string;
  threats: string[];
  degradation: string[];
  challenges: string[];
  initiatives: { name: string; detail: string; url?: string }[];
}

export interface WorldGeography {
  position: string;
  terrain: string;
  elevation: string;
  features: string[];
  context: string;
}

export interface WorldClimate {
  classification: string;
  temperature: string;
  precipitation: string;
  humidity?: string;
  seasons: string;
  conditions: string;
  note?: string;
}

export interface WorldEcosystem {
  vegetation: string;
  soil: string;
  water: string;
  nutrientCycles: string;
  microhabitats: string[];
  interactions: string[];
}

export interface WorldSceneObject {
  id: string;
  label: string;
  kind: string;
  visual: WorldObjectVisual;
  /** Isometric grid coordinates (0–8 across each axis); mapped onto the diorama plinth. */
  grid: { x: number; y: number };
  scale?: number;
  detail: string;
  /** Links this scene object to a species entry in flora/fauna for discovery tracking. */
  speciesId?: string;
  /** Groups related objects into a habitat layer or environmental feature. */
  layer?: string;
}

export interface WorldVisualEnvironment {
  scene: WorldSceneType;
  variant?: string;
  palette: {
    skyTop: string;
    skyBottom: string;
    terrain: string;
    terrainDark: string;
    strata: string;
    accent: string;
    water?: string;
  };
  objects: WorldSceneObject[];
  legend: string[];
  caption: string;
}

export interface WorldRelatedLinks {
  plants: string[];
  terrariumTypes: string[];
  guides: string[];
  articles: string[];
  glossary: string[];
  scapes: string[];
}

export interface WorldRegion {
  id: string;
  slug: string;
  name: string;
  alternateNames: string[];
  continent: WorldContinentId;
  countries: string[];
  latitude: number;
  longitude: number;
  biome: WorldBiomeId;
  ecosystemTypes: string[];
  geographicType: string;
  classificationNote: string;
  description: string;
  heroDescription: string;
  geography: WorldGeography;
  climate: WorldClimate;
  ecosystem: WorldEcosystem;
  flora: WorldSpecies[];
  fauna: WorldSpecies[];
  adaptations: WorldAdaptation[];
  conservation: WorldConservation;
  visualEnvironment: WorldVisualEnvironment;
  /** Real landscape photograph used as the primary visual environment. */
  media: WorldRegionMedia;
  references: WorldReference[];
  related: WorldRelatedLinks;
  featured: boolean;
  detailed: boolean;
  publishedStatus: "published";
  updatedAt: string;
}

/** Trimmed region payload safe for the interactive map, filters and journal catalog. */
export interface WorldRegionSummary {
  id: string;
  slug: string;
  name: string;
  alternateNames: string[];
  continent: WorldContinentId;
  continentLabel: string;
  countries: string[];
  countryLabel: string;
  latitude: number;
  longitude: number;
  biome: WorldBiomeId;
  biomeLabel: string;
  biomeColor: string;
  ecosystemTypes: string[];
  ecosystemLabels: string[];
  geographicType: string;
  description: string;
  climateBrief: string;
  temperatureBrief: string;
  precipitationBrief: string;
  seasonsBrief: string;
  media: WorldRegionMedia;
  featured: boolean;
  detailed: boolean;
}

export interface WorldSpeciesIndexEntry {
  key: string;
  regionSlug: string;
  regionName: string;
  speciesId: string;
  commonName: string;
  scientificName: string;
  group: "flora" | "fauna";
  description: string;
  ecologicalRole: string;
}

export interface WorldNoteIndexEntry {
  key: string;
  regionSlug: string;
  regionName: string;
  objectId: string;
  label: string;
  detail: string;
  layer?: string;
}

export interface WorldCatalog {
  regions: WorldRegionSummary[];
  species: WorldSpeciesIndexEntry[];
  notes: WorldNoteIndexEntry[];
}
