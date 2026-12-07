import type { Difficulty } from "../../../src/types/content";
import type { SeedDocument } from "./helpers";
import { REVIEW_DATE, body, isoDate, pt, ref, slug } from "./helpers";
import { sourceRefs } from "./sources";
import { categoryRef, tagRefs } from "./taxonomy";

interface GuideInput {
  id: string;
  title: string;
  summary: string;
  difficulty: Difficulty;
  minutes: number;
  reading: number;
  prerequisites: string[];
  category: string;
  tags: string[];
  plants?: string[];
  materials?: string[];
  tools?: string[];
  guides?: string[];
  scapes?: string[];
  sources?: string[];
  author?: string;
  content: unknown[];
}

function guide(i: GuideInput): SeedDocument {
  return {
    _id: `guide-${i.id}`,
    _type: "guide",
    title: i.title,
    slug: slug(i.id),
    summary: i.summary,
    difficulty: i.difficulty,
    estimatedTimeMinutes: i.minutes,
    prerequisites: i.prerequisites,
    author: ref(`author-${i.author ?? "editorial-team"}`),
    readingTime: i.reading,
    category: categoryRef(i.category),
    tags: tagRefs(...i.tags),
    relatedPlants: (i.plants ?? []).map((p) => ref(`plant-${p}`)),
    relatedMaterials: (i.materials ?? []).map((m) => ref(`material-${m}`)),
    relatedTools: (i.tools ?? []).map((t) => ref(`tool-${t}`)),
    relatedGuides: (i.guides ?? []).map((g) => ref(`guide-${g}`)),
    relatedScapes: (i.scapes ?? []).map((s) => ref(s)),
    body: body(i.content),
    editorialConfidence: "well-supported",
    status: "published",
    publishedAt: isoDate(56),
    updatedAt: isoDate(11),
    lastReviewedAt: REVIEW_DATE,
    sources: sourceRefs(...(i.sources ?? ["abg-vivarium", "wsu-houseplants"])),
    seo: { metaDescription: i.summary.slice(0, 180) },
  };
}

