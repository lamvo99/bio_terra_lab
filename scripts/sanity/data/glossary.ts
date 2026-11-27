import type { SeedDocument } from "./helpers";
import { REVIEW_DATE, isoDate, pt, ref, slug } from "./helpers";
import { sourceRefs } from "./sources";
import { tagRefs } from "./taxonomy";

interface TermInput {
  id: string;
  term: string;
  summary: string;
  definition: string[];
  aka?: string[];
  related?: string[];
  guides?: string[];
  sources?: string[];
}

function glossaryTerm(i: TermInput): SeedDocument {
  return {
    _id: `glossary-${i.id}`,
    _type: "glossaryTerm",
    term: i.term,
    slug: slug(i.id),
    summary: i.summary,
    definition: i.definition.map((paragraph) => pt.p(paragraph)),
    alsoKnownAs: i.aka ?? [],
    category: ref("category-ecology-and-science"),
    relatedTerms: (i.related ?? []).map((r) => ref(`glossary-${r}`)),
    relatedGuides: (i.guides ?? []).map((g) => ref(g)),
    editorialConfidence: "well-supported",
    status: "published",
    publishedAt: isoDate(58),
    updatedAt: isoDate(22),
    lastReviewedAt: REVIEW_DATE,
    sources: sourceRefs(...(i.sources ?? ["abg-vivarium"])),
    tags: tagRefs("beginner"),
    seo: { metaDescription: i.summary.slice(0, 180) },
  };
}

