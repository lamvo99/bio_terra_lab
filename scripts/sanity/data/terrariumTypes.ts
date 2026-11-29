import type { Difficulty, EditorialConfidence, PlantGroup } from "../../../src/types/content";
import type { SeedDocument } from "./helpers";
import { REVIEW_DATE, isoDate, pt, ref, slug } from "./helpers";
import { sourceRefs } from "./sources";
import { tagRefs } from "./taxonomy";

interface SetupStep {
  title: string;
  description: string;
  minutes?: number;
}

interface TypeInput {
  id: string;
  title: string;
  summary: string;
  enclosure: "closed" | "semi-open" | "open" | "bog" | "temperate-open";
  humidity: string;
  ventilation: string;
  groups: PlantGroup[];
  lighting: string;
  watering: string;
  dimensions?: { width: number; length: number; height: number; unit: "cm" | "in"; note?: string };
  difficulty: Difficulty;
  steps: SetupStep[];
  maintenance: string;
  problems?: string[];
  tools?: string[];
  scapes?: string[];
  substrates?: string[];
  tags?: string[];
  sources?: string[];
  confidence?: EditorialConfidence;
  featured?: boolean;
  body?: string[];
}

function terrariumType(i: TypeInput): SeedDocument {
  return {
    _id: i.id,
    _type: "terrariumType",
    title: i.title,
    slug: slug(i.id.replace(/^terrarium-/, "")),
    summary: i.summary,
    enclosureType: i.enclosure,
    humidityProfile: i.humidity,
    ventilationProfile: i.ventilation,
    suitablePlantGroups: i.groups,
    lightingNeeds: i.lighting,
    wateringStrategy: i.watering,
    typicalDimensions: i.dimensions
      ? { ...i.dimensions, note: i.dimensions.note }
      : undefined,
    difficulty: i.difficulty,
    setupSteps: i.steps.map((step) => ({
      _type: "buildStep",
      _key: `${i.id}-${step.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      title: step.title,
      description: step.description,
      durationMinutes: step.minutes,
    })),
    maintenance: i.maintenance,
    commonProblems: (i.problems ?? []).map((p) => ref(`problem-${p}`)),
    relatedTools: (i.tools ?? []).map((t) => ref(`tool-${t}`)),
    relatedScapes: (i.scapes ?? []).map((s) => ref(s)),
    suitableSubstrates: (i.substrates ?? []).map((s) => ref(s)),
    editorialConfidence: i.confidence ?? "well-supported",
    status: "published",
    publishedAt: isoDate(68),
    updatedAt: isoDate(17),
    lastReviewedAt: REVIEW_DATE,
    sources: sourceRefs(...(i.sources ?? ["abg-vivarium", "rhs-plant-selector"])),
    category: ref("category-build-and-setup"),
    tags: tagRefs(...(i.tags ?? ["beginner"])),
    body: (i.body ?? []).map((p) => pt.p(p)),
    featured: i.featured ?? false,
    seo: { metaDescription: i.summary.slice(0, 180) },
  };
}

export const terrariumTypes: SeedDocument[] = [
  terrariumType({
    id: "terrarium-closed-tropical",
    title: "Closed tropical terrarium",
    summary:
      "A sealed or mostly sealed container that recycles moisture. It suits humidity-loving tropical plants and is the classic first terrarium.",
    enclosure: "closed",
    humidity:
      "High, typically 75–95% relative humidity once established. Condensation cycles between day and night are normal.",
    ventilation:
      "Very limited. Most builds need deliberate venting for the first month and occasional opening for maintenance.",
    groups: ["tropical", "aroid", "fern", "moss", "groundcover"],
    lighting:
      "Bright, indirect light or a small LED for 8–10 hours. Avoid direct sun, which overheats a sealed container quickly.",
    watering:
      "Mist sparingly. A sealed container may need water only every few weeks; check condensation and substrate moisture first.",
    dimensions: { width: 30, length: 30, height: 35, unit: "cm", note: "A 20–40 cm cube is a practical beginner size." },
    difficulty: "easy",
    steps: [
      {
        title: "Prepare the container",
        description: "Clean the glass, check for chips and decide where the vent or lid gap will be.",
        minutes: 10,
      },
      {
        title: "Build the drainage layer",
        description: "Add 2–4 cm of rinsed pumice or lava rock and cover it with fibreglass mesh.",
        minutes: 10,
      },
      {
        title: "Add substrate",
        description: "Place a 5–8 cm layer of airy tropical mix, sloping it toward the back.",
        minutes: 15,
      },
      {
        title: "Place hardscape",
        description: "Position wood or stone so it creates planting pockets and a clear foreground.",
        minutes: 20,
      },
      {
        title: "Plant from the back forward",
        description: "Tall plants first, then mid-ground, then groundcover and moss at the front.",
        minutes: 30,
      },
      {
        title: "Settle and vent",
        description: "Mist lightly, close the lid and vent daily for the first week to avoid mould blooms.",
        minutes: 5,
      },
    ],
    maintenance:
      "Check condensation, remove dead leaves, trim plants away from the glass and wipe the front pane every few weeks.",
    problems: ["mould-substrate", "root-rot", "moss-browning"],
    tools: ["terrarium-size-calculator", "substrate-calculator", "plant-compatibility"],
    scapes: ["scape-misty-ravine", "scape-cloud-forest-jar", "scape-night-jungle"],
    substrates: ["substrate-closed-tropical-mix", "substrate-fern-mix"],
    tags: ["closed-terrarium", "beginner", "high-humidity"],
    featured: true,
    body: [
      "A closed terrarium is a small water-recycling system. Water evaporates from the substrate, condenses on the cooler glass and runs back down, so the same moisture circulates for weeks.",
      "That efficiency is also the risk: if too much water goes in, there is nowhere for it to leave. The skill is learning to add less than you think the plants need.",
    ],
  }),
  terrariumType({
    id: "terrarium-open-desert",
    title: "Open desert terrarium",
    summary:
      "An uncovered, gritty display for succulents, cacti and arid bromeliads. Airflow matters more than humidity here.",
    enclosure: "open",
    humidity: "Low to moderate, close to room humidity (40–55%).",
    ventilation: "Unrestricted. The open top allows constant air exchange.",
    groups: ["succulent-arid", "bromeliad"],
    lighting: "Strong light for 10–12 hours. A sunny windowsill or dedicated LED is usually required.",
    watering:
      "Water thoroughly, then let the mix dry completely. In a small bowl this can mean watering every two to four weeks.",
    dimensions: { width: 30, length: 20, height: 15, unit: "cm", note: "Wide, shallow containers suit rosettes and trailing succulents." },
    difficulty: "easy",
    steps: [
      {
        title: "Choose a wide, shallow container",
        description: "Drainage holes are ideal. If there are none, keep the substrate shallow and water carefully.",
        minutes: 5,
      },
      {
        title: "Add a gritty base",
        description: "Use 1–2 cm of coarse pumice, then a 4–6 cm layer of arid mix.",
        minutes: 10,
      },
      {
        title: "Place stones and structure",
        description: "Build height with rock rather than deep soil, which holds water too long.",
        minutes: 15,
      },
      {
        title: "Plant with crowns high",
        description: "Keep rosettes and stem bases above the substrate so water cannot collect.",
        minutes: 20,
      },
      {
        title: "Top dress and wait",
        description: "Add a grit top dressing and avoid watering for a week while roots settle.",
        minutes: 5,
      },
    ],
    maintenance:
      "Remove dried leaves, rotate the container for even light and watch for stretched growth, which means light is insufficient.",
    problems: ["root-rot", "etiolation"],
    tools: ["terrarium-size-calculator", "lighting-planner"],
    scapes: ["scape-desert-shelf", "scape-tiny-taiga"],
    substrates: ["substrate-arid-succulent-mix"],
    tags: ["open-terrarium", "beginner", "lighting"],
  }),
  terrariumType({
    id: "terrarium-semi-open-temperate",
    title: "Semi-open temperate terrarium",
    summary:
      "A vented container with moderate humidity, suited to ferns, mosses and plants that need air movement as much as moisture.",
    enclosure: "semi-open",
    humidity: "Moderate to high, roughly 60–80%, with a clear daily fluctuation.",
    ventilation: "A lid with a vent, or a partially covered top. Air moves, but humidity still builds.",
    groups: ["fern", "moss", "groundcover", "tropical"],
    lighting: "Medium, indirect light for 8–10 hours. Temperate mosses tolerate lower light than tropical plants.",
    watering:
      "Mist every few days and check the substrate twice a week. Vented containers dry faster than sealed ones.",
    dimensions: { width: 40, length: 30, height: 30, unit: "cm" },
    difficulty: "moderate",
    steps: [
      {
        title: "Set up ventilation",
        description: "Plan a lid gap or vent before planting; retrofitting one disturbs the scape.",
        minutes: 10,
      },
      {
        title: "Build drainage",
        description: "2–3 cm of pumice with mesh, then a 4–6 cm layer of fern or moss mix.",
        minutes: 15,
      },
      {
        title: "Create a moisture gradient",
        description: "Slope the substrate so one end stays wetter for ferns and the other drier for moss.",
        minutes: 15,
      },
      {
        title: "Plant and mulch",
        description: "Plant ferns high, then cover bare substrate with moss or leaf litter.",
        minutes: 25,
      },
      {
        title: "Observe for a week",
        description: "Check how fast the surface dries and adjust the vent size accordingly.",
        minutes: 5,
      },
    ],
    maintenance:
      "Refill the moisture reservoir carefully, trim brown fronds and clean the glass. Vent size may need adjusting between seasons.",
    problems: ["fern-dieback", "brown-leaf-tips", "mould-substrate"],
    tools: ["humidity-planner", "plant-compatibility"],
    scapes: ["scape-cork-cliff", "scape-stone-terrace", "scape-tiny-taiga"],
    substrates: ["substrate-fern-mix", "substrate-moss-mix"],
    tags: ["open-terrarium", "high-humidity", "ferns"],
  }),
  terrariumType({
    id: "terrarium-mossarium",
    title: "Mossarium",
    summary:
      "A shallow, humid display built primarily around moss. It is less about individual plants and more about surface, texture and light.",
    enclosure: "closed",
    humidity: "Very high, near saturation, with regular brief venting.",
    ventilation: "Minimal. A small gap or daily lid-lift prevents stagnant air.",
    groups: ["moss", "fern", "groundcover"],
    lighting: "Low to medium, diffuse light. Strong light cooks a shallow sealed container.",
    watering: "Mist with rainwater when the moss loses its sheen. Never pour water over the carpet.",
    dimensions: { width: 25, length: 25, height: 15, unit: "cm", note: "Shallow containers are easier to keep evenly humid." },
    difficulty: "moderate",
    steps: [
      {
        title: "Choose a shallow container",
        description: "A wide, low jar or glass dish gives the carpet room without trapping heat.",
        minutes: 5,
      },
      {
        title: "Add a thin base",
        description: "1–2 cm of coarse sand or pumice, then a 2–3 cm moss mix.",
        minutes: 10,
      },
      {
        title: "Place stones and wood",
        description: "Keep hardscape low and stable so the moss remains the focus.",
        minutes: 10,
      },
      {
        title: "Lay the moss",
        description: "Press fragments or sheets firmly onto the damp surface, filling gaps.",
        minutes: 20,
      },
      {
        title: "Humidify and rest",
        description: "Mist, close the lid and keep out of direct light for two weeks.",
        minutes: 5,
      },
    ],
    maintenance:
      "Trim brown patches, mist with mineral-poor water and vent briefly every few days. Moss needs patience more than feeding.",
    problems: ["moss-browning", "mineral-stains", "mould-substrate"],
    tools: ["humidity-planner", "lighting-planner"],
    scapes: ["scape-moss-carpet-study", "scape-fallen-log"],
    substrates: ["substrate-moss-mix"],
    tags: ["moss", "closed-terrarium", "high-humidity"],
    featured: true,
  }),
  terrariumType({
    id: "terrarium-paludarium",
    title: "Paludarium",
    summary:
      "A combined land-and-water enclosure. It is the most complex common format, requiring separate water and terrestrial management.",
    enclosure: "semi-open",
    humidity: "High over the land area, with a stable water section below.",
    ventilation: "Moderate. Surface movement in the water and a vented lid keep the air from going stale.",
    groups: ["aquatic-marginal", "tropical", "fern", "moss", "groundcover"],
    lighting: "Medium to high for 8–10 hours, depending on whether the water section is planted heavily.",
    watering: "Top up evaporation with low-mineral water; change part of the water regularly.",
    dimensions: { width: 60, length: 40, height: 45, unit: "cm", note: "Larger volumes are more stable; small paludaria swing quickly." },
    difficulty: "advanced",
    steps: [
      {
        title: "Plan the water volume",
        description: "Decide the water level and how you will drain or change it before building.",
        minutes: 20,
      },
      {
        title: "Build the land structure",
        description: "Use lava rock in mesh bags or egg crate to create a stable bank.",
        minutes: 40,
      },
      {
        title: "Separate soil from water",
        description: "Cap the structure with mesh and a bank mix so soil cannot wash into the water.",
        minutes: 30,
      },
      {
        title: "Plant the land",
        description: "Plant ferns, moss and marginal species above the waterline.",
        minutes: 40,
      },
      {
        title: "Cycle the water",
        description: "Run the system for two weeks before adding animals; test and adjust.",
        minutes: 20,
      },
    ],
    maintenance:
      "Check water clarity, remove debris, trim plants away from the water and test the water periodically.",
    problems: ["cyanobacteria", "algae-glass", "root-rot"],
    tools: ["terrarium-size-calculator", "humidity-planner", "maintenance-planner"],
    scapes: ["scape-river-bank", "scape-epiphyte-wall"],
    substrates: ["substrate-paludarium-bank-mix"],
    tags: ["paludarium", "high-humidity"],
  }),
  terrariumType({
    id: "terrarium-bioactive-vivarium",
    title: "Bioactive vivarium",
    summary:
      "A planted enclosure with a living cleanup crew. It is designed for long-term stability and, often, for animal inhabitants.",
    enclosure: "semi-open",
    humidity: "Species-dependent, usually 60–85%, with a drier surface layer and a damp drainage zone.",
    ventilation: "Good airflow at the top, humid microclimate at the substrate. A front vent plus a screened top is common.",
    groups: ["tropical", "aroid", "fern", "groundcover", "bromeliad"],
    lighting: "Moderate to high, 10–12 hours, depending on the animals and plants.",
    watering: "Mist the surface regularly and monitor the drainage layer. Never let it fill completely.",
    dimensions: { width: 60, length: 45, height: 60, unit: "cm" },
    difficulty: "advanced",
    steps: [
      {
        title: "Design for access",
        description: "Plan how you will reach every corner, siphon water and remove waste.",
        minutes: 20,
      },
      {
        title: "Build a drainage false bottom",
        description: "Lava rock or egg crate, mesh, and a siphon tube in one corner.",
        minutes: 30,
      },
      {
        title: "Add deep substrate",
        description: "8–12 cm of bioactive mix with leaf litter on top.",
        minutes: 25,
      },
      {
        title: "Plant and establish",
        description: "Plant heavily, then let the system run for two weeks before adding animals.",
        minutes: 60,
      },
      {
        title: "Introduce cleanup crew",
        description: "Add springtails first, then isopods once the substrate food web is active.",
        minutes: 15,
      },
    ],
    maintenance:
      "Siphon standing water, replace leaf litter, monitor cleanup crew populations and check temperature and humidity gradients.",
    problems: ["mould-substrate", "root-rot", "fungus-gnats"],
    tools: ["maintenance-planner", "humidity-planner", "substrate-calculator"],
    scapes: ["scape-fallen-log", "scape-epiphyte-wall"],
    substrates: ["substrate-bioactive-vivarium-mix", "substrate-abg-tropical-mix"],
    tags: ["bioactive", "high-humidity"],
  }),
  terrariumType({
    id: "terrarium-bottle-garden",
    title: "Bottle garden",
    summary:
      "A narrow-necked glass vessel planted through the opening. Beautiful and awkward: every tool and plant has to fit through the neck.",
    enclosure: "closed",
    humidity: "High and very stable once sealed.",
    ventilation: "Limited to the neck opening. Venting requires a tube or careful lid management.",
    groups: ["moss", "fern", "groundcover", "tropical"],
    lighting: "Bright, indirect light. A narrow bottle concentrates heat quickly in sun.",
    watering: "Use a long-spouted bottle or syringe. Water sparingly; excess cannot easily be removed.",
    dimensions: { width: 15, length: 15, height: 40, unit: "cm" },
    difficulty: "advanced",
    steps: [
      {
        title: "Choose a vessel with a workable neck",
        description: "Anything narrower than 4 cm makes planting and maintenance very difficult.",
        minutes: 10,
      },
      {
        title: "Add layers with a funnel",
        description: "Use rolled paper or a funnel for drainage, mesh and substrate.",
        minutes: 20,
      },
      {
        title: "Plant with long tools",
        description: "Use tweezers and a homemade tamper to place small plants and moss.",
        minutes: 45,
      },
      {
        title: "Clean the inside glass",
        description: "Wipe with a magnet cleaner or a cloth on a bent wire.",
        minutes: 15,
      },
      {
        title: "Seal and observe",
        description: "Close the bottle and watch the condensation cycle for a week before adjusting.",
        minutes: 5,
      },
    ],
    maintenance:
      "Minimal but fiddly: trim with long scissors, remove mould with a bent wire and avoid overwatering.",
    problems: ["mould-substrate", "mineral-stains", "root-rot"],
    tools: ["terrarium-size-calculator", "humidity-planner"],
    scapes: ["scape-cloud-forest-jar"],
    substrates: ["substrate-closed-tropical-mix", "substrate-propagation-mix"],
    tags: ["closed-terrarium", "beginner"],
  }),
  terrariumType({
    id: "terrarium-miniature-forest",
    title: "Miniature forest",
    summary:
      "A larger, layered terrarium designed to read as a forest floor: tall trunks, fern understory, moss carpet and leaf litter.",
    enclosure: "semi-open",
    humidity: "High at the substrate, moderate above the canopy.",
    ventilation: "Gentle, continuous airflow. Stagnant air under a dense canopy is the main risk.",
    groups: ["fern", "moss", "tropical", "groundcover", "aroid"],
    lighting: "Medium for 8–10 hours; the canopy must not shade the forest floor completely.",
    watering: "Mist the moss and upper substrate; water the root zones less often but deeply.",
    dimensions: { width: 60, length: 45, height: 60, unit: "cm", note: "Height matters more than footprint for the forest illusion." },
    difficulty: "advanced",
    steps: [
      {
        title: "Establish scale",
        description: "Choose one or two tall trunks and build the composition around them.",
        minutes: 20,
      },
      {
        title: "Build a sloped floor",
        description: "Create a bank with rock and substrate so the scene has depth.",
        minutes: 30,
      },
      {
        title: "Add the canopy",
        description: "Plant taller foliage at the back and sides, leaving a clear sight line.",
        minutes: 30,
      },
      {
        title: "Lay the understory",
        description: "Plant ferns and groundcover in layers, keeping crowns above the soil.",
        minutes: 40,
      },
      {
        title: "Finish with litter and moss",
        description: "Cover bare soil with leaf litter and moss to unify the floor.",
        minutes: 25,
      },
    ],
    maintenance:
      "Prune the canopy to keep light reaching the floor, clear fallen leaves and keep the moss damp.",
    problems: ["moss-browning", "fern-dieback", "etiolation"],
    tools: ["scape-builder", "plant-compatibility", "lighting-planner"],
    scapes: ["scape-misty-ravine", "scape-fallen-log", "scape-night-jungle"],
    substrates: ["substrate-fern-mix", "substrate-abg-tropical-mix"],
    tags: ["closed-terrarium", "ferns", "moss"],
    featured: true,
    body: [
      "A miniature forest works when the viewer believes the scale. That means trunks with texture, a floor covered in litter and moss, and plants that read as understory rather than houseplants.",
      "Light is the limiting factor. A dense canopy that looks right on day one will starve the floor within months, so keep a gap in the planting and prune deliberately.",
    ],
  }),
  terrariumType({
    id: "terrarium-bog",
    title: "Bog tray",
    summary:
      "A permanently wet, open tray for bog plants, carnivorous species and living sphagnum. Water sits at the surface rather than draining away.",
    enclosure: "bog",
    humidity: "Very high at the surface; the water table stays at or just below the moss line.",
    ventilation: "Open air above the tray. Moving air reduces mould on carnivorous leaves.",
    groups: ["carnivorous", "moss", "groundcover"],
    lighting: "Bright, unfiltered light. Bog species are adapted to open, sunny ground.",
    watering: "Keep the tray standing in rainwater. Never use tap water high in minerals for carnivorous plants.",
    dimensions: { width: 30, length: 20, height: 12, unit: "cm", note: "No drainage holes." },
    difficulty: "advanced",
    steps: [
      { title: "Choose a watertight tray", description: "Use a deep tray without drainage holes and check it does not leak.", minutes: 10 },
      { title: "Build the peat-free bog mix", description: "Use a low-nutrient, acidic mix; avoid rich compost.", minutes: 15 },
      { title: "Plant the bog specialists", description: "Place carnivorous plants with their crowns above the water line and fill gaps with sphagnum.", minutes: 30 },
      { title: "Set the water table", description: "Water from below until the surface is damp but crowns are not submerged.", minutes: 10 },
    ],
    maintenance: "Top up with rainwater, remove dead leaves and keep the surface open to moving air.",
    problems: ["mould-substrate", "algae-glass", "mineral-stains"],
    tools: ["humidity-planner", "lighting-planner"],
    scapes: ["scape-peat-bog"],
    substrates: ["substrate-carnivorous-mix"],
    tags: ["open-terrarium", "carnivorous", "moss"],
    confidence: "well-supported",
    body: [
      "A bog is not a terrarium with extra water. It is a waterlogged, nutrient-poor habitat where the roots stay wet and the surface stays open.",
      "Carnivorous plants are the clearest signal that this is a different system. Their roots are adapted to poor, acidic ground, and minerals from tap water can damage them.",
    ],
  }),
  terrariumType({
    id: "terrarium-temperate-open",
    title: "Temperate open display",
    summary:
      "An open, cool-climate composition of grasses, moss cushions and hardy groundcover. It reads as a piece of northern forest floor rather than a tropical jungle.",
    enclosure: "temperate-open",
    humidity: "Moderate, with a drying surface between waterings.",
    ventilation: "Full room air movement; no lid.",
    groups: ["groundcover", "moss", "fern", "succulent-arid"],
    lighting: "Bright, cool light with a distinct day/night cycle.",
    watering: "Water the substrate, not the foliage, and let the top layer dry slightly.",
    dimensions: { width: 35, length: 25, height: 12, unit: "cm", note: "Shallow trough." },
    difficulty: "moderate",
    steps: [
      { title: "Set a shallow base", description: "Use a trough with a free-draining mix and a thin drainage layer.", minutes: 15 },
      { title: "Build the ground plane", description: "Create small mounds and a clear front edge for viewing.", minutes: 20 },
      { title: "Plant in layers", description: "Place grasses at the back, moss cushions between stones and low groundcover at the front.", minutes: 35 },
      { title: "Settle the surface", description: "Water gently, then top-dress with grit or moss to keep the crowns dry.", minutes: 15 },
    ],
    maintenance: "Trim spent grass, keep the moss cushions damp and remove any decaying material.",
    problems: ["moss-browning", "yellowing-leaves", "etiolation"],
    tools: ["lighting-planner", "maintenance-planner", "scape-builder"],
    scapes: ["scape-tiny-taiga"],
    substrates: ["substrate-fern-mix", "substrate-moss-mix"],
    tags: ["open-terrarium", "moss", "groundcover"],
    confidence: "community-observation",
    body: [
      "Temperate displays fail when they are treated like tropical terrariums: sealed, warm and constantly wet. The plants here want cool air, bright light and a surface that dries.",
      "The design language is restraint. A few grass clumps, moss cushions and one piece of stone can read as a landscape when the scale is consistent.",
    ],
  }),
];
