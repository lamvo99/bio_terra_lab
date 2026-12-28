import type { WorldBiomeId, WorldContinentId } from "@/types/world";

export const WORLD_BIOMES: {
  id: WorldBiomeId;
  label: string;
  shortLabel: string;
  description: string;
  color: string;
}[] = [
  {
    id: "tropical-rainforest",
    label: "Tropical rainforest",
    shortLabel: "Rainforest",
    description:
      "Equatorial lowland and montane rainforests with layered canopies, high humidity and exceptional plant and animal diversity.",
    color: "#2f7d5a",
  },
  {
    id: "temperate-forest",
    label: "Temperate & ancient forest",
    shortLabel: "Temperate forest",
    description:
      "Temperate rainforests and old-growth broadleaf and conifer forests shaped by cool, wet climates and long ecological continuity.",
    color: "#66813f",
  },
  {
    id: "desert",
    label: "Desert",
    shortLabel: "Desert",
    description:
      "Arid and hyper-arid regions where water scarcity shapes landforms, plant adaptations and animal activity.",
    color: "#c58a3a",
  },
  {
    id: "arctic-polar",
    label: "Arctic & polar",
    shortLabel: "Arctic & polar",
    description:
      "Polar and high-latitude environments shaped by ice, permafrost, extreme seasonality and short growing seasons.",
    color: "#6e9dad",
  },
  {
    id: "cloud-forest",
    label: "Tropical montane cloud forest",
    shortLabel: "Cloud forest",
    description:
      "High-elevation tropical forests sustained by frequent cloud and mist, with mossy trees and abundant epiphytes.",
    color: "#4f8d82",
  },
  {
    id: "wetland",
    label: "Tropical wetland",
    shortLabel: "Wetland",
    description:
      "Seasonally flooded freshwater landscapes where water pulses drive nutrient renewal and huge concentrations of wildlife.",
    color: "#5c938c",
  },
  {
    id: "mangrove",
    label: "Mangrove",
    shortLabel: "Mangrove",
    description:
      "Tidal forests rooted in saline coastal sediment, connecting land and sea and buffering coastlines.",
    color: "#4d7b5c",
  },
  {
    id: "coral-reef",
    label: "Coral reef",
    shortLabel: "Coral reef",
    description:
      "Shallow tropical marine reef systems built by corals and algae, supporting extraordinary marine biodiversity.",
    color: "#2f8f9d",
  },
  {
    id: "alpine",
    label: "Alpine",
    shortLabel: "Alpine",
    description:
      "High-mountain environments above the tree line, where temperature, snow and steep terrain create sharp altitudinal zones.",
    color: "#7b8694",
  },
];

export const WORLD_CONTINENTS: { id: WorldContinentId; label: string }[] = [
  { id: "south-america", label: "South America" },
  { id: "africa", label: "Africa" },
  { id: "asia", label: "Asia" },
  { id: "oceania", label: "Oceania" },
  { id: "north-america", label: "North America" },
  { id: "europe", label: "Europe" },
  { id: "antarctica", label: "Antarctica" },
];

export const WORLD_ECOSYSTEM_LABELS: Record<string, string> = {
  "lowland-rainforest": "Lowland rainforest",
  "montane-rainforest": "Montane rainforest",
  "flooded-forest": "Seasonally flooded forest (várzea / igapó)",
  "peat-swamp-forest": "Peat-swamp forest",
  "temperate-rainforest": "Temperate rainforest",
  "old-growth-broadleaf": "Old-growth broadleaf forest",
  "alpine-meadow": "Alpine meadow and dwarf-shrub heath",
  "hot-desert": "Hot subtropical desert",
  "cold-desert": "Cold-winter desert",
  "fog-desert": "Coastal fog desert",
  "coastal-mangrove": "Tidal mangrove forest",
  "coral-reef": "Coral reef and lagoon",
  "alpine-glacier": "Glacier and nival zone",
  "arctic-tundra": "Arctic tundra",
  "polar-desert": "Polar desert and ice sheet",
  "ice-free-valley": "Ice-free polar valley",
  "tropical-cloud-forest": "Tropical montane cloud forest",
  "seasonal-wetland": "Seasonally flooded wetland",
  "sahel-transition": "Desert margin / wadi",
  "shrub-steppe": "Shrub-steppe and desert steppe",
  "river-corridor": "River corridor",
  "coastal-fog-belt": "Coastal fog belt",
  "subalpine-conifer": "Subalpine conifer forest",
  "alpine-scrub": "Alpine scrub and fell field",
};

export function biomeMeta(id: WorldBiomeId) {
  return WORLD_BIOMES.find((biome) => biome.id === id) ?? WORLD_BIOMES[0]!;
}

export function continentLabel(id: WorldContinentId) {
  return WORLD_CONTINENTS.find((continent) => continent.id === id)?.label ?? id;
}

export function ecosystemLabel(id: string) {
  return WORLD_ECOSYSTEM_LABELS[id] ?? id.replace(/-/g, " ");
}
