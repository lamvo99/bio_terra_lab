import type { Level, PlantGroup } from "../../../src/types/content";
import type { SeedDocument } from "./helpers";
import { REVIEW_DATE, isoDate, ref, slug } from "./helpers";
import { sourceRefs } from "./sources";
import { tagRefs } from "./taxonomy";

interface SubstrateInput {
  id: string;
  title: string;
  summary: string;
  ecosystem: string;
  components: [string, number, string?][];
  drainageLayer: string;
  moistureRetention: Level;
  aeration: Level;
  ph?: { min: number; max: number; note?: string };
  groups: PlantGroup[];
  useCases: string[];
  steps: string[];
  troubleshooting: string;
  tags?: string[];
  sources?: string[];
}

function substrate(i: SubstrateInput): SeedDocument {
  return {
    _id: i.id,
    _type: "substrate",
    title: i.title,
    slug: slug(i.id.replace(/^substrate-/, "")),
    summary: i.summary,
    ecosystem: ref(i.ecosystem),
    components: i.components.map(([materialId, parts, notes]) => ({
      _type: "ratioItem",
      _key: `${i.id}-${materialId}`,
      material: ref(materialId),
      parts,
      notes,
    })),
    drainageLayer: i.drainageLayer,
    moistureRetention: i.moistureRetention,
    aeration: i.aeration,
    phRange: i.ph,
    suitablePlantGroups: i.groups,
    useCases: i.useCases,
    preparationSteps: i.steps,
    troubleshooting: i.troubleshooting,
    editorialConfidence: "well-supported",
    status: "published",
    publishedAt: isoDate(70),
    updatedAt: isoDate(15),
    lastReviewedAt: REVIEW_DATE,
    sources: sourceRefs(...(i.sources ?? ["abg-vivarium"])),
    category: ref("category-materials-and-substrates"),
    tags: tagRefs(...(i.tags ?? ["substrate", "beginner"])),
    seo: { metaDescription: i.summary.slice(0, 180) },
  };
}

