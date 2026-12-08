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
      "A practical walk-through of a sealed tropical build: drainage, substrate, hardscape, planting and the first two weeks of settling. A step-by-step guide.",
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
      pt.h2("A materials list before you start"),
      pt.ul([
        "A clear container with a lid you can vent.",
        "Rinsed pumice or lava rock for drainage.",
        "Fibreglass mesh cut slightly wider than the container.",
        "A free-draining mix with bark, coir and pumice.",
        "Long tweezers, a spray bottle and a soft cloth.",
      ]),
      pt.p(
        "Lay the materials out before you open the plants. Planting is the shortest part of the build; the preparation is what decides whether the layers stay level and the roots sit at the right height.",
      ),
      pt.h2("A note on the first watering"),
      pt.p(
        "Water lightly after planting and let the substrate settle. Do not flood the container to “settle” the mix; a wet base is harder to correct than a dry surface. If the substrate sinks, add a thin layer rather than pushing the plants deeper.",
      ),
      pt.h2("A note on the lid"),
      pt.p(
        "A lid that seals too tightly holds condensation and still air. A lid with a small vent or a gap is easier to balance. If the glass stays fogged all day in the first week, prop the lid open for an hour and check the substrate before closing it again.",
      ),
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
      pt.h2("Measure usable volume, not gross volume"),
      pt.p(
        "A 30 × 30 × 30 cm cube holds 27 litres, but that is not the space your plants get. Subtract the drainage layer, the substrate and the clear gap below the lid. A realistic usable volume is often half the gross figure, and that changes how many plants fit.",
      ),
      pt.p(
        "Work it out before you buy: internal width × depth × the height above the substrate line. If the container is round, use the internal diameter and treat the result as an estimate. The size calculator does this for you and reports the result in litres and gallons.",
      ),
      pt.h2("Container by plant group"),
      pt.table("A practical match", [
        ["Plant group", "Best container", "Why"],
        ["Moss and small ferns", "Wide, shallow, lidded", "Humidity with accessible surface"],
        ["Tropical foliage", "Wide jar or front-opening tank", "Room to grow and prune"],
        ["Succulents", "Open bowl or trough", "Airflow and rapid drying"],
        ["Bromeliads", "Open or semi-open", "Air around the crown"],
        ["Paludarium plants", "Front-opening tank", "Water section and access"],
      ]),
      pt.h2("Lid and ventilation options"),
      pt.p(
        "A lid is a control, not a seal. A glass lid with a small gap, a mesh panel or a propped-open cover all let you tune humidity. Avoid airtight lids on wet substrate, and avoid wide-open tops on plants that need humidity. The best lid is one you can adjust without dismantling the scape.",
      ),
      pt.h2("Weight, light and where it lives"),
      pt.p(
        "A filled 30 cm glass cube can weigh more than 15 kg. Check the shelf, the bracket and the surface before you fill it. Glass also focuses heat: a bowl on a sunny sill can reach temperatures that cook moss within an hour. Decide the location first, then choose a container that suits the light there.",
      ),
      pt.h2("A container you can actually maintain"),
      pt.p(
        "The best container is the one you can reach into. A wide opening lets you plant, wipe the glass, remove dead leaves and prune. A narrow neck turns every task into a tool problem. If you cannot reach the back corner, you will not maintain it.",
      ),
      pt.p(
        "Check the lid, too. A lid that needs two hands to remove makes daily venting a chore. A lid that sits loosely is easier to adjust but may not hold humidity. Choose a lid you can open with one hand while holding the container.",
      ),
      pt.h2("A note on weight and lids"),
      pt.p(
        "A filled glass container is heavy. A lid adds weight at the top and makes the container more top-heavy. If the shelf is thin or the base is small, choose a lighter container or a lighter lid.",
      ),
      pt.h2("A note on the base"),
      pt.p(
        "A stable base matters more than a decorative shape. A round bottle needs a stand; a tall jar can tip when full. Check that the base is flat and wide enough for the weight, and put a tray underneath to protect the furniture.",
      ),
      pt.h2("A note on display position"),
      pt.p(
        "Decide where the container will live before you buy it. A bright shelf, a dim corner and a windowsill are different habitats. If the position is dim, plan for a lamp; if it is bright and hot, plan for a vented lid or a lighter plant list.",
      ),
      pt.h2("Common questions"),
      pt.h3("Is a fish tank suitable for a terrarium?"),
      pt.p(
        "Yes, especially a front-opening tank with a mesh lid. It gives you access, depth and a large planting footprint. The main drawback is weight and the space it takes up.",
      ),
      pt.h3("Can I use a food jar?"),
      pt.p(
        "Yes, if the opening is wide enough to plant through and the lid can be vented. A narrow-neck jar is a display vessel, not a beginner project. Clean it thoroughly and check that the glass is not stressed or chipped.",
      ),
      pt.h3("Does the container need drainage holes?"),
      pt.p(
        "Not for a decorative terrarium, but it does need a drainage layer. Holes would let water out, but they also let substrate wash out and make a mess. Most terrariums rely on a false bottom instead.",
      ),
      pt.h2("The next useful step"),
      pt.p(
        "Once you have the dimensions, open the size calculator and the substrate calculator together. That gives you the usable volume and the mix quantity before you buy anything.",
      ),
    ],
  }),
  guide({
    id: "drainage-layer",
    title: "Drainage layers and false bottoms explained",
    summary:
      "What a drainage layer actually does, how deep it should be, and why a false bottom is not a fix for a waterlogged substrate. A practical build guide.",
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
      pt.h2("Building the layer in six steps"),
      pt.ol([
        "Rinse the aggregate until the runoff is clear.",
        "Add 2–4 cm and level it without compacting.",
        "Cut mesh slightly wider than the container.",
        "Lay the mesh across the whole surface and up the walls.",
        "Add substrate in two passes and firm it gently.",
        "Check that the mesh is still covered before planting.",
      ]),
      pt.p(
        "The mesh is not optional. Without it, fine substrate particles migrate down and fill the gaps between the stones, which is exactly the air space the layer depends on. A single torn corner is enough to start the process.",
      ),
      pt.h2("How to tell it is working"),
      pt.ul([
        "No standing water above the stone after watering.",
        "The substrate stays crumbly at depth, not slurry.",
        "No sour smell when the container is opened.",
        "The water line, if visible, drops between waterings.",
        "No white mineral crust creeping up the glass.",
      ]),
      pt.h2("If the reservoir is already full"),
      pt.p(
        "A full reservoir does not drain by itself in a sealed container. Stop watering, increase airflow and give the surface a chance to dry. If the level does not drop within a week, the substrate is wicking water back up or the layer is blocked.",
      ),
      pt.ol([
        "Stop all watering immediately.",
        "Vent the container and wipe condensation.",
        "Check whether the substrate is saturated above the mesh.",
        "If there is an access point, siphon the reservoir.",
        "If not, plan a rebuild; do not add more stone on top.",
      ]),
      pt.h2("False bottoms, in more detail"),
      pt.p(
        "A false bottom raises the substrate above a larger reservoir, usually with egg crate, stacked rock or a purpose-made grid. It is worth the complexity in a paludarium or a bioactive tank where you need to siphon water and support a deep bank. In a small decorative jar it usually takes more space than it gives back.",
      ),
      pt.p(
        "If you build one, plan the access first. A false bottom with no siphon point becomes a stagnant sump. Cover the grid with mesh, support it so it does not flex under the substrate weight, and keep the water level below the substrate.",
      ),
      pt.h2("A note on aggregate size"),
      pt.p(
        "Aim for pieces roughly 3–8 mm across. Dust and fines wash down and block the mesh; very large pieces leave so much air space that the substrate above drains too quickly. Rinse the aggregate until the runoff is clear and discard the muddy water.",
      ),
      pt.h2("A money-saving alternative"),
      pt.p(
        "Coarse aquarium gravel or rinsed landscape grit can replace pumice at a lower cost. Avoid limestone or shell grit in a soft-water paludarium; it can raise hardness. For a small decorative terrarium, the cheapest inert aggregate is usually enough.",
      ),
      pt.h2("A note on the first water"),
      pt.p(
        "Water slowly after planting and watch the drainage layer. If water appears above the stone and stays there, the substrate is saturated or the layer is blocked. Stop watering and let the surface dry before adding more.",
      ),
      pt.h2("Common questions"),
      pt.h3("Can I use gravel from the garden?"),
      pt.p(
        "Rinse it thoroughly and check that it is inert. Limestone and some gravels raise pH and hardness, which matters in a paludarium. Cheap aquarium gravel or pumice is more predictable.",
      ),
      pt.h3("How deep should the drainage layer be in a shallow dish?"),
      pt.p(
        "One to two centimetres is enough. A deep layer in a shallow container leaves almost no root space and can hold water against the substrate.",
      ),
      pt.h3("Do I need a drainage layer in a closed terrarium?"),
      pt.p(
        "Yes, especially in a closed one. The layer buffers excess water and gives you a visible warning. Without it, a wet substrate has nowhere to drain and the root zone stays saturated.",
      ),
      pt.h2("The next useful step"),
      pt.p(
        "Use the substrate calculator to work out how much aggregate and mix you need for the actual container. Buying by eye is how people end up with a layer that is too deep or too shallow.",
      ),
    ],
  }),
  guide({
    id: "planting-terrarium",
    title: "Planting a terrarium without overcrowding it",
    summary:
      "How to place plants so they have room to grow, keep the glass clear and still look full on day one. Includes a planting order that works and aftercare.",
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
      pt.h2("A planting plan for a 30 cm cube"),
      pt.p(
        "A simple plan beats an improvised one. For a 30 cm cube, aim for one structural plant, two or three mid-size plants, a groundcover and moss. That is enough to look full without crowding, and it leaves room for growth.",
      ),
      pt.table("A workable plant budget", [
        ["Role", "Number", "Space", "Example"],
        ["Structure", "1", "Back or side", "Ficus pumila on wood"],
        ["Mid-layer", "2–3", "Middle third", "Peperomia, small fern"],
        ["Accent", "1", "Front third", "Fittonia colour patch"],
        ["Groundcover", "1 species", "Open floor", "Moss or Selaginella"],
      ]),
      pt.h2("Working with small divisions"),
      pt.p(
        "Terrarium plants are usually sold in pots that are far too big for the container. Divide them before planting: tease the root ball apart, keep a section with several stems and healthy roots, and return the rest to a pot. A division with two or three stems establishes faster than a single struggling cutting and looks less sparse.",
      ),
      pt.p(
        "Trim long roots to fit the planting hole rather than cramming them into a ball. Roots that circle the hole will keep circling. Spread them out and firm the substrate around them, not on top of the crown.",
      ),
      pt.h2("Positioning for light"),
      pt.p(
        "The tallest plant should not sit directly under the lid if the light comes from above; it will shade everything behind it. Put height at the back or the side, and keep the centre lower so light reaches the floor. Turn the container after planting to check the view from the room, not just from your working angle.",
      ),
      pt.callout(
        "tip",
        "Plant against the hardscape",
        "A plant tucked against wood or stone looks established immediately. A plant standing alone in the middle of bare substrate looks newly bought.",
      ),
      pt.h2("The first 14 days"),
      pt.table("Aftercare", [
        ["When", "What to do", "What to watch"],
        ["Day 1", "Mist lightly, close or vent the lid", "Leaves wilting or substrate settling"],
        ["Day 2–3", "Leave it alone", "Condensation clearing during the day"],
        ["Day 4–7", "Open the lid briefly", "Mould on dead leaves or exposed soil"],
        ["Week 2", "Check moisture at depth", "New growth or persistent wilting"],
      ]),
      pt.p(
        "Do not fertilise a new planting. The substrate has enough nutrients, and excess feeds algae and mould. Wait until the plants have been growing for several months before considering a very dilute feed.",
      ),
      pt.h2("A note on plant order and light"),
      pt.p(
        "Plant the tallest plant first, at the back or side, then the mid-layer, then the groundcover. This order keeps the tallest foliage from blocking the light while you work and prevents you from reaching over a finished carpet.",
      ),
      pt.p(
        "After planting, turn the container and look at it from the room, not just from your working angle. A scape that looks balanced from above can look flat from the front. Adjust the tallest plant before the roots settle.",
      ),
      pt.h2("What to do with leftovers"),
      pt.p(
        "Keep divisions of the plants you trimmed in small pots or a propagation tray. A spare Fittonia or fern is useful if a planting fails, and it avoids buying a whole new plant for one gap.",
      ),
      pt.h2("A note on root position"),
      pt.p(
        "Spread the roots in the planting hole rather than cramming them into a ball. Roots that circle the hole keep circling. Firm the substrate around the roots, not over the crown, and keep the plant at the same height it was in the pot.",
      ),
      pt.h2("A note on watering in"),
      pt.p(
        "Mist lightly after planting to settle the mix, then wait. A flooded new build compacts before the roots establish. If the substrate sinks around a plant, add a thin layer rather than pushing the plant deeper.",
      ),
      pt.h2("A note on overcrowding"),
      pt.p(
        "A newly planted terrarium should look slightly empty. Everything you plant will grow, and the space between plants is what allows light, air and maintenance access later. If the scape looks full on day one, it will be a solid mass by month three.",
      ),
      pt.h2("Common questions"),
      pt.h3("Can I plant through a narrow neck?"),
      pt.p(
        "Yes, with long tweezers and a funnel or a rolled paper tube for substrate. Plant the back first, work forward and keep the glass clean as you go. Narrow-neck planting is slow; plan for twice the time you expect.",
      ),
      pt.h3("Should I wash the roots?"),
      pt.p(
        "Remove most of the nursery soil, especially if it is dense or contains fertiliser granules. A gentle rinse helps, but do not strip the roots bare or leave them soaking in water.",
      ),
      pt.h3("Why are my plants dying after planting?"),
      pt.p(
        "Usually because the substrate is too wet, the crown is buried or the roots were crushed into a dry hole. Check the crown first, then the moisture at depth. Most new plantings recover if the cause is corrected within a week.",
      ),
      pt.h2("The next useful step"),
      pt.p(
        "Run your plant list through the compatibility checker before you start. It is much easier to swap a plant on paper than to dig one out of a planted scape.",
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
      pt.diagram(
        "moss-contact",
        "Contact is what keeps moss alive",
        "Moss takes water through its surface. A loose piece traps air underneath and dries from below, however often you mist the top.",
      ),
      pt.h2("The slurry method, honestly"),
      pt.p(
        "Blending moss with water and painting it onto a surface is popular, and it can work on a rough, consistently humid surface. It is less reliable in a terrarium. The slurry often dries before it establishes, and the blender damages the fragments. Pressing intact pieces gives better contact and a faster result.",
      ),
      pt.p(
        "If you do use a slurry, keep it thick, apply it to a damp rough surface, and cover the container for two weeks. Do not use dairy, sugar or beer as an additive. They feed mould, not moss.",
      ),
      pt.h2("Match the moss to the job"),
      pt.table("Carpet, mound or wall", [
        ["Job", "Best habit", "Examples", "Establishment"],
        ["Flat carpet", "Creeping", "Hypnum, Thuidium", "Press into full contact"],
        ["Cushion", "Clumping", "Leucobryum, Dicranum", "Plant as a plug, keep shape"],
        ["Vertical wall", "Adhesive or trailing", "Taxiphyllum, Vesicularia", "Tie or glue lightly"],
        ["Bog edge", "Spongy", "Sphagnum", "Keep saturated, not dry"],
      ]),
      pt.h2("A four-week timeline"),
      pt.table("What to expect", [
        ["Week", "What happens", "What to do"],
        ["1", "Moss looks dull and slightly loose", "Keep covered, mist lightly"],
        ["2", "Tips brighten; some browning at edges", "Open the lid briefly each day"],
        ["3", "New growth appears at the tips", "Normal ventilation, no fertiliser"],
        ["4", "Patches knit together", "Trim brown edges, judge the light"],
      ]),
      pt.p(
        "A carpet that looks unchanged after four weeks is usually too dry or too dark. A carpet that turns brown in the centre is usually sitting on a wet, airless layer. Lift a corner and smell the substrate before adding more water.",
      ),
      pt.h2("A note on moss selection"),
      pt.p(
        "Match the moss to the position. Hypnum and Thuidium make flat carpets; Leucobryum and Dicranum make cushions; Taxiphyllum and Vesicularia suit vertical surfaces. A cushion species pressed flat will leave gaps, and a carpet species mounded will flatten over time.",
      ),
      pt.h2("A note on humidity and airflow"),
      pt.p(
        "A new carpet needs high humidity and some air exchange. Cover the container for two weeks, opening the lid briefly every second day. A permanently sealed jar holds humidity but also still air, which invites mould and algae.",
      ),
      pt.h2("After a failed carpet"),
      pt.p(
        "If the carpet browns, check contact, light and water before replacing it. Replacing moss without changing the condition repeats the result. If the base smells sour, rebuild the base rather than adding more moss on top.",
      ),
      pt.h2("A note on light and temperature"),
      pt.p(
        "Most mosses want bright, diffuse light and cool conditions. A warm sealed jar under a bright lamp browns the tips while algae takes the glass. Watch the colour: pale, tight tips mean too much light; dark, leggy growth means too little.",
      ),
      pt.h2("A note on water quality"),
      pt.p(
        "Hard water leaves mineral deposits on moss and can burn fine tips. Rainwater, distilled water or reverse-osmosis water is safer. If you must use tap water, let it stand overnight and watch for white crusting.",
      ),
      pt.h2("A note on mould"),
      pt.p(
        "A new carpet on fresh organic matter often grows a little surface mould. Remove it, vent the container and let the surface dry back. A spreading mat means the air is too still or the base is too wet.",
      ),
      pt.h2("A note on patching"),
      pt.p(
        "Patch a thin carpet with small fragments rather than large sheets. Fragments settle into the surface and knit faster. A large sheet laid over a gap traps air underneath and dries from below.",
      ),
      pt.h2("Common questions"),
      pt.h3("Can I use moss from the garden?"),
      pt.p(
        "You can, but rinse it, inspect it for pests and keep it separate for a few weeks. Wild moss often carries weed seeds and a species that will not adapt to indoor warmth. Cultivated moss is more predictable.",
      ),
      pt.h3("Why does the carpet lift at the edges?"),
      pt.p(
        "Contact was lost as the substrate dried or the moss was never pressed down. Re-wet the surface, press the edge back down and add a few small fragments across the seam.",
      ),
      pt.h3("How long does a moss carpet last?"),
      pt.p(
        "With stable humidity and moderate light, a carpet can last for years, thinning and filling in slowly. In a warm, bright, dry container it may brown within months. The conditions decide the lifespan more than the species.",
      ),
      pt.h2("The next useful step"),
      pt.p(
        "If the carpet keeps failing, check the light and humidity before replacing the moss. The lighting planner and humidity planner will tell you whether the room or the enclosure is the limiting factor.",
      ),
    ],
  }),
  guide({
    id: "paludarium-land-area",
    title: "Building the land area of a paludarium",
    summary:
      "How to create a stable bank that stays moist, drains into the water and does not collapse or cloud the tank. A step-by-step guide to the land area.",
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
      pt.diagram(
        "paludarium-bank",
        "A bank built from rock, not soil",
        "Mesh bags of lava rock form a rigid core. A mesh separation and a shallow cap go on top, and the waterline stays below the cap.",
      ),
      pt.h2("Choose the bank angle"),
      pt.p(
        "A bank that rises too steeply sheds its cap into the water. A bank that is too shallow leaves no room for planting. Aim for roughly 30–45 degrees, with a small shelf near the waterline for marginal plants and a steeper section above it for ferns.",
      ),
      pt.p(
        "Build the shelf first. It gives you a stable place to plant, a break for the eye and a natural transition between water and land. Without a shelf, the bank becomes a single slope that looks like a pile of soil.",
      ),
      pt.h2("Drainage behind the wall"),
      pt.p(
        "Water will move through the bank whether you plan for it or not. Give it a path. Leave a channel through the rock core toward the filter or siphon point, and keep the cap thinner near the waterline so it does not dam the flow.",
      ),
      pt.ul([
        "Keep the rock core open, not sealed with soil.",
        "Leave a low point where water can collect and be removed.",
        "Do not bury the filter intake in the bank.",
        "Check that water can move from the back of the bank to the front.",
      ]),
      pt.h2("Planting sequence"),
      pt.ol([
        "Plant marginal species at the shelf, with crowns above the waterline.",
        "Add ferns into the mid-bank, angled outward.",
        "Press moss into the cap, especially where splash erosion is likely.",
        "Place epiphytes on the upper hardscape, not in the wet cap.",
        "Add leaf litter sparingly to break the impact of misting.",
      ]),
      pt.p(
        "Plant while the cap is still damp. Roots establish faster in a moist, firm bank than in a dry one that is watered afterwards. Keep the crowns clear and firm the cap around the roots, not over them.",
      ),
      pt.h2("The first month"),
      pt.table("What to check", [
        ["Week", "Check", "Action if wrong"],
        ["1", "Soil shedding into the water", "Top up the cap, add moss, rinse filter floss"],
        ["2", "Water clarity and smell", "Partial water change, check flow"],
        ["3", "Plant establishment", "Replace failures, adjust light"],
        ["4", "Algae on the waterline", "Reduce light, increase circulation"],
      ]),
      pt.callout(
        "caution",
        "Do not top up with soil at the waterline",
        "Adding more soil where the bank meets the water usually makes the erosion worse. Fix the slope, add moss or rock, and keep the cap thin at the edge.",
      ),
      pt.h2("A note on the filter and siphon"),
      pt.p(
        "The filter and siphon point are part of the bank design, not an afterthought. Leave a removable stone or a gap in the hardscape so you can reach the intake. If the filter is buried, cleaning it means dismantling the bank.",
      ),
      pt.h2("A note on the first planting"),
      pt.p(
        "Plant the shelf first, then the mid-bank, then the upper hardscape. Keep the crowns above the waterline and the roots in damp, not saturated, mix. A plant pressed into the waterline will rot before it establishes.",
      ),
      pt.h2("A note on water level"),
      pt.p(
        "Mark the intended water level before you build the bank. The bank cap should sit above the line and the filter intake below it. A line that swings widely is harder to keep looking natural and can expose the pump.",
      ),
      pt.h2("A note on erosion"),
      pt.p(
        "New banks shed soil into the water. Keep the cap coarse and thin near the waterline, press moss into the slope and rinse the filter floss when the water clouds. Do not add more soil at the waterline; fix the slope.",
      ),
      pt.h2("A note on the bank mix"),
      pt.p(
        "Use a coarse bank mix over the rock core, not fine compost. A fine mix washes into the water and compacts around the roots. Press it into the mesh and keep the cap thinner near the waterline.",
      ),
      pt.h2("Common questions"),
      pt.h3("Can I use potting soil for the bank?"),
      pt.p(
        "Not on its own. It slumps when saturated and clouds the water. Use a coarse bank mix over a rock core, or a purpose-made bioactive mix that holds structure.",
      ),
      pt.h3("How do I stop the bank from going stagnant?"),
      pt.p(
        "Keep water moving through the core and avoid sealing the surface. A bank with no drainage path becomes a wet, airless mass. The channel and the open rock core are what keep it alive.",
      ),
      pt.h3("Do I need a filter in the land area?"),
      pt.p(
        "The filter belongs in the water section, but the bank needs to drain toward it. Plan the flow so water moves from the land, through the water section and back. A filter hidden behind the bank still needs access for cleaning.",
      ),
      pt.h2("The next useful step"),
      pt.p(
        "Read the paludarium planning article before you build. It covers sight lines, water volume and hardscape placement, which are easier to decide before the bank is fixed.",
      ),
    ],
  }),
  guide({
    id: "mount-epiphytes",
    title: "Mounting epiphytes on wood and cork",
    summary:
      "A reliable method for attaching ferns, bromeliads and moss to hardscape without burying rhizomes or rotting the mount. Includes mount and watering notes.",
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
      pt.diagram(
        "epiphyte-mount",
        "Mount the roots, expose the rhizome",
        "Sphagnum holds moisture around the roots. The rhizome, crown and shield fronds stay above it, or the mount becomes a rot pocket.",
      ),
      pt.h2("Which epiphytes suit a terrarium"),
      pt.table("Common choices", [
        ["Plant", "Mount", "Moisture", "Watch for"],
        ["Davallia (rabbit's foot fern)", "Cork or wood", "Barely damp roots", "Burying the creeping rhizome"],
        ["Platycerium (staghorn fern)", "Large cork slab", "Damp root ball, dry shield", "Water sitting in the shield"],
        ["Neoregelia", "Wood or rock crevice", "Humid air, brief wet", "Water standing in the cup"],
        ["Small Anubias", "Stone or wood in water", "Submerged roots", "Dry rhizome above water"],
        ["Java moss", "Any rough surface", "Constant humidity", "Loose contact and drying"],
      ]),
      pt.h2("A cork mount in six steps"),
      pt.ol([
        "Soak the cork and let it drain; dry cork pulls water from the roots.",
        "Mark the spot where the plant will sit, above the base.",
        "Wrap a small pinch of damp sphagnum around the roots only.",
        "Hold the plant so the rhizome rests on top of the moss.",
        "Tie with dark thread over the root pocket, or use one small dot of gel glue away from the rhizome.",
        "Mist, wait a week, then trim the tie if the roots have gripped.",
      ]),
      pt.p(
        "Do not wrap the rhizome in sphagnum. It is a stem, not a root, and it needs air. The same applies to the crown of a fern and the shield fronds of a staghorn: keep them clear of the wet pocket.",
      ),
      pt.h2("Watering a mount, not a pot"),
      pt.p(
        "A mount dries much faster than a pot. In the first two weeks, mist the root pocket daily and the foliage lightly. After that, judge by weight and appearance: a dry mount feels light and the moss crisps at the edges. Soak the whole mount for a minute when it is dry, then let it drain face-down.",
      ),
      pt.h2("When a mount fails"),
      pt.table("Symptom and fix", [
        ["Symptom", "Likely cause", "Action"],
        ["Black, soft roots", "Pocket stayed soaked", "Reduce misting, improve airflow"],
        ["Crispy tips, tight fronds", "Dry air or dry pocket", "Soak the mount, raise humidity"],
        ["Rhizome shrivelled", "Buried or kept wet", "Remount with the rhizome exposed"],
        ["Plant loose after a month", "Roots never gripped", "Re-tie with fresh sphagnum"],
        ["Mould on the cork", "Organic matter and still air", "Brush it off, increase airflow, remove debris"],
      ]),
      pt.h2("A note on mount orientation"),
      pt.p(
        "Mount the plant in the orientation it will grow. A fern mounted vertically grows outward, not upward. Hold the plant against the mount and look at it from the viewing side before you tie it. A small change in angle makes a large difference later.",
      ),
      pt.h2("A note on moss and humidity"),
      pt.p(
        "A thin sphagnum pocket holds moisture around the roots without burying the rhizome. Keep the moss damp, not dripping, and leave the crown exposed. In a closed container, the mount may stay wet for too long; in an open room, it may dry too fast.",
      ),
      pt.h2("Removing a failed mount"),
      pt.p(
        "If the roots have rotted, cut away the soft tissue, remount the healthy section with fresh sphagnum and reduce the misting. Do not reuse the old moss pocket; it holds the conditions that caused the failure.",
      ),
      pt.h2("A note on watering"),
      pt.p(
        "A mount dries faster than a pot. Mist the root pocket daily for the first two weeks, then reduce to two or three times a week. Soak the whole mount when it is dry, then let it drain face-down before returning it.",
      ),
      pt.h2("A note on the first month"),
      pt.p(
        "Do not judge the mount in the first week. The plant is recovering from being tied and the roots have not gripped. Look for new growth after a month; if the rhizome is still firm and the leaves are not crisping, the mount is working.",
      ),
      pt.h2("A note on the mount material"),
      pt.p(
        "Cork is forgiving and rot-resistant; driftwood gives more structure but needs curing. Avoid resinous softwoods and treated timber. If the mount is absorbent, it may stay wet against the roots; if it is smooth, the roots may not grip.",
      ),
      pt.h2("Common questions"),
      pt.h3("Can I use hot glue?"),
      pt.p(
        "No. Hot glue damages tissue and does not bond well to damp wood. Use aquarium-safe cyanoacrylate gel, a dark tie, or wedge the roots into a natural crack.",
      ),
      pt.h3("How do I water a mount without soaking the terrarium?"),
      pt.p(
        "Take the mount out, soak it in a bowl, let it drain face-down, then return it. In a sealed terrarium, mist the pocket and avoid spraying the surrounding substrate.",
      ),
      pt.h3("Will the roots eventually attach?"),
      pt.p(
        "Usually, if the mount stays humid and the plant is healthy. Roots and rhizoids grip within weeks to months. Leave the tie in place until you feel resistance when you gently tug.",
      ),
      pt.h2("The next useful step"),
      pt.p(
        "If the mount is going into a closed container, read the humidity guide first. Epiphytes need air around the roots even more than they need constant wetness.",
      ),
    ],
  }),
  guide({
    id: "humidity-without-mould",
    title: "Keeping humidity high without growing mould",
    summary:
      "Humidity and airflow are not opposites. How to hold moisture in a terrarium while keeping the air moving enough to prevent mould and rot. A practical guide.",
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
      pt.h2("Target ranges, with caveats"),
      pt.p(
        "Relative humidity figures are a guide, not a prescription. The right range depends on the species, the temperature and how the reading is taken. Measure at plant level, away from the glass, and treat a single number as less important than the daily swing.",
      ),
      pt.table("Working humidity ranges", [
        ["Enclosure", "Typical range", "Note"],
        ["Sealed tropical", "80–95%", "Air exchange matters more than the number"],
        ["Semi-open tropical", "65–85%", "Easier to hold stable than a sealed jar"],
        ["Open arid display", "40–60%", "Room humidity often sets the ceiling"],
        ["Mossarium", "75–95%", "Surface moisture, not just air humidity"],
        ["Paludarium", "70–90% above water", "Water movement prevents stagnation"],
      ]),
      pt.h2("Ventilation without drying the tank"),
      pt.p(
        "The goal is exchange, not a draught. A small vent, a lid propped open for ten minutes, or a mesh panel in the lid all move air without stripping the humidity in an hour. Avoid pointing a fan directly into the container; it dries the surface unevenly and stresses the plants.",
      ),
      pt.ul([
        "Vent at the same time each day so the cycle is predictable.",
        "Open the lid after misting, not before, so the surface dries slightly.",
        "Keep the vent away from the wettest corner.",
        "In a sealed jar, wipe the glass rather than opening it wide.",
      ]),
      pt.h2("Where mould actually starts"),
      pt.p(
        "Mould rarely starts in the middle of a clean substrate. It starts on dead leaves, exposed wood, spilled food, a buried stem or a spot where condensation drips. Walk the container with that list in mind and you will find the source faster than by treating the whole surface.",
      ),
      pt.h2("A seven-day reset"),
      pt.ol([
        "Day 1: remove visible mould and all dead organic matter.",
        "Day 2: vent for an hour and wipe condensation from the glass.",
        "Day 3: do not water; check whether the surface has dried back.",
        "Day 4: open the lid for ten minutes and inspect the same spots.",
        "Day 5: water only if the substrate at depth is dry.",
        "Day 6: check airflow around the base of each plant.",
        "Day 7: if the bloom has not returned, resume a normal routine.",
      ]),
      pt.h2("A note on hygrometer placement"),
      pt.p(
        "Place the hygrometer at plant level, away from the glass and the lid. A reading taken against the glass can be wetter or drier than the air around the leaves. Read it at the same time each day and compare trends, not single numbers.",
      ),
      pt.h2("A note on seasonal humidity"),
      pt.p(
        "A room that is humid in summer can be dry in winter. The same terrarium may need more ventilation in the wet season and a smaller vent in the dry season. Adjust the lid and the watering rather than chasing a fixed percentage.",
      ),
      pt.h2("A note on airflow"),
      pt.p(
        "Airflow is not a draught. A small vent, a lid propped open for ten minutes or a fan on the other side of the room is enough. Do not blow air directly into the container; you will dry the moss and stress the leaves.",
      ),
      pt.h2("A note on the first month"),
      pt.p(
        "A new container often runs wetter than an established one. The substrate has not settled and the plants are not using much water. Vent more in the first month and reduce misting; the system will find its level.",
      ),
      pt.h2("A note on the lid"),
      pt.p(
        "A lid that seals too tightly holds condensation and still air. A lid with a small vent or a gap is easier to balance. If the glass stays fogged all day, prop the lid open for an hour and check the substrate before closing it.",
      ),
      pt.h2("Common questions"),
      pt.h3("Is 90% humidity too high?"),
      pt.p(
        "Not by itself. Many tropical terrariums run at 90% and stay clean because the air moves and the substrate drains. The problem is stagnant, saturated air, not the percentage on the hygrometer.",
      ),
      pt.h3("Why does mould return every time I mist?"),
      pt.p(
        "Because the surface stays wet for too long. Mist less often, mist in the morning, and increase airflow for an hour afterwards. If the substrate below is already damp, the mist is only feeding the surface.",
      ),
      pt.h3("Should I use a small fan?"),
      pt.p(
        "A fan can help in a large tank or a paludarium, but it must be gentle and indirect. In a small jar, manual venting is usually enough and less likely to dry the plants.",
      ),
      pt.h2("The next useful step"),
      pt.p(
        "If you are still choosing an enclosure, use the humidity planner to see how the lid, room and plant group interact. It gives a target range and a ventilation plan rather than a single number.",
      ),
    ],
  }),
  guide({
    id: "cleanup-crew",
    title: "Springtails and isopods: a realistic cleanup crew",
    summary:
      "What a cleanup crew can and cannot do, how to introduce it, and why a bioactive system still needs maintenance. A realistic guide to springtails and isopods.",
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
      pt.h2("Do you actually need a crew?"),
      pt.p(
        "A cleanup crew is useful, not obligatory. It earns its place when the container has a deep substrate, plenty of leaf litter and enough space for a population to establish. In a small sealed jar with slow growth, manual tidying is often more reliable than adding animals.",
      ),
      pt.ul([
        "You need a crew if mould returns despite correct moisture and airflow.",
        "You need a crew if leaf litter builds up faster than it breaks down.",
        "You do not need a crew to rescue a waterlogged, sour-smelling substrate.",
        "You do not need a crew in a container with no established plant mass.",
      ]),
      pt.h2("Signs the crew is working"),
      pt.table("Reading a new population", [
        ["What you see", "What it means", "What to do"],
        ["Springtails on the surface after misting", "Active, feeding, healthy", "Nothing"],
        ["Springtails clustered on the glass", "Substrate too wet or too dry", "Check moisture at depth"],
        ["Isopods climbing at midday", "Hungry or overcrowded", "Add leaf litter, thin the population"],
        ["Mould spreading faster than before", "Crew too small or conditions wrong", "Fix moisture first, then add more"],
        ["No visible life after two weeks", "Population failed", "Check temperature and moisture before restocking"],
      ]),
      pt.h2("Springtails in a sealed jar"),
      pt.p(
        "Springtails can live in a closed terrarium, but the margin is narrow. They need a damp surface, a food source and oxygen. A jar that is already wet enough to smell sour will kill them, and their bodies add to the organic load. Get the substrate right first, then introduce a small culture near the dampest corner.",
      ),
      pt.h2("Isopods need more room"),
      pt.p(
        "Most isopods want a damp retreat, leaf litter and some airflow. A 30 cm cube can support a small colony of a dwarf species; a narrow bottle cannot. Avoid large species in planted terrariums, where they may browse soft stems when leaf litter runs out.",
      ),
      pt.callout(
        "caution",
        "A crew is not a fix for a wet substrate",
        "Adding animals to a waterlogged container adds waste and oxygen demand. Drain or rebuild first, then reintroduce life once the system is stable.",
      ),
      pt.h2("After a mould bloom"),
      pt.ol([
        "Remove the visible mould and any dead tissue.",
        "Vent the container and let the surface dry back slightly.",
        "Wait a week and watch whether the bloom returns.",
        "If it does, correct airflow and moisture before adding springtails.",
        "Introduce a small culture and avoid feeding extra organic matter.",
      ]),
      pt.h2("A note on springtail cultures"),
      pt.p(
        "A starter culture should be visible and active, not a bag of dry substrate. Add it near the dampest part of the substrate and give it two weeks before judging. A culture that disappears may have been too small for the container or added to a dry surface.",
      ),
      pt.h2("A note on isopod species"),
      pt.p(
        "Dwarf species are safer for a planted terrarium. Larger species can browse soft stems when leaf litter runs out. Avoid mixing species without knowing their moisture and space requirements.",
      ),
      pt.h2("A note on feeding"),
      pt.p(
        "Leaf litter is the diet. A small piece of vegetable matter once a week is plenty in a new colony, and anything uneaten should be removed before it moulds.",
      ),
      pt.h2("A note on population balance"),
      pt.p(
        "A healthy crew is visible but not overwhelming. Isopods swarming the surface in daylight are hungry, overcrowded or sitting in a wet substrate. A sudden disappearance usually means dryness, heat or a sour base.",
      ),
      pt.h2("A note on a failed culture"),
      pt.p(
        "If the culture disappears, check the moisture and smell before restocking. Adding more animals to a wet, airless substrate repeats the failure. Fix the base, then introduce a small group.",
      ),
      pt.h2("A note on the first week"),
      pt.p(
        "Do not expect the crew to be visible immediately. Springtails hide in the substrate; isopods hide under litter. Look for activity after misting or when you lift a leaf. A culture that is still absent after two weeks may have been too small or added to a dry surface.",
      ),
      pt.h2("Common questions"),
      pt.h3("Will springtails eat all the mould?"),
      pt.p(
        "They graze surface mould and fine detritus, but they do not fix the conditions that produced it. A large bloom usually means the substrate is too wet or too rich. The crew buys you time; it does not replace the fix.",
      ),
      pt.h3("Can I keep isopods with springtails?"),
      pt.p(
        "Yes, and they do different jobs. Springtails work on fine mould and detritus; isopods process larger leaf litter. Start with springtails, then add a small isopod colony once the leaf layer is established.",
      ),
      pt.h3("How often should I feed them?"),
      pt.p(
        "Rarely, if at all. Leaf litter and dead plant material are the diet. A small piece of vegetable matter once a week is plenty in a new colony, and anything uneaten should be removed before it moulds.",
      ),
      pt.h2("The next useful step"),
      pt.p(
        "Read the drainage guide before introducing animals. A crew cannot thrive above a stagnant reservoir, and the fix is structural rather than biological.",
      ),
    ],
  }),
  guide({
    id: "troubleshoot-terrarium",
    title: "A 10-minute terrarium troubleshooting routine",
    summary:
      "A repeatable check that catches most problems early: smell, condensation, substrate depth, leaf undersides, growth pattern and water level. A weekly routine.",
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
      pt.h2("Symptom to first move"),
      pt.table("A quick reference", [
        ["What you see", "First move", "Read next"],
        ["White fuzz on soil or wood", "Remove it, vent, stop misting", "Mould on substrate"],
        ["Green film on glass", "Reduce light, clean, check nutrients", "Algae on glass"],
        ["Yellow lower leaves", "Check moisture at depth", "Yellowing leaves"],
        ["Yellow new leaves", "Check light and drainage", "Root rot"],
        ["Long, pale, stretched stems", "More light or prune", "Leggy growth"],
        ["Crispy leaf tips", "Raise humidity, check water quality", "Brown leaf tips"],
        ["Tiny flies around the glass", "Dry the surface, trap adults", "Fungus gnats"],
        ["Fine webbing under leaves", "Isolate and treat", "Spider mites"],
        ["Brown moss patches", "Check contact, light and water", "Moss turning brown"],
        ["Sour smell", "Stop watering, inspect drainage", "Root rot"],
      ]),
      pt.h2("Change one variable"),
      pt.p(
        "When something is wrong, it is tempting to vent, reduce water, move the container and trim the plants all at once. Then you learn nothing. Pick the single change most likely to address the cause, write down the date, and wait a week before judging.",
      ),
      pt.p(
        "For most problems the first variable is moisture, the second is airflow and the third is light. Pests are the exception: they need direct action, not a gradual adjustment.",
      ),
      pt.h2("What a sour smell means"),
      pt.p(
        "A sour or sewage smell is not a mould problem. It means the substrate has gone anaerobic: water has filled the air spaces and the roots are suffocating. Venting will not fix it. Stop watering, check the drainage layer and plan to rebuild if the smell persists after the surface dries.",
      ),
      pt.callout(
        "caution",
        "Do not mask a smell",
        "Charcoal, fragrance or a deeper layer of substrate will not restore oxygen. If the smell returns within days, the lower substrate is the problem.",
      ),
      pt.h2("When to rebuild rather than rescue"),
      pt.ul([
        "The drainage layer stays full despite no watering.",
        "The substrate is sour at depth and the smell returns.",
        "The hardscape has collapsed or the bank is sliding into the water.",
        "Most of the plant mass has died and the substrate is compacted.",
        "Mould returns across the whole surface within days of cleaning.",
      ]),
      pt.p(
        "Rebuilding is not a failure. Save the healthy plants, discard the old mix, clean the container and fix the structural cause. A rebuild usually takes an afternoon and saves months of patching.",
      ),
      pt.h2("A note on recording changes"),
      pt.p(
        "Write down the date, the change you made and what you saw. A two-line note is enough. When a problem develops slowly, the record shows whether the change helped or whether the season changed under you.",
      ),
      pt.h2("A note on light and pests"),
      pt.p(
        "Pests and light problems can look similar: pale leaves, weak growth, sticky residue. Check the leaf undersides before moving the container to a brighter spot. A pest treatment and a light change at the same time makes it impossible to know which worked.",
      ),
      pt.h2("A note on the first check"),
      pt.p(
        "Do the check when the lid has been closed for a few hours, not immediately after watering. The smell, condensation and surface moisture are more informative after the system has had time to settle.",
      ),
      pt.h2("A note on seasonal problems"),
      pt.p(
        "The same container can be too wet in winter and too dry in summer. Check the room temperature and light before changing the watering. A problem that appears with the season is usually an environment problem, not a plant disease.",
      ),
      pt.h2("A note on the ten-minute habit"),
      pt.p(
        "The value of the routine is consistency, not the ten minutes. Check the same things in the same order each week. A pattern of change is easier to spot than a single dramatic symptom.",
      ),
      pt.h2("Common questions"),
      pt.h3("How often should I inspect?"),
      pt.p(
        "Weekly for the first month, then every two weeks. A ten-minute check is enough if you follow the same order each time. Problems are easier to spot as a change from last week than as an absolute state.",
      ),
      pt.h3("Why does the problem come back after treatment?"),
      pt.p(
        "Because the cause is still there. Removing mould, pests or dead leaves treats the symptom. If moisture, airflow or light has not changed, the same conditions will produce the same result.",
      ),
      pt.h3("Should I use pesticides indoors?"),
      pt.p(
        "Avoid them in a closed terrarium. They are hard to dose, they persist in the substrate and they can harm beneficial microfauna. Physical removal, isolation and moisture control solve most indoor terrarium pests.",
      ),
      pt.h2("The next useful step"),
      pt.p(
        "Use the symptom checker if you are not sure which problem you are looking at. It routes the visible sign to the most likely cause and the first three things to check.",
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
      pt.h2("A shortlist by enclosure"),
      pt.p(
        "The fastest way to filter a plant list is to start from the enclosure. A plant that thrives in a sealed tropical jar will struggle in an open bowl, and the reverse is also true. Use this as a first pass, then check the individual records for light and toxicity.",
      ),
      pt.table("Enclosure shortlists", [
        ["Enclosure", "Reliable choices", "Avoid"],
        ["Closed tropical", "Ficus pumila, Fittonia, Peperomia, small ferns, moss", "Succulents, carnivorous bog plants"],
        ["Semi-open", "Ferns, Selaginella, small Begonia, Pilea", "Plants that need constant saturation"],
        ["Open arid", "Haworthia, Echeveria, dwarf bromeliads", "Ferns, moss, Fittonia"],
        ["Paludarium", "Anubias, Java moss, ferns, marginal species", "Dryland succulents"],
      ]),
      pt.h2("The three-plant rule"),
      pt.p(
        "For a small container, three roles are enough: something vertical, something with a different leaf shape and something that covers the floor. A fourth plant is usually an accent. More than that and the scape becomes a collection, with each plant competing for the same light.",
      ),
      pt.ol([
        "Choose one structural plant with a clear vertical habit.",
        "Choose one contrasting texture at mid-height.",
        "Choose one carpet or creeping plant for the floor.",
        "Add an accent only if a colour or texture is missing.",
      ]),
      pt.h2("Read the record, not the label"),
      pt.p(
        "A plant label tells you what the grower wants you to buy. The record on this site tells you what the plant needs and how confident we are in the data. Look for measured light and humidity values, a clear native habitat and a toxicity note. If a field is marked as estimated, treat it as a starting point rather than a fact.",
      ),
      pt.callout(
        "note",
        "Confidence is part of the data",
        "A well-supported record and an estimated record are not the same thing. Where the evidence is thin, the site says so. Use that to decide what to verify yourself.",
      ),
      pt.h2("Plants to avoid in a first build"),
      pt.ul([
        "Fast-growing vines that will cover the glass in a season.",
        "Large ferns that need more height than the container allows.",
        "Succulents in a sealed, humid jar.",
        "Carnivorous plants unless you can provide distilled water and strong light.",
        "Expensive rare species before you have kept a common one alive for six months.",
      ]),
      pt.h2("A note on mature size"),
      pt.p(
        "Buy for the mature spread, not the pot size. A small fern can double in width in a season; a fast vine can cover the glass in a month. Check the mature size and the growth rate before you fall for the plant in the shop.",
      ),
      pt.h2("A note on toxicity data"),
      pt.p(
        "Toxicity data is often incomplete. A plant that is not listed as toxic is not automatically safe. If pets or children have access, verify each species with a reliable source and keep unknowns out of reach.",
      ),
      pt.h2("A note on growth rate"),
      pt.p(
        "A fast grower and a slow rosette will not stay in proportion. One will shade the other within a season. Choose plants with similar vigour, or plan to prune the fast one from the start.",
      ),
      pt.h2("A note on the plant record"),
      pt.p(
        "Use the plant record for light, humidity and mature size, not just the label in the shop. If a field is marked as estimated, treat it as a starting point and verify before planting.",
      ),
      pt.h2("A note on plant lists"),
      pt.p(
        "A plant list is not a planting plan. The plants have to agree on light, moisture, temperature and airflow, and they have to grow at compatible speeds. Otherwise one species wins and the rest decline.",
      ),
      pt.h2("Common questions"),
      pt.h3("Can I mix ferns and succulents?"),
      pt.p(
        "Not in the same container. They disagree on humidity, airflow and watering. Build two displays rather than compromising both.",
      ),
      pt.h3("How many plants fit in a 20 cm jar?"),
      pt.p(
        "Two or three small divisions plus moss. A 20 cm jar has very little usable floor once drainage and substrate are in, and plants grow toward the glass faster than you expect.",
      ),
      pt.h3("Do I need to quarantine new plants?"),
      pt.p(
        "Yes, for a week or two. Keep them separate, inspect the leaf undersides and watch for pests before introducing them to an established terrarium.",
      ),
      pt.h2("The next useful step"),
      pt.p(
        "Open the compatibility checker with your shortlist. It flags conflicts in light, humidity and temperature, and it tells you where the data is missing rather than guessing.",
      ),
    ],
  }),
  guide({
    id: "maintain-terrarium",
    title: "A realistic terrarium maintenance routine",
    summary:
      "What to do weekly, monthly and seasonally â€” and what to leave alone. Maintenance is mostly observation, not intervention. A practical routine.",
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
      pt.h2("The monthly ten-minute check"),
      pt.p(
        "Once a month, set a timer and work through the container in a fixed order. The point is not to do more, but to notice change before it becomes a repair. Start at the glass, move to the substrate, then the plants, then the lid and light.",
      ),
      pt.ul([
        "Glass: condensation pattern, algae, mineral film.",
        "Substrate: level, smell, visible water in the drainage layer.",
        "Plants: new growth, dead tissue, pest damage on leaf undersides.",
        "Hardscape: stability, mould on wood, moss detachment.",
        "Lid and light: dust, condensation, timer still correct.",
      ]),
      pt.h2("Seasonal adjustments"),
      pt.table("What changes through the year", [
        ["Season", "Light", "Water", "Watch for"],
        ["Spring", "Increasing", "Slightly more", "Fast growth and shading"],
        ["Summer", "Strong, hot", "More in open builds", "Overheating near glass"],
        ["Autumn", "Decreasing", "Less", "Stretched growth under dim light"],
        ["Winter", "Low", "Least", "Cold glass, condensation, rot"],
      ]),
      pt.p(
        "A terrarium near a window can receive several times more light in June than in December. If the plants stretch or the moss pales in winter, add a small LED rather than moving the container into direct sun.",
      ),
      pt.h2("Tools worth keeping nearby"),
      pt.ul([
        "Long tweezers for reaching into narrow openings.",
        "Small scissors or snips for pruning and cutting dead tissue.",
        "A spray bottle that produces a fine mist, not a jet.",
        "A soft cloth or lint-free paper for the glass.",
        "A small hygrometer, if the enclosure is large enough to place one.",
      ]),
      pt.h2("What not to do"),
      pt.ul([
        "Do not polish the inside of the glass with household cleaner.",
        "Do not repot a plant that is growing well just because the scape changed.",
        "Do not feed on a schedule; most terrarium plants need very little.",
        "Do not top up substrate over a sour layer without investigating it.",
        "Do not move the container every week to find better light.",
      ]),
      pt.callout(
        "note",
        "Leave the system alone",
        "The most common maintenance mistake is interference. A stable terrarium can go weeks with nothing but a look. Constant misting, moving and trimming prevents it from settling.",
      ),
      pt.h2("Keeping a useful log"),
      pt.p(
        "A log does not need to be elaborate. Record the date, the humidity reading if you have one, and one sentence about what changed. After a month, the pattern tells you more than any single observation: whether the glass clears, whether the moss is brightening and whether the substrate is slowly drying.",
      ),
      pt.h2("A note on tools"),
      pt.p(
        "Keep long tweezers, small scissors, a soft cloth and a fine mister near the container. The easier the tools are to reach, the more likely you are to remove a dead leaf before it becomes mould food.",
      ),
      pt.h2("A note on seasonal light"),
      pt.p(
        "A window that is bright in June may be dim in December. If the plants stretch or the moss pales in winter, add a small LED rather than moving the container into direct sun. A timer keeps the photoperiod consistent.",
      ),
      pt.h2("A note on the first month"),
      pt.p(
        "A new build needs more observation than an established one. Check condensation and surface moisture daily for the first month, then reduce to weekly. Do not water on a schedule while the system is settling.",
      ),
      pt.h2("A note on rebuilding"),
      pt.p(
        "If the substrate is sour, the drainage layer is permanently full or the hardscape has collapsed, rebuild rather than patch. A rebuild is a reset with the structure fixed, not a failure.",
      ),
      pt.h2("A note on the log"),
      pt.p(
        "A two-line note after each check is enough: date, humidity and what changed. After a month, the pattern tells you more than any single observation. The log is also useful when you rebuild, because it shows what failed.",
      ),
      pt.h2("Common questions"),
      pt.h3("How often should I open a closed terrarium?"),
      pt.p(
        "For the first month, a few minutes every day or two. Once the system is stable, opening it for inspection once a week is enough. If condensation stays heavy, open it more often.",
      ),
      pt.h3("Should I remove dead leaves?"),
      pt.p(
        "Yes, from the surface and from the plants. Dead tissue is the main food source for mould. In a bioactive system a small amount of litter is useful, but a thick wet mat is not.",
      ),
      pt.h3("When should I add water?"),
      pt.p(
        "Only when the substrate at depth is dry and the glass no longer clears. In a sealed container that may be monthly or less. In an open display it may be twice a week in summer.",
      ),
      pt.h2("The next useful step"),
      pt.p(
        "If you want a schedule rather than a checklist, the maintenance planner builds one around your enclosure and the time you actually have. Print it and keep it near the container.",
      ),
    ],
  }),
];
