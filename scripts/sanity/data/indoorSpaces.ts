import type { PlantGroup } from "../../../src/types/content";
import type { SeedDocument } from "./helpers";
import { REVIEW_DATE, body, isoDate, pt, ref, slug } from "./helpers";
import { sourceRefs } from "./sources";
import { categoryRef, tagRefs } from "./taxonomy";

interface IndoorInput {
  id: string;
  title: string;
  summary: string;
  room: string;
  light: string;
  humidity: string;
  space: string;
  plants: string[];
  groups: PlantGroup[];
  containers: string[];
  maintenance: "very-low" | "low" | "moderate" | "high";
  palette: [string, string][];
  scapes?: string[];
  tools?: string[];
  tags?: string[];
  safety: string;
  featured?: boolean;
  content: unknown[];
  setup: unknown[];
}

function indoorSpace(i: IndoorInput): SeedDocument {
  return {
    _id: `indoor-${i.id}`,
    _type: "indoorGreenSpace",
    title: i.title,
    slug: slug(i.id),
    summary: i.summary,
    roomContext: i.room,
    lightConditions: i.light,
    humidityConsiderations: i.humidity,
    spaceRequirements: i.space,
    plantRecommendations: i.plants.map((p) => ref(p)),
    plantGroups: i.groups,
    containerSuggestions: i.containers,
    maintenanceLevel: i.maintenance,
    designPalette: i.palette.map(([name, hex]) => ({ _type: "paletteColor", _key: `${i.id}-${name}`, name, hex })),
    exampleScapes: (i.scapes ?? []).map((s) => ref(s)),
    setupGuide: body(i.setup),
    safetyConsiderations: i.safety,
    relatedTools: (i.tools ?? []).map((t) => ref(`tool-${t}`)),
    editorialConfidence: "well-supported",
    status: "published",
    publishedAt: isoDate(46),
    updatedAt: isoDate(8),
    lastReviewedAt: REVIEW_DATE,
    sources: sourceRefs(...["wsu-houseplants", "rhs-plant-selector"]),
    category: categoryRef("indoor-greenery"),
    tags: tagRefs(...(i.tags ?? ["indoor-greenery"])),
    body: body(i.content),
    featured: i.featured ?? false,
    seo: { metaDescription: i.summary.slice(0, 180) },
  };
}

