import type { WorldBiomeId, WorldRegion } from "@/types/world";

export const WORLD_GUIDE_UPDATED = "2026-12-30";

export interface BiomeFaq {
  question: string;
  answer: string;
}

export interface BiomeSeo {
  slug: string;
  metaTitle: string;
  metaDescription: string;
  /** Search-facing H1 that contains the primary keyword naturally. */
  h1: string;
  /** Primary phrase people would search for, e.g. "tropical rainforest terrarium". */
  primaryKeyword: string;
  keywords: string[];
  /** Unique landing-page introduction; detailed steps are shared with the region field guides. */
  intro: string;
  howToName: string;
  faqs: BiomeFaq[];
  updatedAt: string;
  /** Region whose full field guide holds the complete step-by-step build. */
  recommendedRegionSlug: string;
}

export const WORLD_TERRARIUM_GUIDES_PATH = "/world/terrarium-guides";

export function biomeGuidePath(biome: WorldBiomeId | string): string {
  return `${WORLD_TERRARIUM_GUIDES_PATH}/${biome}`;
}

export function isWorldBiomeId(value: string): value is WorldBiomeId {
  return Object.prototype.hasOwnProperty.call(BIOME_SEO, value);
}

export function getBiomeSeo(value: string): BiomeSeo | undefined {
  return isWorldBiomeId(value) ? BIOME_SEO[value] : undefined;
}

/**
 * Search landing metadata for the biome terrarium guides at
 * /world/terrarium-guides/[biome]. Each phrase maps to a real, distinct page
 * with a biome blueprint, region build links and existing plant records.
 * Titles are kept short enough that the site's "| BioTerraLab" suffix fits
 * inside a typical search-result snippet.
 */