export const substrates: SeedDocument[] = [
  substrate({
    id: "substrate-closed-tropical-mix",
    title: "Closed tropical terrarium mix",
    summary:
      "A balanced, airy mix for sealed tropical containers. It holds moisture without turning into a wet block, which is the main failure mode of jar substrates.",
    ecosystem: "terrarium-closed-tropical",
    components: [
      ["material-coco-coir", 3, "Base moisture retention"],
      ["material-orchiata-bark", 2, "Structure and air spaces"],
      ["material-pumice", 2, "Permanent drainage"],
      ["material-activated-charcoal", 1, "Thin layer above drainage, not mixed through"],
    ],
    drainageLayer:
      "Use 2–4 cm of coarse pumice or lava rock, separated from the mix with fibreglass mesh. Charcoal sits as a thin layer above the stone, not as a substitute for it.",
    moistureRetention: "high",
    aeration: "medium-high",
    ph: { min: 5.8, max: 6.8, note: "Approximate range for the mixed components; measure if you keep pH-sensitive species." },
    groups: ["tropical", "aroid", "groundcover", "fern", "moss"],
    useCases: ["Sealed jars and bottles", "Small tropical terraria", "Beginner builds"],
    steps: [
      "Rinse the pumice until the runoff is clear and place a 2–4 cm drainage layer.",
      "Cover the drainage with fibreglass mesh, then add a thin band of charcoal.",
      "Soak the coco coir, squeeze it out, and break up any lumps.",
      "Mix coco coir, bark and pumice in a 3:2:2 ratio by volume.",
      "Add the mix in 2 cm layers and firm only enough to remove large air pockets.",
    ],
    troubleshooting:
      "If the mix stays wet for more than a week, add more pumice and reduce the drainage-layer depth only if the container has no water reservoir. Never seal a mix that smells sour.",
    sources: ["abg-vivarium", "wsu-houseplants"],
  }),
  substrate({
    id: "substrate-abg-tropical-mix",
    title: "ABG-style tropical mix",
    summary:
      "A chunky, fast-draining mix modelled on the substrate used in botanical garden vivaria. Good for larger tropical displays and planted backgrounds.",
    ecosystem: "terrarium-bioactive-vivarium",
    components: [
      ["material-orchiata-bark", 2, "Main structural component"],
      ["material-coco-coir", 1, "Moisture retention"],
      ["material-pumice", 1, "Drainage and weight"],
      ["material-leaf-litter", 1, "Food web and surface texture"],
    ],
    drainageLayer:
      "2–5 cm of lava rock or pumice, covered with mesh. In a bioactive tank, leave a small access point for siphoning excess water.",
    moistureRetention: "medium-high",
    aeration: "high",
    ph: { min: 5.5, max: 6.5 },
    groups: ["tropical", "aroid", "groundcover", "fern", "bromeliad"],
    useCases: ["Bioactive vivaria", "Large display terraria", "Planted backgrounds"],
    steps: [
      "Grade out dust and fine particles from the bark and pumice.",
      "Rinse all mineral components and soak the bark for a few hours.",
      "Combine bark, coco coir, pumice and leaf litter by volume in a 2:1:1:1 ratio.",
      "Add a 5–8 cm layer, sloping it toward the front glass so the depth is visible.",
      "Top with a thin leaf-litter layer and let the system settle for a week before adding animals.",
    ],
    troubleshooting:
      "If the mix dries too quickly in a vented tank, increase the coco proportion slightly. If it stays wet, increase bark and pumice rather than adding more charcoal.",
    sources: ["abg-vivarium"],
  }),
  substrate({
    id: "substrate-moss-mix",
    title: "Moss carpet mix",
    summary:
      "A shallow, acidic mix for moss-dominated displays. The goal is a damp, stable surface rather than a deep root zone.",
    ecosystem: "terrarium-mossarium",
    components: [
      ["material-sphagnum-moss", 2, "Water reservoir and acidic surface"],
      ["material-coco-coir", 1, "Fine moisture retention"],
      ["material-horticultural-sand", 1, "Weight and drainage"],
    ],
    drainageLayer: "1–2 cm of coarse sand or pumice. Moss displays are shallow, so a deep false bottom is unnecessary unless water collects.",
    moistureRetention: "very-high",
    aeration: "medium",
    ph: { min: 4.5, max: 6, note: "Mosses vary; this range suits many temperate species but not all." },
    groups: ["moss", "fern", "groundcover"],
    useCases: ["Mossariums", "Moss carpets", "Propagation surfaces"],
    steps: [
      "Mix chopped sphagnum, coco coir and coarse sand in a 2:1:1 ratio.",
      "Press the mix into a shallow, level layer 2–3 cm deep.",
      "Mist until damp but not dripping.",
      "Firm moss fragments onto the surface and keep the lid on for two weeks.",
      "Vent briefly every few days to prevent stagnant mould.",
    ],
    troubleshooting:
      "Brown moss usually means the surface dried out or the light is too strong. Sour-smelling mix means waterlogging: reduce misting and increase venting.",
    tags: ["substrate", "moss", "drainage"],
    sources: ["grower-observation"],
  }),
  substrate({
    id: "substrate-fern-mix",
    title: "Fern and understory mix",
    summary:
      "A fine but open mix for ferns and shade-loving understory plants. It holds steady moisture while leaving room for delicate roots.",
    ecosystem: "terrarium-miniature-forest",
    components: [
      ["material-coco-coir", 3, "Moisture retention"],
      ["material-orchiata-bark", 2, "Structure"],
      ["material-pumice", 1, "Drainage"],
      ["material-leaf-litter", 1, "Slow-release organic matter"],
    ],
    drainageLayer: "2–4 cm of pumice or lava rock with mesh. Ferns resent a permanently saturated base.",
    moistureRetention: "high",
    aeration: "medium",
    ph: { min: 5.5, max: 6.5 },
    groups: ["fern", "groundcover", "moss", "tropical"],
    useCases: ["Miniature forests", "Fern-focused terraria", "Shaded understory planting"],
    steps: [
      "Sieve the coco coir to remove long fibres that can mat around fine roots.",
      "Mix coco, bark, pumice and leaf litter in a 3:2:1:1 ratio.",
      "Place a 4–6 cm layer, higher at the back to create a slope.",
      "Water lightly before planting so the mix settles without compacting.",
      "Plant ferns high, keeping crowns above the substrate line.",
    ],
    troubleshooting:
      "Frond tips browning while the mix is wet points to dry air or hard water. Yellowing older fronds can be normal senescence; yellowing new growth is not.",
    tags: ["substrate", "ferns", "drainage"],
  }),
  substrate({
    id: "substrate-paludarium-bank-mix",
    title: "Paludarium bank mix",
    summary:
      "A heavier mix for the land area of a paludarium, where capillary action keeps the bank moist without collapsing into the water.",
    ecosystem: "terrarium-paludarium",
    components: [
      ["material-horticultural-sand", 2, "Weight and stability"],
      ["material-coco-coir", 2, "Capillary moisture"],
      ["material-akadama", 1, "Structure and moisture holding"],
      ["material-leaf-litter", 1, "Surface food web"],
    ],
    drainageLayer:
      "The bank itself is the drainage structure. Build it from lava rock or pumice in a mesh bag, then cap with the mix so water can move without washing soil into the water column.",
    moistureRetention: "high",
    aeration: "medium",
    ph: { min: 5.5, max: 7 },
    groups: ["tropical", "fern", "moss", "aquatic-marginal", "groundcover"],
    useCases: ["Paludarium land areas", "Stream banks", "Emergent planting zones"],
    steps: [
      "Build the bank shape with lava rock in mesh bags before adding any soil.",
      "Mix sand, coco coir, akadama and leaf litter in a 2:2:1:1 ratio.",
      "Apply the mix in a 3–5 cm cap over the rock, pressing it into place.",
      "Plant immediately and mist until the cap is fully wet.",
      "Check that no soil is entering the water during the first week.",
    ],
    troubleshooting:
      "If the bank slumps, the mix is too wet or too deep. Rebuild with more rock structure and a thinner cap. If water clouds, add filter floss until it clears.",
    tags: ["substrate", "paludarium", "drainage"],
    sources: ["abg-vivarium"],
  }),
  substrate({
    id: "substrate-arid-succulent-mix",
    title: "Arid succulent mix",
    summary:
      "A gritty, fast-draining mix for open displays of succulents, cacti and bromeliads that need to dry between waterings.",
    ecosystem: "terrarium-open-desert",
    components: [
      ["material-pumice", 3, "Drainage and aeration"],
      ["material-akadama", 1, "Moisture holding with structure"],
      ["material-horticultural-sand", 1, "Weight"],
    ],
    drainageLayer: "1–3 cm of coarse pumice, no mesh needed if the mix is already gritty.",
    moistureRetention: "low",
    aeration: "high",
    ph: { min: 6, max: 7.5 },
    groups: ["succulent-arid", "bromeliad"],
    useCases: ["Desert bowls", "Open succulent displays", "Bromeliad planters"],
    steps: [
      "Rinse the pumice and sand until the water runs clear.",
      "Mix pumice, akadama and coarse sand in a 3:1:1 ratio.",
      "Fill the container to within 2 cm of the rim.",
      "Plant with the crown well above the substrate.",
      "Wait a week before the first watering to let damaged roots callus.",
    ],
    troubleshooting:
      "Shrivelled leaves usually mean underwatering; soft, translucent leaves mean rot. The second is more common in terraria and needs immediate removal of affected tissue.",
    tags: ["substrate", "open-terrarium", "drainage"],
  }),
  substrate({
    id: "substrate-epiphyte-mix",
    title: "Epiphyte mount mix",
    summary:
      "A small amount of moisture-holding material used behind mounted ferns and bromeliads. It is a wrap, not a potting soil.",
    ecosystem: "terrarium-bioactive-vivarium",
    components: [
      ["material-orchiata-bark", 2, "Structure around roots"],
      ["material-pumice", 1, "Drainage"],
      ["material-sphagnum-moss", 1, "Moisture reservoir"],
    ],
    drainageLayer: "No drainage layer: the mount must drain freely by design and never sit in water.",
    moistureRetention: "medium",
    aeration: "high",
    groups: ["fern", "bromeliad", "orchid", "moss"],
    useCases: ["Cork and wood mounts", "Background plantings", "Staghorn fern mounts"],
    steps: [
      "Soak the sphagnum and squeeze it until barely damp.",
      "Mix chopped bark, pumice and sphagnum in a 2:1:1 ratio.",
      "Place a small pinch around the roots, not over the rhizome or crown.",
      "Tie or wedge the plant to the mount; avoid piercing the rhizome.",
      "Mist the mount daily for two weeks, then reduce to the plant's needs.",
    ],
    troubleshooting:
      "Mounted plants that dry out within hours need a thicker sphagnum layer or more frequent misting. Black, soft roots mean the mount is staying wet for too long.",
    tags: ["substrate", "epiphytes", "high-humidity"],
  }),
  substrate({
    id: "substrate-carnivorous-mix",
    title: "Carnivorous plant mix",
    summary:
      "A mineral-poor, acidic mix for sundews and other bog carnivores. Absolutely no compost, fertiliser or tap water.",
    ecosystem: "terrarium-open-desert",
    components: [
      ["material-sphagnum-moss", 2, "Acidic, nutrient-poor base"],
      ["material-horticultural-sand", 1, "Weight and drainage"],
      ["material-perlite", 1, "Aeration"],
    ],
    drainageLayer: "A shallow layer of coarse silica sand. The container should sit in a water tray rather than drain freely.",
    moistureRetention: "very-high",
    aeration: "medium",
    ph: { min: 3.5, max: 5, note: "Carnivorous bog plants require acidic, mineral-poor conditions." },
    groups: ["carnivorous"],
    useCases: ["Sundew bowls", "Bog trays", "Carnivorous plant collections"],
    steps: [
      "Rinse all components in rainwater or distilled water.",
      "Mix sphagnum, silica sand and perlite in a 2:1:1 ratio.",
      "Fill a pot or shallow tray, leaving 1 cm of rim.",
      "Plant with the crown at the surface and water from below.",
      "Top up the water tray with rainwater only.",
    ],
    troubleshooting:
      "Brown, crispy traps or leaves usually indicate mineral burn from tap water. Flush the substrate with distilled water and switch water sources.",
    tags: ["substrate", "carnivorous"],
    sources: ["carnivorous-plants-icps"],
  }),
  substrate({
    id: "substrate-propagation-mix",
    title: "Cutting and propagation mix",
    summary:
      "A light, sterile-ish mix for rooting cuttings before they go into a display. It prioritises airflow around developing roots.",
    ecosystem: "terrarium-bottle-garden",
    components: [
      ["material-coco-coir", 2, "Moisture retention"],
      ["material-perlite", 1, "Aeration"],
      ["material-vermiculite", 1, "Even moisture"],
    ],
    drainageLayer: "None for small propagation cups; use a draining tray if water can collect.",
    moistureRetention: "high",
    aeration: "medium-high",
    ph: { min: 5.8, max: 6.8 },
    groups: ["tropical", "aroid", "groundcover", "fern"],
    useCases: ["Rooting stem cuttings", "Nursing divisions", "Quarantine plantlets"],
    steps: [
      "Mix coco coir, perlite and vermiculite in a 2:1:1 ratio.",
      "Moisten until it holds together when squeezed but no water drips out.",
      "Fill small cups and make a hole for the cutting.",
      "Insert the cutting and firm lightly around the stem.",
      "Keep humid and out of direct sun until new growth appears.",
    ],
    troubleshooting:
      "Cuttings that rot at the base were too wet or had no node. Cuttings that dry out need a humidity dome, not more water in the mix.",
    tags: ["substrate", "propagation"],
  }),
  substrate({
    id: "substrate-bioactive-vivarium-mix",
    title: "Bioactive vivarium soil",
    summary:
      "A deeper, soil-based mix for enclosures with springtails and isopods. It supports a food web rather than just a plant root zone.",
    ecosystem: "terrarium-bioactive-vivarium",
    components: [
      ["material-coco-coir", 2, "Base organic matter"],
      ["material-orchiata-bark", 1, "Structure"],
      ["material-leaf-litter", 1, "Detritivore food"],
      ["material-horticultural-sand", 1, "Mineral component and weight"],
    ],
    drainageLayer:
      "3–5 cm of lava rock or pumice with mesh, plus a access tube for siphoning standing water. Never let the drainage layer stay full.",
    moistureRetention: "high",
    aeration: "medium-high",
    ph: { min: 5.5, max: 7 },
    groups: ["tropical", "aroid", "fern", "groundcover", "bromeliad"],
    useCases: ["Bioactive vivaria", "Planted animal enclosures", "Long-term display tanks"],
    steps: [
      "Build the drainage layer and mesh, then install a siphon tube in one corner.",
      "Mix coco coir, bark, leaf litter and sand in a 2:1:1:1 ratio.",
      "Add 8–12 cm of mix, sloping toward the front.",
      "Top with leaf litter and a little sphagnum in the dampest areas.",
      "Introduce cleanup crew only after plants have settled for two weeks.",
    ],
    troubleshooting:
      "A sour smell means the drainage layer is stagnant. Siphon standing water, increase ventilation and reduce misting.",
    tags: ["substrate", "bioactive", "drainage"],
    sources: ["abg-vivarium"],
  }),
];
