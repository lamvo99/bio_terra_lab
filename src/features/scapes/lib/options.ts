import type { HardscapeOption } from "@/features/scapes/types";

export const ECOSYSTEM_OPTIONS = [
  { value: "closed-tropical", label: "Closed tropical terrarium" },
  { value: "semi-open-temperate", label: "Semi-open temperate" },
  { value: "open-desert", label: "Open arid display" },
  { value: "mossarium", label: "Mossarium" },
  { value: "paludarium", label: "Paludarium" },
  { value: "bioactive-vivarium", label: "Bioactive vivarium" },
  { value: "bottle-garden", label: "Bottle garden" },
  { value: "miniature-forest", label: "Miniature forest" },
] as const;

export const HARDSCAPE_STYLE_OPTIONS = [
  "Cork bark background",
  "Driftwood branch",
  "Dragon stone",
  "Seiryu stone",
  "Lava rock",
  "Mixed wood and stone",
] as const;

export const LIGHTING_OPTIONS = [
  "Natural window light",
  "Small LED (20–40 cm)",
  "LED bar (30–50 cm)",
  "No dedicated light yet",
] as const;

export const PLANT_GROUP_FILTERS = [
  { value: "all", label: "All groups" },
  { value: "tropical", label: "Tropical foliage" },
  { value: "aroid", label: "Aroids" },
  { value: "fern", label: "Ferns" },
  { value: "moss", label: "Moss" },
  { value: "orchid", label: "Orchids" },
  { value: "carnivorous", label: "Carnivorous" },
  { value: "groundcover", label: "Groundcover" },
  { value: "aquatic-marginal", label: "Aquatic / marginal" },
  { value: "succulent-arid", label: "Succulents" },
  { value: "bromeliad", label: "Bromeliads" },
] as const;

/**
 * Planning blocks, not product dimensions. Every block can be resized in the
 * inspector to match the real piece of wood, stone or hide on the bench.
 */
export const HARDSCAPE_CATALOG: HardscapeOption[] = [
  {
    id: "branch",
    title: "Branching wood",
    shape: "branch",
    widthCm: 36,
    depthCm: 24,
    heightCm: 46,
    description: "Vertical climbing structure with several forks.",
  },
  {
    id: "driftwood",
    title: "Driftwood",
    shape: "wood",
    widthCm: 42,
    depthCm: 13,
    heightCm: 15,
    description: "Low, horizontal wood for edges and shelter.",
  },
  {
    id: "rock",
    title: "River stone",
    shape: "rock",
    widthCm: 24,
    depthCm: 19,
    heightCm: 14,
    description: "Rounded stone for a bank or planting pocket.",
  },
  {
    id: "stone",
    title: "Stone cluster",
    shape: "stone",
    widthCm: 20,
    depthCm: 17,
    heightCm: 22,
    description: "A compact group of upright stones.",
  },
  {
    id: "pillar",
    title: "Upright stone",
    shape: "stone",
    widthCm: 14,
    depthCm: 13,
    heightCm: 29,
    description: "A narrow vertical stone or rock pillar.",
  },
  {
    id: "cork-tube",
    title: "Cork tube",
    shape: "tube",
    widthCm: 14,
    depthCm: 14,
    heightCm: 40,
    description: "Hollow tube for climbing, hiding and mounting plants.",
  },
  {
    id: "cork-hide",
    title: "Cork hide",
    shape: "hide",
    widthCm: 24,
    depthCm: 19,
    heightCm: 14,
    description: "Open cork arch that creates a sheltered zone.",
  },
  {
    id: "water-bowl",
    title: "Water bowl",
    shape: "bowl",
    widthCm: 15,
    depthCm: 12,
    heightCm: 4,
    description: "Shallow water surface or feeding station.",
  },
  {
    id: "bamboo",
    title: "Bamboo pole",
    shape: "bamboo",
    widthCm: 5,
    depthCm: 5,
    heightCm: 44,
    description: "Thin vertical pole for a climbing route.",
  },
];

export const HARDSCAPE_BY_ID = new Map(HARDSCAPE_CATALOG.map((item) => [item.id, item]));

export const DEFAULT_ECOSYSTEM = ECOSYSTEM_OPTIONS[0].value;
export const DEFAULT_HARDSCAPE_STYLE = HARDSCAPE_STYLE_OPTIONS[0];
export const DEFAULT_LIGHTING = LIGHTING_OPTIONS[1];