export const BIOME_SEO: Record<WorldBiomeId, BiomeSeo> = {
  "tropical-rainforest": {
    slug: "tropical-rainforest",
    metaTitle: "Tropical Rainforest Terrarium: How to Build",
    metaDescription:
      "Build a tropical rainforest terrarium: container, substrate, light, humidity, watering, ferns and epiphytes. Includes real rainforest ecology and sourcing.",
    h1: "How to build a tropical rainforest terrarium",
    primaryKeyword: "tropical rainforest terrarium",
    keywords: [
      "tropical rainforest terrarium",
      "rainforest terrarium",
      "closed tropical terrarium",
      "tropical terrarium plants",
      "bioactive rainforest terrarium",
      "Amazon rainforest terrarium",
    ],
    intro:
      "A tropical rainforest terrarium is a closed, humid planting that echoes the layered structure of equatorial forest: ferns and epiphytes above, shade-tolerant groundcover below, and a warm, wet atmosphere. This guide turns that ecosystem into a practical build you can maintain indoors.",
    howToName: "How to build a tropical rainforest terrarium",
    faqs: [
      {
        question: "What container is best for a tropical rainforest terrarium?",
        answer:
          "A clear glass terrarium with a lid and an opening wide enough for your hand works best. Choose a tall or wide vessel so ferns and mounted epiphytes have room without touching the glass, and leave an air gap above the planting.",
      },
      {
        question: "Which plants are best for a tropical rainforest terrarium?",
        answer:
          "Start with shade-tolerant ferns such as Boston fern and bird's nest fern, mount staghorn fern on cork or wood, and use compact peperomia for groundcover. Choose nursery-propagated plants with similar humidity and light needs.",
      },
      {
        question: "How often should I water a closed rainforest terrarium?",
        answer:
          "Water lightly and then watch the glass for several days. A rainforest terrarium should need only occasional misting and small top-ups once it is established; if water pools at the bottom or condensation never clears, stop watering and vent the lid.",
      },
      {
        question: "Do rainforest terrariums need springtails?",
        answer:
          "Springtails help in a bioactive build by eating mould, fungal growth and decaying plant matter. They are optional, but if you add them, keep the system humid and never release them outdoors.",
      },
    ],
    updatedAt: WORLD_GUIDE_UPDATED,
    recommendedRegionSlug: "amazon-rainforest",
  },
  "temperate-forest": {
    slug: "temperate-forest",
    metaTitle: "Temperate Forest Terrarium: Woodland Build",
    metaDescription:
      "Build a temperate forest terrarium with moss, ferns, ivy and leaf litter: container, ventilation, light, watering, woodland plants and ecology.",
    h1: "How to build a temperate forest terrarium",
    primaryKeyword: "temperate forest terrarium",
    keywords: [
      "temperate forest terrarium",
      "woodland terrarium",
      "temperate terrarium",
      "moss terrarium",
      "fern terrarium",
      "miniature forest terrarium",
    ],
    intro:
      "A temperate forest terrarium is cooler and more open than a tropical jar: moss cushions, ferns, ivy and leaf litter in a ventilated container. It suits anyone who wants a woodland floor that changes slowly with the seasons.",
    howToName: "How to build a temperate forest terrarium",
    faqs: [
      {
        question: "Does a temperate forest terrarium need a lid?",
        answer:
          "A loose-fitting lid or vented cover is better than a sealed one. Temperate mosses and ferns enjoy humidity, but still air and trapped heat encourage mould and yellowing; a semi-open container gives the balance.",
      },
      {
        question: "Which plants suit a temperate woodland terrarium?",
        answer:
          "Sheet moss, mood moss, pincushion moss, English ivy and small ferns match the woodland floor. Keep ivy trimmed and choose cultivated plants rather than digging them from a forest.",
      },
      {
        question: "Why does my woodland terrarium grow mould?",
        answer:
          "Too much water, rich soil, buried leaf litter and poor airflow are the usual causes. Remove affected material, leave the lid open, reduce watering and keep the build cooler and brighter.",
      },
      {
        question: "Can I use moss from my garden?",
        answer:
          "Only if you know it is cultivated and pesticide-free, and never from protected woodland. Garden moss may bring pests, algae and weed seeds; buy clean cultivated moss or take cuttings from your own clean stock.",
      },
    ],
    updatedAt: WORLD_GUIDE_UPDATED,
    recommendedRegionSlug: "olympic-national-park",
  },
  desert: {
    slug: "desert",
    metaTitle: "Desert Terrarium Guide: How to Build One",
    metaDescription:
      "Build a desert terrarium with gritty substrate, bright light, sparse watering and arid plants, inspired by Sahara, Namib and Mojave ecology and mistakes.",
    h1: "How to build a desert terrarium",
    primaryKeyword: "desert terrarium",
    keywords: [
      "desert terrarium",
      "arid terrarium",
      "succulent terrarium",
      "open desert terrarium",
      "Sahara desert terrarium",
      "cactus terrarium alternative",
    ],
    intro:
      "A desert terrarium is an open, bright, free-draining planting built around mineral substrate, succulents and long dry intervals. Done properly it is closer to a small arid rock garden than to a humid glass jar.",
    howToName: "How to build a desert terrarium",
    faqs: [
      {
        question: "Do desert terrariums need a drainage layer?",
        answer:
          "Yes. A coarse base of pumice or lava rock under a gritty, low-organic mix gives excess water somewhere to go. In an open container with no drainage hole, this layer and careful watering are your protection against root rot.",
      },
      {
        question: "How often should I water a desert terrarium?",
        answer:
          "Water sparingly at the edge of the substrate, then let the mix dry almost completely. A small open desert build may need water only every few weeks, and much less in cool weather; never follow a fixed weekly schedule.",
      },
      {
        question: "Can I keep cacti in a desert terrarium?",
        answer:
          "Some small desert cacti can work in a large, bright open container, but they need more light and space than a typical glass bowl. If you go beyond the catalogue's window haworthia, verify that the species is genuinely desert-adapted and nursery-propagated.",
      },
      {
        question: "Why is my desert terrarium rotting?",
        answer:
          "The usual causes are a sealed or deep container, peat-rich compost, misting and watering before the mix dries. Move it to an open, airy, bright spot, remove damaged tissue, repot in gritty mix and let it dry.",
      },
    ],
    updatedAt: WORLD_GUIDE_UPDATED,
    recommendedRegionSlug: "sahara-desert",
  },
  "arctic-polar": {
    slug: "arctic-polar",
    metaTitle: "Arctic Terrarium Ideas: Cool Mossarium Guide",
    metaDescription:
      "Create a cool Arctic-inspired mossarium with moss cushions, stone and gentle light, and learn why polar plants and wildlife do not belong in a warm terrarium.",
    h1: "How to build a cool Arctic-inspired terrarium",
    primaryKeyword: "arctic terrarium",
    keywords: [
      "arctic terrarium",
      "polar terrarium",
      "tundra terrarium",
      "mossarium",
      "cool terrarium",
      "Arctic tundra terrarium",
    ],
    intro:
      "An Arctic or polar terrarium is best understood as a cool moss-and-stone study rather than a warm sealed jar. This guide explains how to borrow the colours and slow growth of tundra vegetation without pretending to keep polar wildlife or rare Arctic plants indoors.",
    howToName: "How to build a cool Arctic-inspired mossarium",
    faqs: [
      {
        question: "Can you make a real Arctic terrarium?",
        answer:
          "Not as a warm sealed glass box. Arctic plants are adapted to cold, short seasons and low nutrients, and many are protected. A cool, open moss-and-stone study using temperate mosses is the honest indoor alternative.",
      },
      {
        question: "Which mosses work in a cool polar-inspired build?",
        answer:
          "Bog sphagnum, mood moss, sheet moss and pincushion moss can form cushion-like mounds between stones. Keep them cool, bright and ventilated, and never collect Arctic or Antarctic material.",
      },
      {
        question: "Do polar-inspired terrariums need a grow light?",
        answer:
          "A dimmable grow light placed well above a small open container helps in low winter light. Keep brightness modest and monitor temperature, because a strong lamp over a shallow glass bowl can overheat it quickly.",
      },
      {
        question: "Why can't I collect Arctic plants or lichen?",
        answer:
          "Polar ecosystems recover very slowly, and collecting from them is prohibited in many protected areas. Buy cultivated mosses and learn about polar flora through field guides and conservation organisations instead.",
      },
    ],
    updatedAt: WORLD_GUIDE_UPDATED,
    recommendedRegionSlug: "svalbard",
  },
  "cloud-forest": {
    slug: "cloud-forest",
    metaTitle: "Cloud Forest Terrarium: Build & Plant Guide",
    metaDescription:
      "Build a cloud forest terrarium with mounted ferns, epiphytes, cork bark and moss. Balance humidity with airflow and learn Monteverde cloud forest ecology.",
    h1: "How to build a cloud forest terrarium",
    primaryKeyword: "cloud forest terrarium",
    keywords: [
      "cloud forest terrarium",
      "epiphyte terrarium",
      "mounted fern terrarium",
      "moss terrarium",
      "Monteverde terrarium",
      "high humidity terrarium",
    ],
    intro:
      "A cloud forest terrarium recreates the cool, misty, epiphyte-rich world of tropical mountain forests. Mounted ferns, cork bark, moss and careful airflow matter more than a decorative jar.",
    howToName: "How to build a cloud forest terrarium",
    faqs: [
      {
        question: "How do I keep humidity high without mould?",
        answer:
          "Mist in the morning, leave a vent partly open and keep air moving. Constant heavy condensation and water running down the glass mean the build is too wet or too still, not that it needs more mist.",
      },
      {
        question: "Which plants suit a cloud forest terrarium?",
        answer:
          "Mounted ferns such as bird's nest fern and staghorn fern, arching Boston fern, peperomia and mosses. The catalogue lacks most true cloud-forest orchids and bromeliads, so use these analogues rather than claiming a full replica.",
      },
      {
        question: "Why do mounted epiphytes rot?",
        answer:
          "They usually stay wet because the mount is wrapped too tightly, the room is too warm, or the root ball sits against saturated substrate. Mount them above the base with an airy mix and let them drain between mistings.",
      },
      {
        question: "Do cloud forest terrariums need a fan?",
        answer:
          "A fan is not usually necessary in a vented container, but gentle air exchange is essential. If the room is closed and condensation never clears, a small low-speed fan or brief daily venting helps more than extra mist.",
      },
    ],
    updatedAt: WORLD_GUIDE_UPDATED,
    recommendedRegionSlug: "monteverde-cloud-forest",
  },
  wetland: {
    slug: "wetland",
    metaTitle: "Wetland Terrarium: Paludarium Build Guide",
    metaDescription:
      "Build a wetland terrarium as a shallow freshwater paludarium: land bank, waterline plants, substrate barrier, lighting, maintenance and Pantanal ecology.",
    h1: "How to build a wetland terrarium paludarium",
    primaryKeyword: "wetland terrarium",
    keywords: [
      "wetland terrarium",
      "paludarium",
      "tropical wetland terrarium",
      "planted paludarium",
      "swamp terrarium",
      "Pantanal terrarium",
    ],
    intro:
      "A wetland terrarium is usually built as a paludarium: a shallow water zone beside a planted land bank, with moisture-loving plants at the waterline. It is a water-care project as much as a planting project.",
    howToName: "How to build a wetland paludarium",
    faqs: [
      {
        question: "Can a wetland terrarium hold water?",
        answer:
          "Yes, but only in a watertight aquarium or specialist paludarium. Standard terrarium glass, seams and decorative bowls may leak, and a true wetland build needs separate land and water zones.",
      },
      {
        question: "How do I stop soil from muddying the water?",
        answer:
          "Build the planted bank behind a watertight barrier, such as a hidden divider or stacked rock wall with filter mesh, and keep soil below the waterline. Leave space to reach the water for maintenance.",
      },
      {
        question: "Which plants can sit at the waterline?",
        answer:
          "Java moss and Anubias nana can be tied to rock or wood at and below the surface, while Boston fern can sit on the damp land bank with its roots out of standing water. Keep rhizomes above mud or substrate.",
      },
      {
        question: "Do I need a filter and fish?",
        answer:
          "A filter helps in larger water volumes, but fish are optional and need a cycled tank with appropriate space. This guide treats the wetland as a planted paludarium first; add animals only after researching their individual needs.",
      },
    ],
    updatedAt: WORLD_GUIDE_UPDATED,
    recommendedRegionSlug: "pantanal",
  },
  mangrove: {
    slug: "mangrove",
    metaTitle: "Mangrove Terrarium: Tidal Paludarium Guide",
    metaDescription:
      "Can you keep a mangrove in a terrarium? Learn why true mangroves need specialist tidal care and how to build a freshwater paludarium inspired by their roots.",
    h1: "Can you keep a mangrove in a terrarium?",
    primaryKeyword: "mangrove terrarium",
    keywords: [
      "mangrove terrarium",
      "mangrove paludarium",
      "tidal paludarium",
      "brackish terrarium",
      "Sundarbans terrarium",
      "mangrove root aquarium",
    ],
    intro:
      "A mangrove terrarium is a specialist idea: true mangroves are trees that need space, brackish water and tidal conditions. Most home builds are better as a freshwater paludarium that studies the root-and-water structure without pretending to be a mangrove.",
    howToName: "How to build a mangrove-inspired paludarium",
    faqs: [
      {
        question: "Can mangroves grow in a closed terrarium?",
        answer:
          "No. True mangroves are trees that need space, tidal or brackish water, specialist substrate and long-term care; a sealed terrarium provides the wrong conditions. Some species are grown in large open paludaria or aquaria by experienced keepers.",
      },
      {
        question: "What is a mangrove paludarium?",
        answer:
          "A land-and-water tank that mimics the root zone of a mangrove forest. Most home versions are freshwater, using wood, Java moss and Anubias at the waterline rather than true mangroves, saltwater or tide cycles.",
      },
      {
        question: "Do I need saltwater for a mangrove tank?",
        answer:
          "True mangrove species require brackish or saline water at species-specific strengths, which is a separate specialist discipline. Never add marine salt to an ordinary planted terrarium or guess at salinity.",
      },
      {
        question: "What plants mimic mangrove roots safely?",
        answer:
          "Attach Java moss and Anubias nana to vertical wood or rock at the waterline, and leave exposed roots and open water visible. Buy nursery-propagated plants and never collect seedlings from a mangrove forest.",
      },
    ],
    updatedAt: WORLD_GUIDE_UPDATED,
    recommendedRegionSlug: "sundarbans",
  },
  "coral-reef": {
    slug: "coral-reef",
    metaTitle: "Coral Reef Terrarium: Why Reefs Don't Belong",
    metaDescription:
      "Searching for a coral reef terrarium? Learn why corals and marine fish cannot live in a terrarium, what to do instead, and how to protect real coral reefs.",
    h1: "Can you keep a coral reef in a terrarium?",
    primaryKeyword: "coral reef terrarium",
    keywords: [
      "coral reef terrarium",
      "coral terrarium",
      "reef terrarium",
      "Great Barrier Reef terrarium",
      "saltwater terrarium",
      "paludarium alternative",
    ],
    intro:
      "Searching for a coral reef terrarium? Coral reefs are marine ecosystems and cannot live in a sealed terrarium. This guide explains why, what to do instead, and how to learn reef ecology without removing anything from the ocean.",
    howToName: "How to learn from coral reefs and choose a terrarium alternative",
    faqs: [
      {
        question: "Can you put coral in a terrarium?",
        answer:
          "No. Reef-building corals are marine animals that need stable saltwater, temperature, light and water flow. In a terrestrial terrarium they die, and collecting wild coral is illegal or restricted in many places.",
      },
      {
        question: "What is a good alternative to a coral reef terrarium?",
        answer:
          "A freshwater planted paludarium gives you a waterline to care for without pretending to be a reef. Learn reef ecology from the World field guide, videos and snorkelling or aquarium visits instead.",
      },
      {
        question: "Can I use dead coral, reef sand or shells as decor?",
        answer:
          "Avoid them. Coral skeletons, live rock, reef sand and shells are habitat, and removing them damages reefs. Choose inert aquarium wood and rock with documented provenance instead.",
      },
      {
        question: "Why are coral reefs so sensitive?",
        answer:
          "Corals live in a narrow temperature range and depend on symbiotic algae. Marine heatwaves cause bleaching, while pollution, overfishing and destructive collecting weaken reef ecosystems further.",
      },
    ],
    updatedAt: WORLD_GUIDE_UPDATED,
    recommendedRegionSlug: "great-barrier-reef",
  },
  alpine: {
    slug: "alpine",
    metaTitle: "Alpine Terrarium Guide: Rock Garden Build",
    metaDescription:
      "Build an alpine terrarium as a bright, open rock garden with gritty substrate, moss cushions, drainage and cool nights, inspired by Swiss Alps ecology.",
    h1: "How to build an alpine rock-garden terrarium",
    primaryKeyword: "alpine terrarium",
    keywords: [
      "alpine terrarium",
      "rock garden terrarium",
      "mountain terrarium",
      "moss rock terrarium",
      "Swiss Alps terrarium",
      "open terrarium",
    ],
    intro:
      "An alpine terrarium is an open, bright, gritty rock-garden build with moss cushions, excellent drainage and cool nights. It captures the structure of mountain slopes without collecting protected wildflowers.",
    howToName: "How to build an alpine rock-garden terrarium",
    faqs: [
      {
        question: "How is an alpine terrarium different from a desert terrarium?",
        answer:
          "Both are open and gritty, but an alpine build aims for cool air, bright light and moss cushions between rocks. It needs more moisture around the moss than a desert planting, yet must drain freely and never bake.",
      },
      {
        question: "Which plants can I use in an alpine rock-garden terrarium?",
        answer:
          "Cultivated mosses such as mood moss, sheet moss and pincushion moss are the safest choice. True alpine wildflowers need specialist conditions and must never be dug from mountain habitats.",
      },
      {
        question: "Why does my alpine terrarium overheat?",
        answer:
          "Small glass volumes heat fast in direct sun, especially behind a window. Move it to filtered light or a cooler spot, increase ventilation and avoid dark stones that absorb extra heat.",
      },
      {
        question: "Can I collect moss, edelweiss or alpine rocks?",
        answer:
          "No. Alpine plants are slow-growing and often protected, and removing stones disturbs fragile habitats. Use nursery-propagated mosses and locally sourced inert rock.",
      },
    ],
    updatedAt: WORLD_GUIDE_UPDATED,
    recommendedRegionSlug: "swiss-alps",
  },
};

export interface RegionSeo {
  title: string;
  description: string;
  keywords: string[];
}

export function buildRegionSeo(region: WorldRegion): RegionSeo {
  const seo = BIOME_SEO[region.biome];
  if (region.biome === "coral-reef") {
    return {
      title: `${region.name} Guide & Terrarium Facts`,
      description: `Explore ${region.name}: climate, coral reefs, wildlife and conservation, and why coral reefs cannot live in a terrarium.`,
      keywords: [seo.primaryKeyword, `${region.name.toLowerCase()} guide`, ...seo.keywords.slice(0, 4)],
    };
  }
  return {
    title: region.name.length >= 23 ? `${region.name} Terrarium Guide` : `${region.name} Terrarium & Biome Guide`,
    description: `Terrarium guide for ${region.name}: substrate, light, watering, plants and build steps for ${seo.primaryKeyword}, plus ecology & conservation.`,
    keywords: [seo.primaryKeyword, `${region.name.toLowerCase()} terrarium`, ...seo.keywords.slice(0, 4)],
  };
}
