import { hrefForType, type ContentType } from "@/lib/content/routes";

export type WorldResourceType =
  | "plant"
  | "terrariumType"
  | "substrate"
  | "guide"
  | "article"
  | "glossaryTerm"
  | "scape";

/**
 * Curated catalog of existing BioTerraLab records that the World feature links
 * to. Every slug is checked against the seeded content inventory in
 * `tests/unit/world-data.test.ts`, so the World feature never fabricates a URL.
 */
export const WORLD_RESOURCE_CATALOG: Record<WorldResourceType, Record<string, string>> = {
  plant: {
    "nephrolepis-exaltata": "Boston fern",
    "asplenium-nidus": "Bird's nest fern",
    "platycerium-bifurcatum": "Staghorn fern",
    "hedera-helix": "English ivy",
    "hypnum-cupressiforme": "Sheet moss",
    "sphagnum-palustre": "Bog sphagnum",
    "taxiphyllum-barbieri": "Java moss",
    "anubias-barteri-nana": "Anubias nana",
    "haworthia-cooperi": "Window haworthia",
    "drosera-capensis": "Cape sundew",
    "peperomia-caperata": "Emerald ripple peperomia",
    "dicranum-scoparium": "Mood moss",
    "leucobryum-glaucum": "Pincushion moss",
    "fissidens-fontanus": "Phoenix moss",
  },
  terrariumType: {
    "closed-tropical": "Closed tropical terrarium",
    "open-desert": "Open desert terrarium",
    "semi-open-temperate": "Semi-open temperate terrarium",
    mossarium: "Mossarium",
    paludarium: "Paludarium",
    "bioactive-vivarium": "Bioactive vivarium",
    "bottle-garden": "Bottle garden",
    "miniature-forest": "Miniature forest",
    bog: "Bog tray",
    "temperate-open": "Temperate open display",
  },
  substrate: {
    "closed-tropical-mix": "Closed tropical terrarium mix",
    "abg-tropical-mix": "ABG-style tropical mix",
    "moss-mix": "Moss carpet mix",
    "fern-mix": "Fern and understory mix",
    "paludarium-bank-mix": "Paludarium bank mix",
    "arid-succulent-mix": "Arid succulent mix",
    "epiphyte-mix": "Epiphyte mount mix",
    "carnivorous-mix": "Carnivorous plant mix",
    "propagation-mix": "Cutting and propagation mix",
    "bioactive-vivarium-mix": "Bioactive vivarium soil",
  },
  guide: {
    "build-closed-terrarium": "How to build a closed terrarium, step by step",
    "choose-container": "Choosing the right container for a terrarium",
    "drainage-layer": "Drainage layers and false bottoms explained",
    "planting-terrarium": "Planting a terrarium without overcrowding it",
    "moss-carpet": "How to establish a moss carpet that stays green",
    "paludarium-land-area": "Building the land area of a paludarium",
    "mount-epiphytes": "Mounting epiphytes on wood and cork",
    "humidity-without-mould": "Keeping humidity high without growing mould",
    "cleanup-crew": "Springtails and isopods: a realistic cleanup crew",
    "troubleshoot-terrarium": "A 10-minute terrarium troubleshooting routine",
    "choose-plants": "How to choose plants that will actually thrive together",
    "maintain-terrarium": "A realistic terrarium maintenance routine",
  },
  article: {
    "desert-terrarium-design": "Desert Terrarium Design: Beyond a Shelf of Succulents",
    "ferns-for-humid-spaces": "Ferns for Humid Miniature Ecosystems",
    "moss-growth-and-care": "Moss in Terrariums: Growth, Moisture and Care",
    "epiphyte-wall-design": "Epiphyte Wall Design: Building a Vertical Terrarium That Breathes",
    "paludarium-waterline-design": "How to Design a Paludarium Waterline That Looks Natural",
    "plants-for-miniature-forest": "How to Choose Plants for a Miniature Forest",
    "low-light-terrarium-plants": "Low-Light Terrariums: What Grows Without a Grow Light",
    "pet-safe-terrarium-plants": "Pet-Safe Terrariums: Choosing Plants When Cats and Dogs Live Indoors",
    "preventing-mold": "Preventing Mould in a Terrarium",
    "mossarium-build": "How to Build a Mossarium That Lasts More Than a Season",
    "drainage-and-substrate": "Understanding Drainage Layers and Substrate",
    "bioactive-vs-sterile-terrarium": "Bioactive vs Sterile Terrariums: The Real Trade-Offs",
    "carnivorous-plants-terrarium": "Carnivorous Plants in a Terrarium: Which Ones Work and Which Don't",
    "how-often-to-water-a-terrarium": "How Often Should You Water a Terrarium?",
  },
  glossaryTerm: {
    terrarium: "Terrarium",
    paludarium: "Paludarium",
    vivarium: "Vivarium",
    "bioactive-enclosure": "Bioactive enclosure",
    "false-bottom": "False bottom",
    "drainage-layer": "Drainage layer",
    substrate: "Substrate",
    hardscape: "Hardscape",
    epiphyte: "Epiphyte",
    photoperiod: "Photoperiod",
    ppfd: "PPFD",
    microclimate: "Microclimate",
    hygrometer: "Hygrometer",
    springtail: "Springtail",
    isopod: "Isopod",
  },
  scape: {
    "misty-ravine": "Misty Ravine",
    "cork-cliff": "Cork Cliff",
    "moss-carpet-study": "Moss Carpet Study",
    "river-bank": "Shallow River Bank",
    "desert-shelf": "Desert Shelf",
    "cloud-forest-jar": "Cloud Forest Jar",
    "fallen-log": "Fallen Log",
    "stone-terrace": "Stone Terrace",
    "night-jungle": "Night Jungle",
    "tiny-taiga": "Tiny Taiga",
    "epiphyte-wall": "Epiphyte Wall",
    "peat-bog": "Peat Bog Study",
  },
};