export const glossaryTerms: SeedDocument[] = [
  glossaryTerm({
    id: "terrarium",
    term: "Terrarium",
    summary:
      "A transparent container in which plants are grown in a defined, usually enclosed miniature environment.",
    definition: [
      "A terrarium is a planting enclosed in glass or clear plastic, built to hold its own humidity and to display plants as a small landscape rather than a row of pots.",
      "The term covers sealed tropical jars, open desert bowls and everything between. What they share is a container that shapes the climate, so the design of the enclosure matters as much as the plants inside it.",
    ],
    related: ["paludarium", "false-bottom", "substrate"],
    guides: ["guide-build-closed-terrarium", "guide-choose-container"],
  }),
  glossaryTerm({
    id: "paludarium",
    term: "Paludarium",
    summary:
      "A display that combines a land area with standing or flowing water in a single enclosure.",
    definition: [
      "Paludaria combine terrestrial and aquatic zones. The land area may be a planted bank, a vertical wall or a series of emergent rocks, while the water section supports fish, shrimp or simply plants.",
      "The hard part is the boundary: water must move without washing soil into the water column, and the land must stay moist without becoming stagnant.",
    ],
    aka: ["Aqua-terrarium"],
    related: ["terrarium", "substrate", "microclimate"],
    guides: ["guide-paludarium-land-area"],
  }),
  glossaryTerm({
    id: "vivarium",
    term: "Vivarium",
    summary:
      "A broader term for an enclosure built to house living organisms, often used for planted animal habitats.",
    definition: [
      "Vivarium is an umbrella term. It can describe a planted frog tank, a desert reptile enclosure or a display terrarium. In practice, the word usually implies an enclosure designed around the needs of an animal as well as plants.",
      "Because animal welfare adds requirements — drainage, cleaning access, temperature gradients, safe materials — vivarium design is less forgiving than a plant-only display.",
    ],
    related: ["terrarium", "bioactive-enclosure", "microclimate"],
  }),
  glossaryTerm({
    id: "bioactive-enclosure",
    term: "Bioactive enclosure",
    summary:
      "An enclosure where a living cleanup crew and a deep substrate process waste, reducing manual cleaning.",
    definition: [
      "A bioactive setup is designed as a small ecosystem rather than a sterile box. Springtails, isopods and microorganisms break down animal waste and dead plant material, returning nutrients to the substrate.",
      "Bioactive does not mean self-cleaning. The drainage layer must still be monitored, water still needs removing, and the cleanup crew needs food, moisture and a healthy population balance.",
    ],
    aka: ["Bioactive vivarium", "Naturalistic vivarium"],
    related: ["springtail", "isopod", "substrate"],
    guides: ["guide-cleanup-crew"],
  }),
  glossaryTerm({
    id: "false-bottom",
    term: "False bottom",
    summary:
      "A raised floor inside a terrarium that creates a water reservoir below the substrate.",
    definition: [
      "A false bottom is a platform of egg crate, mesh or stacked stones that separates the substrate from the base of the container, leaving a void for excess water.",
      "It protects roots from sitting in water and makes it possible to see how much water the system is holding. Without a way to remove that water, however, the reservoir eventually becomes stagnant.",
    ],
    related: ["drainage-layer", "substrate"],
    guides: ["guide-drainage-layer"],
  }),
  glossaryTerm({
    id: "drainage-layer",
    term: "Drainage layer",
    summary:
      "The coarse layer below the substrate that collects excess water and keeps the root zone aerated.",
    definition: [
      "A drainage layer is usually 2–5 cm of pumice, lava rock or gravel, separated from the soil above by a fine mesh. It gives water somewhere to go and keeps fine particles out of the reservoir.",
      "It is not a substitute for a free-draining mix. If the substrate itself holds too much water, a drainage layer only delays the problem.",
    ],
    related: ["false-bottom", "substrate"],
    guides: ["guide-drainage-layer"],
  }),
  glossaryTerm({
    id: "substrate",
    term: "Substrate",
    summary:
      "The growing medium in a terrarium: the blend of organic and mineral components that supports roots and air.",
    definition: [
      "In a terrarium, substrate is a structural material as much as a growing medium. It has to hold moisture, allow air to reach roots and keep its structure for years.",
      "Recipes are usually described in parts by volume, such as three parts coco coir to two parts bark and two parts pumice. The ratios matter more than the brand.",
    ],
    related: ["drainage-layer", "false-bottom", "hardscape"],
    guides: ["guide-drainage-layer", "guide-build-closed-terrarium"],
  }),
  glossaryTerm({
    id: "hardscape",
    term: "Hardscape",
    summary: "The non-living structural elements of a scape: stone, wood, cork and artificial background material.",
    definition: [
      "Hardscape provides the bones of a design. It creates height, defines planting pockets and gives the eye something to follow before it reaches the plants.",
      "Good hardscape looks like it belongs together: stones of one geological family, wood that reads as part of the same landscape, and no piece that looks placed for convenience.",
    ],
    related: ["substrate", "epiphyte"],
    guides: ["guide-build-closed-terrarium"],
  }),
  glossaryTerm({
    id: "epiphyte",
    term: "Epiphyte",
    summary: "A plant that grows on another surface — usually wood or stone — rather than in soil.",
    definition: [
      "Epiphytes use trees and rocks for support, not for nutrition. Their roots are adapted to absorb moisture from rain, mist and debris rather than from a soil profile.",
      "In a terrarium this means mounting them on cork, wood or stone with a small amount of sphagnum, and keeping the mount humid without burying the rhizome.",
    ],
    related: ["hardscape", "bioactive-enclosure"],
    guides: ["guide-mount-epiphytes"],
  }),
  glossaryTerm({
    id: "photoperiod",
    term: "Photoperiod",
    summary: "The number of hours of light a plant receives each day.",
    definition: [
      "Photoperiod is the duration of illumination in a 24-hour cycle. For most tropical terrarium plants, 8–12 hours is a practical starting point, adjusted to the species and the season.",
      "More hours is not automatically better. Constant light stresses plants and encourages algae, while very short photoperiods produce stretched, pale growth.",
    ],
    related: ["ppfd", "microclimate"],
    guides: ["guide-choose-plants"],
  }),
  glossaryTerm({
    id: "ppfd",
    term: "PPFD",
    summary:
      "Photosynthetic photon flux density: the amount of usable light reaching a surface per second, measured in µmol/m²/s.",
    definition: [
      "PPFD describes light intensity in the wavelengths plants use for photosynthesis. It is measured with a quantum sensor at a specific point, so a single number only describes that point.",
      "Growers often quote PPFD targets, but indoor terrarium guidance rarely has solid species-specific data. Without a meter and a source, treat numbers as rough comparisons rather than prescriptions.",
    ],
    related: ["photoperiod", "microclimate"],
  }),
  glossaryTerm({
    id: "microclimate",
    term: "Microclimate",
    summary: "The local conditions inside a specific enclosure, which can differ sharply from the room around it.",
    definition: [
      "A terrarium creates its own climate: higher humidity, reduced airflow, warmer daytime temperatures and cooler nights. Two containers a metre apart can behave very differently.",
      "This is why generic care advice has limits. The same plant can thrive in one build and rot in another because the microclimate, not the label, determines the outcome.",
    ],
    related: ["photoperiod", "hygrometer"],
  }),
  glossaryTerm({
    id: "hygrometer",
    term: "Hygrometer",
    summary: "An instrument that measures relative humidity in the air.",
    definition: [
      "A hygrometer gives you a number instead of a guess. Small digital units are inexpensive and far more useful than judging condensation by eye.",
      "Place the sensor at plant level, not against the glass. Read it at the same time of day, and remember that a sealed container will peak after watering and fall as plants transpire.",
    ],
    related: ["microclimate", "photoperiod"],
    guides: ["guide-humidity-without-mould"],
  }),
  glossaryTerm({
    id: "springtail",
    term: "Springtail",
    summary: "A tiny hexapod used as a cleanup crew in bioactive terraria and paludaria.",
    definition: [
      "Springtails are small, wingless arthropods that feed on mould, algae and decaying organic matter. In a bioactive enclosure they help keep the substrate surface clean.",
      "They need constant moisture and a food source. A population that crashes usually signals a dry substrate or a system with too little organic material.",
    ],
    related: ["isopod", "bioactive-enclosure"],
    guides: ["guide-cleanup-crew"],
  }),
  glossaryTerm({
    id: "isopod",
    term: "Isopod",
    summary: "A crustacean used as a larger cleanup crew member in bioactive enclosures.",
    definition: [
      "Isopods are terrestrial crustaceans, often sold as woodlice or pill bugs. Different species have different humidity and ventilation requirements, so identification matters.",
      "They process leaf litter and larger waste, complementing springtails. Some species can damage soft plant tissue if their population is too large or their food supply runs out.",
    ],
    related: ["springtail", "bioactive-enclosure"],
    guides: ["guide-cleanup-crew"],
  }),
];