export const guides: SeedDocument[] = [
  guide({
    id: "build-closed-terrarium",
    title: "How to build a closed terrarium, step by step",
    summary:
      "A practical walk-through of a sealed tropical build: drainage, substrate, hardscape, planting and the first two weeks of settling.",
    difficulty: "easy",
    minutes: 120,
    reading: 14,
    prerequisites: [
      "A clean glass container with a lid",
      "Rinsed pumice or lava rock",
      "Airy tropical substrate mix",
      "Tweezers, a spray bottle and a cloth",
    ],
    category: "build-and-setup",
    tags: ["beginner", "closed-terrarium", "drainage"],
    plants: ["ficus-pumila", "fittonia-albivenis", "hypnum-cupressiforme", "peperomia-caperata"],
    materials: ["pumice", "fibreglass-mesh", "coco-coir", "orchiata-bark"],
    tools: ["terrarium-size-calculator", "substrate-calculator"],
    guides: ["drainage-layer", "planting-terrarium", "humidity-without-mould"],
    scapes: ["scape-misty-ravine", "scape-cloud-forest-jar"],
    content: [
      pt.p(
        "A closed terrarium is a small water-recycling system. Water evaporates from the substrate, condenses on the glass and returns to the plants. Build it with that cycle in mind and most of the common problems never start.",
      ),
      pt.h2("1. Start with the container, not the plants"),
      pt.p(
        "Choose a container with a wide enough opening to work through and a lid that can be partly open. A 20â€“30 cm cube is easier than a narrow bottle for a first build. Clean it with warm water and a mild soap, then rinse until no residue remains.",
      ),
      pt.callout(
        "tip",
        "Leave a working margin",
        "Substrate plus drainage should fill no more than a third of the height. The remaining space is the atmosphere the plants will use.",
      ),
      pt.h2("2. Build a drainage layer that can be inspected"),
      pt.p(
        "Add 2â€“4 cm of rinsed pumice or lava rock. Cover it with fibreglass mesh so the substrate cannot wash down into the gaps. A thin band of activated charcoal above the mesh is optional; it is not a substitute for drainage.",
      ),
      pt.diagram(
        "drainage-layers",
        "A drainage layer that can be inspected",
        "Rinse the aggregate, keep the mesh continuous and leave the water line below the substrate. If the gravel is full of water, the system is already too wet.",
      ),
      pt.h2("3. Mix and place the substrate"),
      pt.p(
        "A reliable starting mix is three parts coco coir, two parts bark and two parts pumice by volume. Moisten it until it holds together when squeezed but no water drips out. Place it in 2 cm layers and firm only enough to remove large air pockets.",
      ),
      pt.ul([
        "Slope the substrate toward the back to create depth.",
        "Keep the front edge lower so the glass stays visible.",
        "Leave 2â€“3 cm between the substrate surface and the rim.",
      ]),
      pt.h2("4. Place hardscape before planting"),
      pt.p(
        "Set stone and wood first, checking the composition from the front and from above. Good hardscape creates planting pockets and a reason for the eye to move through the scape. Avoid pieces that lean on the glass; they will shift when the substrate settles.",
      ),
      pt.h2("5. Plant from the back forward"),
      pt.p(
        "Put the tallest plants in first. Work forward through mid-ground foliage and finish with groundcover and moss. Keep every crown above the substrate line, especially on rosette plants. Water lightly as you go so roots make contact with the mix.",
      ),
      pt.h2("6. Settle the system"),
      pt.p(
        "Mist the surface, close the lid and leave the container in bright, indirect light. For the first week, open the lid for a few minutes each day. This lets excess moisture escape while the plants adjust and reduces the first mould bloom.",
      ),
      pt.callout(
        "caution",
        "Do not water on a schedule yet",
        "New substrates hold more water than they appear to. Check condensation and substrate moisture before adding any water in the first month.",
      ),
      pt.h2("What to watch in the first two weeks"),
      pt.p(
        "Condensation should form overnight and clear during the day. If water runs down the glass all day, vent more and stop misting. If the glass stays dry and the substrate pulls away from the sides, add a little water and close the lid for a few days.",
      ),
      pt.p(
        "Some white surface mould in the first fortnight is normal. Remove it, increase airflow and watch whether it returns. Persistent mould across the substrate is a sign that the system is too wet and too still.",
      ),
      pt.h2("What good looks like after a month"),
      pt.ul([
        "The glass clears for part of the day instead of staying fogged continuously.",
        "The substrate is visibly damp but not glossy or standing in water.",
        "Leaves are firm and new growth is appearing without the plants pressing into the glass.",
        "There is no sour smell when you open the lid.",
        "Moss is green at the surface and not floating or black at the edges.",
      ]),
      pt.p(
        "Do not expect the terrarium to look untouched. Plants settle, moss shifts and a little die-back is normal. The useful question is whether the system is moving toward balance or repeating the same wet, still conditions.",
      ),
      pt.h2("Common mistakes"),
      pt.ul([
        "Filling the container to the rim with substrate and leaving no air space.",
        "Skipping the mesh, so substrate washes into the drainage layer.",
        "Watering on a calendar instead of reading the condensation cycle.",
        "Planting tightly and leaving no room for growth, pruning or airflow.",
        "Putting succulents or carnivorous bog plants into a sealed tropical jar.",
      ]),
      pt.h2("Common questions"),
      pt.h3("How often should I water a new closed terrarium?"),
      pt.p(
        "Usually not at all in the first week. The substrate should be moist before planting, and the closed lid slows water loss. Add water only when the substrate is clearly drying and the glass no longer clears overnight.",
      ),
      pt.h3("When can I close the lid fully?"),
      pt.p(
        "When condensation forms overnight and clears during the day, and the substrate is not staying wet. If the glass stays fogged, keep venting. A closed lid is a balance, not a target on its own.",
      ),
      pt.h3("Why are leaves touching the glass?"),
      pt.p(
        "Plants grow toward light and the glass stays wet where leaves touch it. Prune or move the plant before the leaf sits wet for days. Good spacing at planting time reduces how often you need to intervene.",
      ),
    ],
  }),
  guide({
    id: "choose-container",
    title: "Choosing the right container for a terrarium",
    summary:
      "Shape, opening size, drainage and light all change what you can grow. A practical guide to picking a container that suits the build you actually want.",
    difficulty: "easy",
    minutes: 30,
    reading: 7,
    prerequisites: ["A rough idea of the plants you want to grow", "A tape measure"],
    category: "build-and-setup",
    tags: ["beginner", "closed-terrarium", "open-terrarium"],
    tools: ["terrarium-size-calculator", "scape-builder"],
    guides: ["build-closed-terrarium", "choose-plants"],
    scapes: ["scape-moss-carpet-study", "scape-desert-shelf"],
    content: [
      pt.p(
        "Most failed terraria are designed from the plants inward. The container decides how much light reaches the floor, how much air moves and how easily you can reach the back corner. Start there.",
      ),
      pt.h2("Opening size decides the maintenance burden"),
      pt.p(
        "A wide opening lets you plant with your hands, wipe the glass and remove debris. A narrow neck forces every task through a funnel and a pair of long tweezers. Narrow vessels can be beautiful, but they are a project in themselves.",
      ),
      pt.table("Container comparison", [
        ["Type", "Airflow", "Best for", "Main difficulty"],
        ["Wide jar with lid", "Adjustable", "Tropical foliage, moss", "Condensation management"],
        ["Open bowl", "High", "Succulents, bromeliads", "Drying out"],
        ["Tall bottle", "Very low", "Moss, small ferns", "Planting access"],
        ["Front-opening tank", "Moderate", "Ferns, bioactive builds", "Cost and space"],
      ]),
      pt.h2("Volume is not the same as usable space"),
      pt.p(
        "A tall cylinder may hold ten litres, but if the top third is neck and the bottom third is drainage, the plants get far less. Use the size calculator to work out usable volume before buying substrate or planning a plant list.",
      ),
      pt.h2("Glass, acrylic and plastic"),
      pt.ul([
        "Glass resists scratching and stays clear for years, but it is heavy and brittle.",
        "Acrylic is lighter and warmer to the touch, but it scratches easily and can yellow under strong light.",
        "Clear plastic is cheap and good for propagation, but it clouds and flexes.",
      ]),
      pt.h2("Light is part of the container"),
      pt.p(
        "A container placed on a dark shelf needs a light. A glass bowl on a sunny sill can overheat within an hour. Decide where the build will live before choosing its shape, and plan for a small LED if the room does not provide bright, indirect light.",
      ),
      pt.callout(
        "note",
        "Drainage holes",
        "Most decorative terrarium containers have no drainage hole. That is workable, but it makes the drainage layer and watering discipline more important, not less.",
      ),
      pt.h2("A short checklist"),
      pt.ul([
        "Can I reach every corner with tweezers?",
        "Does the lid allow me to control ventilation?",
        "Is the glass clear enough to see through after planting?",
        "Will it fit where the light is good?",
        "Is the base stable enough not to tip when full?",
      ]),
    ],
  }),
  guide({
    id: "drainage-layer",
    title: "Drainage layers and false bottoms explained",
    summary:
      "What a drainage layer actually does, how deep it should be, and why a false bottom is not a fix for a waterlogged substrate.",
    difficulty: "easy",
    minutes: 45,
    reading: 8,
    prerequisites: ["Coarse pumice or lava rock", "Fibreglass mesh", "A container"],
    category: "build-and-setup",
    tags: ["drainage", "substrate", "beginner"],
    materials: ["pumice", "lava-rock", "fibreglass-mesh", "activated-charcoal"],
    tools: ["terrarium-size-calculator", "substrate-calculator"],
    guides: ["build-closed-terrarium", "troubleshoot-terrarium"],
    scapes: ["scape-misty-ravine", "scape-cork-cliff"],
    content: [
      pt.p(
        "A drainage layer gives excess water somewhere to go and keeps the bottom of the substrate out of standing water. It does not make a dense, waterlogged mix drain freely. Those are different jobs.",
      ),
      pt.h2("How deep should it be?"),
      pt.p(
        "For most containers, 2â€“4 cm is enough. Deeper layers take up growing space and can become a stagnant reservoir if there is no way to remove water. In a shallow moss dish, 1â€“2 cm is plenty.",
      ),
      pt.h2("What to use"),
      pt.table("Drainage materials", [
        ["Material", "Drainage", "Weight", "Notes"],
        ["Pumice", "High", "Light", "Rinse dust; reusable"],
        ["Lava rock", "High", "Light", "Porous, good for microbes"],
        ["Coarse gravel", "High", "Heavy", "Cheap and stable"],
        ["Sand", "Low", "Heavy", "Compacts; not a drainage layer"],
      ]),
      pt.p(
        "Avoid fine sand as a drainage layer. It fills the air spaces that make drainage work. A coarse gravel or pumice with visible gaps is what you want.",
      ),
      pt.h2("The mesh layer matters"),
      pt.p(
        "Without a separation layer, substrate particles wash down and fill the drainage voids. Fibreglass window mesh is cheap, inert and easy to cut. Cut it slightly larger than the container so it sits against the walls.",
      ),
      pt.h2("False bottoms"),
      pt.p(
        "A false bottom is a raised platform, usually egg crate or stacked rock, that creates a larger water reservoir. It is useful in paludaria and bioactive tanks where water needs to be siphoned out. It adds complexity: you need access to the reservoir, and it must not stay full.",
      ),
      pt.callout(
        "caution",
        "Charcoal is not drainage",
        "Activated charcoal adsorbs some compounds, but it cannot create air space or remove standing water. It is a thin optional layer, not a replacement for coarse stone.",
      ),
      pt.h2("Signs the drainage layer is failing"),
      pt.ul([
        "Water visible above the stone for more than a day",
        "A sour or sewage smell when the container is opened",
        "Substrate that stays wet at depth for weeks",
        "White mineral crust around the drainage line",
      ]),
      pt.p(
        "If any of those appear, stop watering, increase airflow and consider rebuilding. Once the reservoir is stagnant, adding more charcoal will not fix it.",
      ),
    ],
  }),
  guide({
    id: "planting-terrarium",
    title: "Planting a terrarium without overcrowding it",
    summary:
      "How to place plants so they have room to grow, keep the glass clear and still look full on day one. Includes a planting order that works.",
    difficulty: "easy",
    minutes: 60,
    reading: 7,
    prerequisites: ["A built container with substrate", "Tweezers", "Plants in small divisions"],
    category: "build-and-setup",
    tags: ["beginner", "closed-terrarium", "aroids"],
    plants: ["ficus-pumila", "fittonia-albivenis", "peperomia-caperata", "hypnum-cupressiforme"],
    tools: ["plant-compatibility", "terrarium-size-calculator"],
    guides: ["choose-plants", "build-closed-terrarium"],
    scapes: ["scape-misty-ravine", "scape-night-jungle"],
    content: [
      pt.p(
        "A newly planted terrarium should look slightly empty. Everything you plant will grow, and the space between plants is what allows light, air and maintenance access later.",
      ),
      pt.h2("Plant in layers"),
      pt.ol([
        "Tall structural plants at the back and sides.",
        "Mid-ground foliage in groups of two or three.",
        "Groundcover and creeping plants at the front.",
        "Moss pressed into the remaining bare substrate.",
      ]),
      pt.p(
        "Working in this order means you never have to reach over a finished carpet to place a larger plant. It also keeps the tallest foliage from blocking light to the floor.",
      ),
      pt.h2("Keep the glass clear"),
      pt.p(
        "Leave a 2â€“3 cm gap between foliage and the front glass. Plants that touch the glass trap condensation, rot where they contact it, and obscure the view. Trim rather than tuck.",
      ),
      pt.h2("Use fewer plants than you think"),
      pt.p(
        "Three well-placed divisions look better than nine crowded ones. A single fern, a colour patch and a moss carpet can carry a 30 cm cube. Buy small and let the scape fill in.",
      ),
      pt.callout(
        "tip",
        "Soak, then plant",
        "Water the substrate lightly before planting. Damp mix holds a planting hole and reduces the chance of roots being crushed by dry crumbs.",
      ),
      pt.h2("Handle roots gently"),
      pt.p(
        "Tease out tight root balls and remove dead roots. Bury the roots, not the crown. For rosette plants, keep the growing point clearly above the surface. For trailing plants, lay a stem on the substrate and pin it down; it will root along the nodes.",
      ),
      pt.h2("Water in, then wait"),
      pt.p(
        "Mist after planting to settle the substrate around the roots. Do not flood the container. Over the next week, watch which plants show stress and adjust placement before the roots establish.",
      ),
    ],
  }),
  guide({
    id: "moss-carpet",
    title: "How to establish a moss carpet that stays green",
    summary:
      "Moss has no roots. Getting a carpet to establish is about surface contact, humidity and light, not fertiliser. A practical method and the mistakes to avoid.",
    difficulty: "moderate",
    minutes: 45,
    reading: 8,
    prerequisites: ["Fresh moss", "Rainwater or distilled water", "A shallow container or prepared scape"],
    category: "moss-and-ferns",
    tags: ["moss", "high-humidity", "closed-terrarium"],
    plants: ["hypnum-cupressiforme", "dicranum-scoparium", "leucobryum-glaucum"],
    materials: ["sphagnum-moss", "pumice"],
    tools: ["humidity-planner", "lighting-planner"],
    guides: ["humidity-without-mould", "build-closed-terrarium"],
    scapes: ["scape-moss-carpet-study", "scape-fallen-log"],
    sources: ["grower-observation"],
    content: [
      pt.p(
        "Moss is not a small plant. It is a different kind of organism with no roots, no vascular tissue and a direct relationship with the air around it. That changes almost every part of establishment.",
      ),
      pt.h2("Surface contact is everything"),
      pt.p(
        "Moss absorbs water through its leaves and anchors with rhizoids. Press it firmly onto a damp surface so the base stays in contact. Air gaps under a sheet of moss dry out and turn brown.",
      ),
      pt.ol([
        "Dampen the substrate surface.",
        "Break moss into pieces roughly 2â€“5 cm across.",
        "Press each piece down so it sits flush.",
        "Fill gaps with smaller fragments.",
        "Mist gently and cover to hold humidity.",
      ]),
      pt.h2("Water quality matters"),
      pt.p(
        "Hard water leaves mineral deposits on moss and can burn fine tips. Rainwater, distilled water or reverse-osmosis water is safer. If you must use tap water, let it stand overnight and watch for white crusting.",
      ),
      pt.h2("Light: bright but not harsh"),
      pt.p(
        "Most mosses want bright, diffuse light. Direct sun through glass overheats a small container and bleaches the surface. A weak LED for 6â€“8 hours is enough for many temperate species.",
      ),
      pt.callout(
        "caution",
        "Do not fertilise a new carpet",
        "Moss does not need feeding, and excess nutrients feed algae and mould instead. Fix light and humidity before considering any additive.",
      ),
      pt.h2("The first month"),
      pt.p(
        "Keep the container covered and mist lightly every few days. Open it briefly to exchange air. New growth appears at the tips first; a slight brightening is a better sign than a sudden flush of green.",
      ),
      pt.h2("When moss turns brown"),
      pt.p(
        "Trim the brown patches away. Check whether the surface dried out, the light was too strong or the base stayed waterlogged. Replacing moss without changing the condition simply repeats the result.",
      ),
    ],
  }),
  guide({
    id: "paludarium-land-area",
    title: "Building the land area of a paludarium",
    summary:
      "How to create a stable bank that stays moist, drains into the water and does not collapse or cloud the tank.",
    difficulty: "advanced",
    minutes: 180,
    reading: 9,
    prerequisites: [
      "A watertight tank",
      "Lava rock and mesh bags",
      "Bank substrate",
      "Aquarium-safe silicone",
    ],
    category: "build-and-setup",
    tags: ["paludarium", "drainage", "hardscape"],
    plants: ["anubias-barteri-nana", "taxiphyllum-barbieri", "nephrolepis-exaltata"],
    materials: ["lava-rock", "fibreglass-mesh", "driftwood", "aquarium-silicone"],
    tools: ["terrarium-size-calculator", "humidity-planner"],
    guides: ["drainage-layer", "cleanup-crew"],
    scapes: ["scape-river-bank"],
    content: [
      pt.p(
        "The land area of a paludarium has to do three things at once: hold plants, stay wet enough for them and avoid dumping soil into the water. Build the structure first and the planting becomes straightforward.",
      ),
      pt.h2("Design the waterline before the bank"),
      pt.p(
        "Mark the intended water level on the glass. The bank should rise at least 5 cm above it, with a clear slope so the viewer can see both zones. Decide where you will siphon water and place the access point before anything is fixed.",
      ),
      pt.h2("Build the core from rock, not soil"),
      pt.p(
        "Fill mesh bags with lava rock and stack them into the bank shape. This creates a rigid, free-draining core. Soil alone will slump when saturated and can collapse into the water.",
      ),
      pt.ul([
        "Use large bags at the base and smaller ones near the top.",
        "Check stability by pressing firmly before capping.",
        "Leave a channel for water to move toward the filter or siphon point.",
      ]),
      pt.h2("Cap with a bank mix"),
      pt.p(
        "Cover the rock core with fibreglass mesh, then apply a 3â€“5 cm cap of bank substrate. Press it into the mesh so it does not slide. Keep the cap thinner near the waterline, where it is most likely to erode.",
      ),
      pt.h2("Plant immediately"),
      pt.p(
        "Plant ferns and marginal species into the cap while it is still damp. Keep crowns above the surface, and add moss or leaf litter to protect bare soil from splashing.",
      ),
      pt.callout(
        "caution",
        "Watch the first week",
        "New banks sometimes shed soil into the water. Rinse filter floss in the filter and top up the cap rather than adding more soil at the waterline.",
      ),
      pt.h2("Water movement is part of the structure"),
      pt.p(
        "A gentle flow through the bank keeps it from going stagnant. If the water section has no filter, plan for regular partial changes and a small pump to move the surface.",
      ),
    ],
  }),
  guide({
    id: "mount-epiphytes",
    title: "Mounting epiphytes on wood and cork",
    summary:
      "A reliable method for attaching ferns, bromeliads and moss to hardscape without burying rhizomes or rotting the mount.",
    difficulty: "moderate",
    minutes: 60,
    reading: 7,
    prerequisites: ["Cork or driftwood", "Sphagnum moss", "Aquarium-safe gel glue or dark tie", "Small epiphytes"],
    category: "build-and-setup",
    tags: ["epiphytes", "hardscape", "ferns"],
    plants: ["davallia-tyermannii", "platycerium-bifurcatum", "neoregelia-fireball"],
    materials: ["cork-bark", "sphagnum-moss", "cyanoacrylate-gel", "driftwood"],
    tools: ["humidity-planner"],
    guides: ["humidity-without-mould", "planting-terrarium"],
    scapes: ["scape-epiphyte-wall", "scape-cork-cliff"],
    sources: ["grower-observation"],
    content: [
      pt.p(
        "Epiphytes grow on surfaces rather than in soil. The mount is their habitat, and the two most common failures are burying the rhizome and keeping the mount permanently soaked.",
      ),
      pt.h2("Choose the right mount"),
      pt.p(
        "Cork bark is forgiving: light, rot-resistant and easy to pin. Driftwood gives more structure but needs curing. Avoid resinous softwoods and anything treated with preservative.",
      ),
      pt.h2("Prepare a small root pocket"),
      pt.p(
        "Soak a pinch of sphagnum, squeeze it until barely damp, and place it around the roots only. The rhizome, crown and shield fronds must stay exposed. For Davallia, the creeping rhizome should sit on top of the mount.",
      ),
      pt.h2("Attach without crushing"),
      pt.ul([
        "Gel glue: a small dot on the mount, pressed for 15 seconds. Do not glue the rhizome.",
        "Ties: dark, aquarium-safe thread wrapped over the root pocket, not the crown.",
        "Wedging: tuck roots into a natural crack and pack sphagnum around them.",
      ]),
      pt.callout(
        "tip",
        "Mount at the angle it will grow",
        "A fern mounted vertically will grow outward, not upward. Orient the plant as it will sit in the final display before fixing it.",
      ),
      pt.h2("The first month"),
      pt.p(
        "Mist the mount daily for the first two weeks, then reduce to two or three times a week. Mounts dry faster than pots. If the plant looks limp in the morning, it is not getting enough moisture at the root pocket.",
      ),
      pt.h2("Signs of trouble"),
      pt.p(
        "Black, soft roots mean the mount is staying wet. Brown, crispy tips usually mean dry air. Shifting the mount or changing misting frequency solves most problems before they become permanent.",
      ),
    ],
  }),
  guide({
    id: "humidity-without-mould",
    title: "Keeping humidity high without growing mould",
    summary:
      "Humidity and airflow are not opposites. How to hold moisture in a terrarium while keeping the air moving enough to prevent mould and rot.",
    difficulty: "moderate",
    minutes: 40,
    reading: 8,
    prerequisites: ["A hygrometer", "A container with adjustable ventilation"],
    category: "ecology-and-science",
    tags: ["humidity", "mould", "closed-terrarium"],
    materials: ["pumice", "activated-charcoal"],
    tools: ["humidity-planner", "maintenance-planner"],
    guides: ["troubleshoot-terrarium", "moss-carpet"],
    scapes: ["scape-misty-ravine", "scape-night-jungle"],
    content: [
      pt.p(
        "Mould is not caused by humidity alone. It is caused by still, warm, wet conditions with plenty of organic material. You can keep humidity at 90% and still have clean glass if the air moves.",
      ),
      pt.h2("Measure instead of guessing"),
      pt.p(
        "A small digital hygrometer costs very little and removes the guesswork. Place it at plant level, not against the glass. Read it at the same time each day so you compare like with like.",
      ),
      pt.h2("Create a daily cycle"),
      pt.p(
        "Relative humidity should rise overnight as the container cools and fall during the day as plants transpire and the light warms the air. A flat, permanently saturated reading is a warning sign.",
      ),
      pt.table("Condensation patterns", [
        ["Pattern", "Likely meaning", "Action"],
        ["Light film in the morning", "Healthy cycle", "Leave it alone"],
        ["Heavy runoff all day", "Too wet or too warm", "Vent and stop misting"],
        ["No condensation at all", "Too dry or leaking", "Add a little water and check the seal"],
      ]),
      pt.h2("Airflow without drying out"),
      pt.ul([
        "Use a lid with a small vent rather than an open top.",
        "Open the container for ten minutes a day in the first month.",
        "Avoid blowing a fan directly into the container; gentle exchange is enough.",
        "Keep the substrate surface slightly drier than the layer below it.",
      ]),
      pt.callout(
        "caution",
        "Do not seal a wet, warm container completely",
        "A fully sealed jar with saturated substrate and no air exchange is the fastest route to anaerobic rot. Vent it, or reduce the water before closing it.",
      ),
      pt.h2("Remove the food source"),
      pt.p(
        "Mould feeds on dead leaves, uneaten food and fresh organic matter. Remove dead tissue promptly, use leaf litter sparingly in new builds and let a bioactive system mature before adding animals.",
      ),
    ],
  }),
  guide({
    id: "cleanup-crew",
    title: "Springtails and isopods: a realistic cleanup crew",
    summary:
      "What a cleanup crew can and cannot do, how to introduce it, and why a bioactive system still needs maintenance.",
    difficulty: "moderate",
    minutes: 50,
    reading: 8,
    prerequisites: ["A bioactive substrate", "Leaf litter", "A starter culture"],
    category: "ecology-and-science",
    tags: ["bioactive", "pests", "substrate"],
    materials: ["leaf-litter", "coco-coir", "sphagnum-moss"],
    tools: ["maintenance-planner", "substrate-calculator"],
    guides: ["drainage-layer", "troubleshoot-terrarium"],
    scapes: ["scape-fallen-log", "scape-epiphyte-wall"],
    sources: ["grower-observation"],
    content: [
      pt.p(
        "A cleanup crew is not a self-cleaning button. Springtails and isopods process waste and mould, but they need moisture, food and a functioning substrate. If those are wrong, the crew dies and the waste stays.",
      ),
      pt.h2("What each group does"),
      pt.table("Cleanup crew roles", [
        ["Organism", "Eats", "Needs", "Watch for"],
        ["Springtails", "Mould, algae, fine detritus", "Constant moisture", "Population crashes in dry substrate"],
        ["Isopods", "Leaf litter, larger waste", "Damp retreat, leaf litter", "Plant damage if underfed"],
        ["Microfauna", "Bacteria, fungi, fine organics", "Stable moisture and oxygen", "Sour, anaerobic substrate"],
      ]),
      pt.h2("Introduce slowly"),
      pt.p(
        "Add springtails first and give them two weeks to establish. They are small and easy to lose in a large tank, so start with a visible culture and place it near the dampest part of the substrate. Add isopods once leaf litter is breaking down.",
      ),
      pt.h2("Feed the system, not the animals"),
      pt.p(
        "Leaf litter is the main food source. A small amount of vegetable matter can supplement it, but uneaten food moulds. In a planted tank, dead leaves and detritus are usually enough.",
      ),
      pt.callout(
        "note",
        "Closed terraria and cleanup crews",
        "Springtails can work in a sealed terrarium, but only if the substrate is not waterlogged. Isopods need more space and airflow than a small jar provides.",
      ),
      pt.h2("What still needs doing"),
      pt.ul([
        "Siphoning standing water from the drainage layer",
        "Replacing exhausted leaf litter",
        "Removing dead plants and mould outbreaks",
        "Monitoring population explosions or crashes",
      ]),
      pt.p(
        "A healthy crew is visible but not overwhelming. If isopods are swarming the surface in daylight, they are hungry or the substrate is too wet.",
      ),
    ],
  }),
  guide({
    id: "troubleshoot-terrarium",
    title: "A 10-minute terrarium troubleshooting routine",
    summary:
      "A repeatable check that catches most problems early: smell, condensation, substrate depth, leaf undersides, growth pattern and water level.",
    difficulty: "easy",
    minutes: 10,
    reading: 7,
    prerequisites: ["A terrarium that has been running for at least two weeks"],
    category: "troubleshooting",
    tags: ["mould", "pests", "lighting", "drainage"],
    tools: ["maintenance-planner", "humidity-planner"],
    guides: ["humidity-without-mould", "maintain-terrarium"],
    scapes: ["scape-misty-ravine"],
    content: [
      pt.p(
        "Most terrarium problems announce themselves weeks before the plant dies. A short, consistent inspection catches them while the fix is still simple.",
      ),
      pt.h2("Minute 1â€“2: smell and sound"),
      pt.p(
        "Open the lid and smell. Fresh, earthy and slightly mossy is normal. Sour, sewage-like or strongly fungal means the substrate is anaerobic. Listen for a faint buzzing of fungus gnats around the glass.",
      ),
      pt.h2("Minute 3â€“4: glass and condensation"),
      pt.p(
        "Check where condensation sits. A light morning film is fine. Water running down the glass all day, or a permanent fog that never clears, means the system is too wet or too warm.",
      ),
      pt.h2("Minute 5â€“6: substrate and drainage"),
      pt.p(
        "Look at the drainage layer. If water is visible above the stone, stop watering and increase airflow. Check that the substrate has not slumped or pulled away from the glass.",
      ),
      pt.h2("Minute 7â€“8: leaves, top and bottom"),
      pt.p(
        "Turn a few leaves over. Fine stippling and webbing suggest mites. Sticky residue suggests aphids or scale. Yellowing lower leaves can be normal; yellowing new growth is not.",
      ),
      pt.h2("Minute 9â€“10: growth pattern"),
      pt.p(
        "Look at the newest growth. Long internodes, small pale leaves and stems leaning toward the light mean the plant needs more light or pruning. Dense, compact growth means the position is right.",
      ),
      pt.callout(
        "tip",
        "Write it down",
        "A two-line note after each check â€” date, humidity, what changed â€” is more useful than memory when a problem develops slowly.",
      ),
      pt.h2("When to intervene"),
      pt.p(
        "Change one variable at a time. If you vent, reduce misting and move the container at once, you will not know which change helped. Small, recorded adjustments are faster in the long run.",
      ),
    ],
  }),
  guide({
    id: "choose-plants",
    title: "How to choose plants that will actually thrive together",
    summary:
      "Light, humidity, airflow and growth rate decide whether a plant list works. A framework for building a compatible planting instead of a collection.",
    difficulty: "easy",
    minutes: 40,
    reading: 8,
    prerequisites: ["A container and its location", "A rough plant list"],
    category: "plant-care",
    tags: ["beginner", "lighting", "humidity", "closed-terrarium"],
    plants: ["ficus-pumila", "fittonia-albivenis", "peperomia-caperata", "nephrolepis-exaltata"],
    tools: ["plant-compatibility", "lighting-planner"],
    guides: ["planting-terrarium", "build-closed-terrarium"],
    scapes: ["scape-night-jungle", "scape-misty-ravine"],
    content: [
      pt.p(
        "A plant list is not a planting plan. The plants have to agree on light, moisture, temperature and airflow, and they have to grow at compatible speeds. Otherwise one species wins and the rest decline.",
      ),
      pt.h2("Start with the environment, not the plant"),
      pt.p(
        "A sealed jar in a bright room and an open bowl on a dark shelf are different habitats. Decide which one you have, then filter species by light and humidity. The compatibility checker is a starting point, not a verdict.",
      ),
      pt.h2("Match growth rates"),
      pt.ul([
        "A fast vine will shade a slow rosette within a season.",
        "One vigorous fern can fill a small container on its own.",
        "Slow growers are easier to keep in scale.",
        "Plan to prune, not to replant.",
      ]),
      pt.h2("Leave room for airflow"),
      pt.p(
        "Crowded foliage traps moisture and reduces air movement. A planting that looks full on day one will be a solid mass in three months. Space plants so air can move between them.",
      ),
      pt.h2("Avoid mixing incompatible moisture needs"),
      pt.p(
        "Succulents and ferns do not belong in the same closed container. Neither do bog carnivores and tropical aroids. If you want both, build two displays rather than compromising both.",
      ),
      pt.callout(
        "caution",
        "Toxicity data is often incomplete",
        "A plant not listed as toxic is not automatically safe. If pets or children have access, verify each species with a reliable source and keep unknowns out of reach.",
      ),
      pt.h2("A simple compatibility test"),
      pt.ol([
        "List the light level of the location.",
        "List the humidity the container will hold.",
        "Check each plant against both.",
        "Remove anything more than one step outside the range.",
        "Check mature size against the container.",
      ]),
      pt.p(
        "If two plants disagree on one variable, the display will drift toward one of them. Choose plants that agree on the basics and use hardscape for contrast instead.",
      ),
    ],
  }),
  guide({
    id: "maintain-terrarium",
    title: "A realistic terrarium maintenance routine",
    summary:
      "What to do weekly, monthly and seasonally â€” and what to leave alone. Maintenance is mostly observation, not intervention.",
    difficulty: "easy",
    minutes: 30,
    reading: 7,
    prerequisites: ["An established terrarium", "Clean scissors", "A spray bottle"],
    category: "plant-care",
    tags: ["beginner", "mould", "lighting"],
    tools: ["maintenance-planner", "humidity-planner"],
    guides: ["troubleshoot-terrarium", "humidity-without-mould"],
    scapes: ["scape-misty-ravine", "scape-night-jungle"],
    content: [
      pt.p(
        "Terrarium maintenance is closer to gardening than to cleaning. The goal is to keep the system in balance, not to reset it every week. Most containers need less attention than their owners give them.",
      ),
      pt.h2("Weekly: look, don't fuss"),
      pt.ul([
        "Check condensation and smell the air.",
        "Remove dead leaves and any visible mould.",
        "Wipe the front glass if it is obstructing the view.",
        "Turn the container a quarter turn for even light.",
      ]),
      pt.h2("Monthly: shape and adjust"),
      pt.ul([
        "Trim plants away from the glass and lid.",
        "Thin groundcover that is smothering slower plants.",
        "Check the drainage layer for standing water.",
        "Clean dust from the light and lid.",
      ]),
      pt.h2("Seasonally: reset the details"),
      pt.p(
        "Replace exhausted leaf litter, top up substrate that has settled, and check for salt crusting around the drainage line. In winter, reduce watering as light and growth slow.",
      ),
      pt.callout(
        "note",
        "Watering is a check, not a calendar event",
        "A sealed container may need water monthly; an open one may need it twice a week. Use the substrate and condensation as your guide.",
      ),
      pt.h2("When to rebuild"),
      pt.p(
        "If the substrate is sour, the drainage layer is permanently full or the hardscape has collapsed, rebuilding is more honest than patching. Save healthy plants, discard the old mix and fix the structure that failed.",
      ),
      pt.h2("Keep a simple log"),
      pt.p(
        "A note of the date, a humidity reading and one observation per week is enough. Patterns emerge quickly, and patterns are what tell you whether the system is stable.",
      ),
    ],
  }),
];