export const WORLD_RESOURCE_GROUPS: {
  key: keyof import("@/types/world").WorldRelatedLinks;
  type: WorldResourceType;
  label: string;
  description: string;
}[] = [
  { key: "plants", type: "plant", label: "Plant care records", description: "Existing plant profiles related to this biome." },
  {
    key: "terrariumTypes",
    type: "terrariumType",
    label: "Terrarium ecosystems",
    description: "Indoor ecosystem formats that echo this environment.",
  },
  { key: "guides", type: "guide", label: "Practical guides", description: "Techniques that connect this habitat to a build." },
  { key: "articles", type: "article", label: "Field articles", description: "Longer reads from the BioTerraLab blog." },
  { key: "glossary", type: "glossaryTerm", label: "Glossary terms", description: "The vocabulary behind the ecology." },
  { key: "scapes", type: "scape", label: "Build plans", description: "Design plans inspired by this kind of landscape." },
];

export function resourceHref(type: WorldResourceType, slug: string): string {
  return hrefForType(type as ContentType, slug);
}

export function resourceTitle(type: WorldResourceType, slug: string): string {
  return WORLD_RESOURCE_CATALOG[type][slug] ?? slug.replace(/-/g, " ");
}

export interface ResolvedWorldResource {
  type: WorldResourceType;
  typeLabel: string;
  slug: string;
  title: string;
  href: string;
}

const TYPE_LABELS: Record<WorldResourceType, string> = {
  plant: "Plant",
  terrariumType: "Ecosystem",
  substrate: "Substrate",
  guide: "Guide",
  article: "Article",
  glossaryTerm: "Glossary",
  scape: "Build plan",
};

/** Resolve a region's related links, dropping unknown slugs instead of inventing URLs. */
export function resolveRelatedResources(related: import("@/types/world").WorldRelatedLinks): ResolvedWorldResource[] {
  const resolved: ResolvedWorldResource[] = [];
  for (const group of WORLD_RESOURCE_GROUPS) {
    for (const slug of related[group.key]) {
      if (!WORLD_RESOURCE_CATALOG[group.type][slug]) continue;
      resolved.push({
        type: group.type,
        typeLabel: TYPE_LABELS[group.type],
        slug,
        title: resourceTitle(group.type, slug),
        href: resourceHref(group.type, slug),
      });
    }
  }
  return resolved;
}
