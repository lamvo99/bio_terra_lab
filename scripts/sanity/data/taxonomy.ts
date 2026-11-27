import type { SeedDocument } from "./helpers";
import { isoDate, slug } from "./helpers";

export const authors: SeedDocument[] = [
  {
    _id: "author-editorial-team",
    _type: "author",
    name: "BioTerraLab Editorial Team",
    slug: slug("bioterralab-editorial-team"),
    role: "Editorial and horticulture desk",
    bio: "The BioTerraLab editorial team writes and reviews practical growing guides, species profiles and tool explanations. Records are checked against botanical institutions, university extension publications and specialist growers, and each entry states how well supported it is. Where evidence is thin, we say so rather than filling the gap with confident-sounding advice.",
  },
  {
    _id: "author-grower-network",
    _type: "author",
    name: "BioTerraLab Grower Network",
    slug: slug("bioterralab-grower-network"),
    role: "Long-term cultivation observations",
    bio: "Notes contributed by experienced indoor growers who keep closed terraria, paludaria and bioactive enclosures for years rather than weeks. These observations are labelled as community experience, not as scientific verification.",
  },
];

interface CategoryInput {
  id: string;
  title: string;
  description: string;
  appliesTo: string[];
}

const categoryInputs: CategoryInput[] = [
  {
    id: "build-and-setup",
    title: "Build & setup",
    description:
      "Containers, drainage, substrate layers, planting order and the practical sequence of building a miniature ecosystem.",
    appliesTo: ["guide", "article", "scape"],
  },
  {
    id: "plant-care",
    title: "Plant care",
    description:
      "Light, moisture, airflow and nutrition guidance for plants grown in enclosed or semi-enclosed environments.",
    appliesTo: ["guide", "article", "plant"],
  },
  {
    id: "ecology-and-science",
    title: "Ecology & science",
    description:
      "How miniature ecosystems actually work: humidity, gas exchange, decomposition, microfauna and nutrient cycling.",
    appliesTo: ["guide", "article"],
  },
  {
    id: "design-and-inspiration",
    title: "Design & inspiration",
    description:
      "Composition, scale, hardscape and planting choices that make a scape feel like a real place.",
    appliesTo: ["guide", "article", "scape"],
  },
  {
    id: "troubleshooting",
    title: "Troubleshooting",
    description: "Diagnosing mould, algae, pests, root problems and decline before they spread.",
    appliesTo: ["article", "problem", "guide"],
  },
  {
    id: "materials-and-substrates",
    title: "Materials & substrates",
    description:
      "What each material does, what it does not do, and how to combine components into a workable mix.",
    appliesTo: ["material", "guide", "article"],
  },
  {
    id: "moss-and-ferns",
    title: "Moss & ferns",
    description: "Species notes and cultivation guidance for the plants that define humid miniature landscapes.",
    appliesTo: ["plant", "guide", "article"],
  },
  {
    id: "indoor-greenery",
    title: "Indoor greenery",
    description: "Placing living miniature landscapes in real rooms: light, surfaces, humidity and maintenance.",
    appliesTo: ["indoorGreenSpace", "article", "guide"],
  },
];

export const categories: SeedDocument[] = categoryInputs.map((category) => ({
  _id: `category-${category.id}`,
  _type: "category",
  title: category.title,
  slug: slug(category.id),
  description: category.description,
  appliesTo: category.appliesTo,
}));

interface TagInput {
  id: string;
  title: string;
  description: string;
}

const tagRows: [string, string, string][] = [
  ["beginner", "Beginner", "Suitable for a first build, with forgiving plants and simple equipment."],
  ["closed-terrarium", "Closed terrarium", "Sealed or near-sealed systems that recycle moisture."],
  ["open-terrarium", "Open terrarium", "Uncovered or widely vented displays with lower humidity."],
  ["paludarium", "Paludarium", "Land and water combined in one enclosure."],
  ["bioactive", "Bioactive", "Systems with a living cleanup crew and a complete substrate food web."],
  ["moss", "Moss", "Bryophytes and moss-like groundcovers used as carpet or accent."],
  ["ferns", "Ferns", "Frond-forming plants for humid, shaded environments."],
  ["aroids", "Aroids", "Araceae family foliage such as Philodendron and Syngonium."],
  ["low-light", "Low light", "Tolerates or prefers modest light levels."],
  ["high-humidity", "High humidity", "Needs consistently moist air to grow well."],
  ["drainage", "Drainage", "Layers and materials that keep the root zone from staying waterlogged."],
  ["substrate", "Substrate", "Growing media structure, aeration and moisture behaviour."],
  ["hardscape", "Hardscape", "Wood, stone and structural elements in a scape."],
  ["mould", "Mould", "Fungal growth on substrate, wood or decaying plant tissue."],
  ["pests", "Pests", "Fungus gnats, mites and other indoor invaders."],
  ["lighting", "Lighting", "Photoperiod, distance and spectrum decisions."],
  ["humidity", "Humidity", "Moisture in the air and how enclosures hold it."],
  ["epiphytes", "Epiphytes", "Plants that grow on surfaces rather than in soil."],
  ["carnivorous", "Carnivorous plants", "Plants that capture and digest small prey."],
  ["propagation", "Propagation", "Turning one plant into more without buying replacements."],
  ["groundcover", "Groundcover", "Low, spreading plants used to knit a scape together."],
  ["bromeliads", "Bromeliads", "Rosette-forming plants from the Bromeliaceae family."],
  ["houseplants", "Houseplants", "Larger or brighter species that suit open displays and rooms."],
  ["indoor-greenery", "Indoor greenery", "Placing living landscapes in real interiors."],
];

const tagInputs: TagInput[] = tagRows.map(([id, title, description]) => ({ id, title, description }));

export const tags: SeedDocument[] = tagInputs.map((tag) => ({
  _id: `tag-${tag.id}`,
  _type: "tag",
  title: tag.title,
  slug: slug(tag.id),
  description: tag.description,
}));

export const tagRefs = (...ids: string[]) => ids.map((id) => ({ _type: "reference" as const, _ref: `tag-${id}` }));
export const authorRef = (id: string) => ({ _type: "reference" as const, _ref: `author-${id}` });
export const categoryRef = (id: string) => ({ _type: "reference" as const, _ref: `category-${id}` });

export const publishedAt = isoDate(96);
export const updatedAt = isoDate(21);