export const indoorSpaces: SeedDocument[] = [
  indoorSpace({
    id: "desk-green-world",
    title: "Desk green world",
    summary:
      "A single small terrarium within arm's reach of a working desk. Designed for low light, low maintenance and a view that rewards a glance rather than a project.",
    room: "Home office or studio desk, usually 1–2 metres from a window.",
    light: "Bright, indirect light for part of the day, or a small clip-on LED for 6–8 hours.",
    humidity: "Enclosed build holds 80%+; the room around it stays at normal indoor humidity.",
    space: "A footprint of 20 × 20 cm and 25 cm of height, plus room to lift the lid.",
    plants: ["plant-fittonia-albivenis", "plant-peperomia-caperata", "plant-hypnum-cupressiforme"],
    groups: ["groundcover", "moss", "tropical"],
    containers: ["20 cm glass cube with a vented lid", "Small apothecary jar", "Low glass bowl with a loose cover"],
    maintenance: "low",
    palette: [
      ["Forest", "#234A36"],
      ["Moss", "#71865A"],
      ["Cream", "#F5F3EA"],
      ["Earth", "#8A6A4F"],
    ],
    scapes: ["scape-moss-carpet-study"],
    tools: ["room-planner", "maintenance-planner"],
    tags: ["indoor-greenery", "low-light", "beginner"],
    safety:
      "Keep the container stable and away from the edge of the desk. If pets or children share the space, check each species for toxicity before planting.",
    featured: true,
    content: [
      pt.p(
        "A desk terrarium should ask almost nothing of you during the working day. That means a sealed or semi-sealed container, plants that tolerate modest light and a size that does not compete with the monitor.",
      ),
      pt.p(
        "The design logic is simple: one colour accent, one texture plant and a moss floor. Anything more becomes a distraction rather than a pause.",
      ),
    ],
    setup: [
      pt.ol([
        "Choose a container that fits the desk footprint and can be lifted easily.",
        "Build a 2 cm drainage layer and a shallow tropical mix.",
        "Plant a single Fittonia for colour and a Peperomia for structure.",
        "Fill the remaining surface with moss and mist lightly.",
        "Place it where the light is bright but never direct, and vent daily for the first week.",
      ]),
      pt.callout("tip", "Keep a small towel nearby", "Condensation and misting both leave marks on a desk. A cloth under the container protects the surface."),
    ],
  }),
  indoorSpace({
    id: "shelf-ecosystem",
    title: "Shelf ecosystem",
    summary:
      "A row of small containers on a shelf, treated as one composition. A single LED strip lights the group and the builds share a maintenance routine.",
    room: "Living room or hallway shelf, 1.5–2.5 metres from a window.",
    light: "A dimmable LED strip mounted under the shelf above, 8 hours per day.",
    humidity: "Each container holds its own humidity; the shelf itself stays dry.",
    space: "Shelf depth of at least 25 cm and 30 cm clearance above.",
    plants: ["plant-ficus-pumila", "plant-fittonia-albivenis", "plant-hypnum-cupressiforme", "plant-selaginella-uncinata"],
    groups: ["tropical", "moss", "groundcover", "fern"],
    containers: ["Three matching glass jars of different heights", "A low moss dish", "A small propagation bottle"],
    maintenance: "moderate",
    palette: [
      ["Deep forest", "#173326"],
      ["Sage", "#A8B89A"],
      ["Paper", "#FCFBF7"],
      ["Earth", "#8A6A4F"],
    ],
    scapes: ["scape-moss-carpet-study", "scape-night-jungle"],
    tools: ["room-planner", "lighting-planner"],
    tags: ["indoor-greenery", "lighting", "closed-terrarium"],
    safety:
      "A shelf of glass containers needs a secure edge or a raised lip. Keep the LED strip away from any water source and use a low-voltage fixture.",
    content: [
      pt.p(
        "A shelf of small terraria works when it is designed as a group rather than assembled one jar at a time. Matching containers, a single light source and a consistent moss-and-green palette make the collection read as a composition.",
      ),
      pt.p(
        "It also makes maintenance easier: one light timer, one watering session, one inspection pass along the row.",
      ),
    ],
    setup: [
      pt.ol([
        "Measure the shelf and choose containers that share a visual language.",
        "Mount a dimmable LED strip under the shelf above, with a timer.",
        "Build each container with the same drainage and substrate approach so care is consistent.",
        "Vary the planting between containers to create rhythm rather than repetition.",
        "Check the group weekly and rotate containers for even light.",
      ]),
    ],
  }),
  indoorSpace({
    id: "window-side-scene",
    title: "Window-side plant scene",
    summary:
      "A bright, semi-open display that uses natural window light. Built for ferns and flowering foliage, with shade provided by the hardscape.",
    room: "A bright room with an east or west window, away from radiators.",
    light: "Several hours of soft direct sun in the morning or late afternoon; bright indirect light for the rest of the day.",
    humidity: "Room humidity plus local humidity from the planting; 55–70% in the container.",
    space: "A side table or windowsill 50 cm wide and 35 cm deep.",
    plants: ["plant-nephrolepis-exaltata", "plant-asplenium-nidus", "plant-begonia-rex", "plant-hypnum-cupressiforme"],
    groups: ["fern", "moss", "tropical"],
    containers: ["Wide, low glass tank with a vented lid", "Open ceramic planter with a pebble tray", "Vintage glass terrarium with a partly open lid"],
    maintenance: "moderate",
    palette: [
      ["Moss", "#71865A"],
      ["Cream", "#F5F3EA"],
      ["Charcoal", "#242923"],
      ["Earth", "#8A6A4F"],
    ],
    scapes: ["scape-misty-ravine", "scape-cork-cliff"],
    tools: ["room-planner", "lighting-planner", "humidity-planner"],
    tags: ["indoor-greenery", "ferns", "lighting"],
    safety:
      "Glass near a window can focus sunlight and overheat. Use a diffusing blind during strong sun and keep the container away from curtains and radiators.",
    content: [
      pt.p(
        "Window light is free and looks better than most LEDs, but it is uneven and seasonal. A window-side scene needs a container that can be vented, a planting that tolerates fluctuation and a plan for summer heat.",
      ),
      pt.p(
        "The hardscape does more work here than in a shaded build: it creates shade pockets for ferns and prevents the whole container from baking in one plane of light.",
      ),
    ],
    setup: [
      pt.ol([
        "Observe the window for a week and note how many hours of direct sun it receives.",
        "Choose a wide container so the planting has shaded and bright zones.",
        "Build a drainage layer and fern mix, then place stone to cast shade.",
        "Plant ferns in the shaded side and tougher foliage in the brighter area.",
        "Vent during the hottest part of the day and check moisture twice a week.",
      ]),
    ],
  }),
  indoorSpace({
    id: "living-room-focal-piece",
    title: "Living room focal piece",
    summary:
      "A large, sealed terrarium designed as furniture: a single object that anchors a corner and needs only occasional attention.",
    room: "Living room corner or console table with bright, indirect light.",
    light: "Medium, indirect light, supplemented by a small LED in winter.",
    humidity: "85–90% inside; the sealed volume stays stable for weeks.",
    space: "A footprint of 45 × 45 cm and a stable surface at waist height.",
    plants: ["plant-ficus-pumila", "plant-maranta-leuconeura", "plant-nephrolepis-exaltata", "plant-hypnum-cupressiforme"],
    groups: ["tropical", "fern", "moss", "groundcover"],
    containers: ["45 cm glass cube with a vented lid", "Large demijohn on a stand", "Custom glass case with a sliding vent"],
    maintenance: "low",
    palette: [
      ["Deep forest", "#173326"],
      ["Forest", "#234A36"],
      ["Cream", "#F5F3EA"],
      ["Sage", "#A8B89A"],
    ],
    scapes: ["scape-misty-ravine", "scape-stone-terrace"],
    tools: ["room-planner", "terrarium-size-calculator", "maintenance-planner"],
    tags: ["indoor-greenery", "closed-terrarium", "low-light"],
    featured: true,
    safety:
      "Small children and pets can pull a large container over. Use a stable stand, keep cables tidy and place the build away from walkways.",
    content: [
      pt.p(
        "A large terrarium works as furniture because it changes the room without demanding attention. The scale lets you build a real composition: a bank, a canopy and a visible floor.",
      ),
      pt.p(
        "The trade-off is weight and inertia. A large sealed container is heavy when full, difficult to move and slow to correct if the moisture balance is wrong. Build it where it will live.",
      ),
    ],
    setup: [
      pt.ol([
        "Choose the final position before filling: full containers are heavy.",
        "Use a stand or cabinet rated for the weight of glass, water and substrate.",
        "Build a deep drainage layer and a sloped substrate to create a visible bank.",
        "Plant a canopy at the back and a moss floor at the front.",
        "Vent daily for the first two weeks, then close and monitor condensation.",
      ]),
    ],
  }),
  indoorSpace({
    id: "miniature-forest-display",
    title: "Miniature forest display",
    summary:
      "A taller enclosure built to be viewed at eye level, with trunks, understory and a moss floor. The most theatrical option for a home.",
    room: "A hallway, studio or living space with a wall that can take a console and a light.",
    light: "Medium LED for 9 hours, mounted above the enclosure.",
    humidity: "75–85%, with a vented lid and a slight daily drop.",
    space: "A console 80 cm wide and 45 cm deep, with 90 cm of headroom.",
    plants: ["plant-ficus-pumila", "plant-asplenium-nidus", "plant-adiantum-raddianum", "plant-hypnum-cupressiforme"],
    groups: ["fern", "moss", "tropical", "groundcover"],
    containers: ["Tall front-opening glass case", "Custom cabinet vivarium", "Large cylinder with a side opening"],
    maintenance: "moderate",
    palette: [
      ["Deep forest", "#173326"],
      ["Moss", "#71865A"],
      ["Earth", "#8A6A4F"],
      ["Charcoal", "#242923"],
    ],
    scapes: ["scape-misty-ravine", "scape-epiphyte-wall"],
    tools: ["scape-builder", "lighting-planner", "plant-compatibility"],
    tags: ["indoor-greenery", "ferns", "moss", "hardscape"],
    safety:
      "Tall glass cases must be anchored or placed against a wall on a level surface. Do not move a filled case alone.",
    content: [
      pt.p(
        "The miniature forest is the most ambitious indoor format in this collection. It needs height, a light and a planting that reads as a landscape from a standing position.",
      ),
      pt.p(
        "Because it is viewed from the side rather than above, the back wall becomes part of the composition. Cork, wood and vertical planting matter as much as the floor.",
      ),
    ],
    setup: [
      pt.ol([
        "Choose an enclosure tall enough to view standing up, with front access.",
        "Plan the light before planting; a single top light may not reach the floor.",
        "Build a sloped floor and a back wall of cork or wood.",
        "Plant tall trunks at the back and ferns in the mid-ground.",
        "Keep the front third low so the moss floor remains visible.",
      ]),
    ],
  }),
  indoorSpace({
    id: "low-light-apartment",
    title: "Low-light apartment greenery",
    summary:
      "A realistic plan for a north-facing flat: a small number of tolerant species, one good LED and containers that hold humidity.",
    room: "Small apartment living area with a north-facing window and artificial light in the evening.",
    light: "Low natural light; a full-spectrum LED for 8–10 hours is essential.",
    humidity: "Room humidity 40–55%; containers raise local humidity.",
    space: "A shelf or side table with access to a power socket for the light.",
    plants: ["plant-hypnum-cupressiforme", "plant-asplenium-nidus", "plant-ficus-pumila", "plant-selaginella-uncinata"],
    groups: ["moss", "fern", "tropical", "groundcover"],
    containers: ["Semi-open glass tank", "Moss dish with a loose lid", "Small closed jar for moss and fittonia"],
    maintenance: "low",
    palette: [
      ["Sage", "#A8B89A"],
      ["Forest", "#234A36"],
      ["Paper", "#FCFBF7"],
      ["Muted", "#697268"],
    ],
    scapes: ["scape-night-jungle", "scape-moss-carpet-study"],
    tools: ["room-planner", "lighting-planner"],
    tags: ["indoor-greenery", "low-light", "beginner"],
    safety:
      "Route the LED cable where it cannot be pulled, and keep containers out of reach of pets if any species is unverified for toxicity.",
    content: [
      pt.p(
        "Low light is the most common constraint in real apartments, and it is usually solved badly with a plant that needs more sun. The honest answer is fewer species, chosen for shade, plus a light.",
      ),
      pt.p(
        "A single good LED over a small collection changes what is possible. Without it, the realistic options are moss, ferns and a handful of tolerant tropicals.",
      ),
    ],
    setup: [
      pt.ol([
        "Measure the light over a week before choosing plants.",
        "Install one full-spectrum LED with a timer over the display area.",
        "Start with moss and one fern rather than a mixed planting.",
        "Keep containers semi-open so air moves without drying out.",
        "Add a second species only after the first has grown for two months.",
      ]),
      pt.callout(
        "note",
        "Do not chase high-light plants",
        "A plant that needs bright light will not adapt to a dark room. Choose species that tolerate shade rather than adding more lamps to compensate.",
      ),
    ],
  }),
];
