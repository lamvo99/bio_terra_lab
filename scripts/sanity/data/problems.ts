import type { EditorialConfidence } from "../../../src/types/content";
import type { SeedDocument } from "./helpers";
import { REVIEW_DATE, isoDate, pt, ref, slug } from "./helpers";
import { sourceRefs } from "./sources";
import { tagRefs } from "./taxonomy";

interface ProblemInput {
  id: string;
  title: string;
  summary: string;
  symptoms: string[];
  causes: string[];
  diagnostics: string[];
  severity: "low" | "moderate" | "high" | "critical";
  immediate: string[];
  prevention: string[];
  plants?: string[];
  related?: string[];
  guides?: string[];
  tags?: string[];
  sources?: string[];
  confidence?: EditorialConfidence;
  body?: string[];
}

function problem(i: ProblemInput): SeedDocument {
  return {
    _id: `problem-${i.id}`,
    _type: "problem",
    title: i.title,
    slug: slug(i.id),
    summary: i.summary,
    symptoms: i.symptoms,
    likelyCauses: i.causes,
    diagnosticSteps: i.diagnostics,
    severity: i.severity,
    immediateActions: i.immediate,
    longTermPrevention: i.prevention,
    affectedPlants: (i.plants ?? []).map((p) => ref(p)),
    relatedProblems: (i.related ?? []).map((p) => ref(`problem-${p}`)),
    relatedGuides: (i.guides ?? []).map((g) => ref(g)),
    disclaimer:
      "This guidance describes common cultivation problems. It is not a diagnosis, and it does not replace advice from a qualified professional where chemical use, structural safety or animal health is involved.",
    editorialConfidence: i.confidence ?? "well-supported",
    status: "published",
    publishedAt: isoDate(64),
    updatedAt: isoDate(14),
    lastReviewedAt: REVIEW_DATE,
    sources: sourceRefs(...(i.sources ?? ["clemson-hgic", "wsu-houseplants"])),
    category: ref("category-troubleshooting"),
    tags: tagRefs(...(i.tags ?? ["mould"])),
    body: (i.body ?? []).map((p) => pt.p(p)),
    seo: { metaDescription: i.summary.slice(0, 180) },
  };
}

export const problems: SeedDocument[] = [
  problem({
    id: "mould-substrate",
    title: "Mould on the substrate or wood",
    summary:
      "White, grey or green fuzz appears on soil, cork or dead plant material. Some surface mould is normal in a new build; spreading fuzz and a sour smell are not.",
    symptoms: [
      "White fluffy or web-like growth on the substrate surface",
      "Grey or green patches on wood, cork or dead leaves",
      "A musty or sour smell when the container is opened",
      "Mould returning within days of cleaning",
    ],
    causes: [
      "Substrate staying saturated with little air movement",
      "Excess organic matter such as uneaten food or dead leaves",
      "A newly set up container with high humidity and a large nutrient load",
      "Warm temperatures combined with stagnant air",
    ],
    diagnostics: [
      "Check how long the substrate stays wet after misting.",
      "Smell the air when you open the container.",
      "Look for condensation running down the glass rather than a light film.",
      "Inspect the drainage layer for standing water.",
    ],
    severity: "moderate",
    immediate: [
      "Remove visible mould with a clean paper towel and discard it.",
      "Vent the container for a few hours and wipe condensation from the glass.",
      "Stop misting until the surface has dried back slightly.",
      "Remove dead leaves and any uneaten organic material.",
    ],
    prevention: [
      "Increase airflow with a small vent or a brief daily opening.",
      "Keep the drainage layer working and avoid standing water.",
      "Feed less and remove dead tissue promptly.",
      "Add springtails to a bioactive system so detritus is processed continuously.",
    ],
    plants: ["plant-fittonia-albivenis", "plant-peperomia-caperata", "plant-begonia-rex"],
    related: ["root-rot", "moss-browning"],
    guides: ["guide-humidity-without-mould", "guide-cleanup-crew"],
    tags: ["mould", "humidity"],
    body: [
      "Mould spores are everywhere, and a new terrarium almost always grows some surface fuzz in the first fortnight. That early bloom is usually feeding on fresh organic matter and settles once the system stabilises.",
      "The problem is not the presence of mould but its persistence. If it returns across the substrate and the container smells sour, the system is staying too wet and too still.",
    ],
  }),
  problem({
    id: "algae-glass",
    title: "Algae growing on the glass",
    summary:
      "Green film or spots on glass and hardscape. Algae need light, water and nutrients, so persistent growth points to an imbalance rather than a cleaning problem.",
    symptoms: [
      "Green film on the inside of the glass",
      "Green or brown spots on stone and wood",
      "Stringy green growth in paludarium water",
      "Recurring growth within a week of cleaning",
    ],
    causes: [
      "More light than the plants can use",
      "Dissolved nutrients from fertiliser, soil or animal waste",
      "Poor water circulation in a paludarium",
      "A new tank with an immature plant mass",
    ],
    diagnostics: [
      "Note how many hours of light the enclosure receives.",
      "Check whether the water or substrate smells nutrient-rich.",
      "Compare plant growth with light levels: pale, slow plants plus algae suggest excess light.",
      "Look for dead plant material feeding the algae.",
    ],
    severity: "low",
    immediate: [
      "Wipe the glass with a clean, soft cloth or aquarium sponge.",
      "Remove affected leaves and any decaying material.",
      "Reduce the photoperiod by one to two hours.",
      "Do a partial water change in a paludarium.",
    ],
    prevention: [
      "Match light duration to plant growth rather than running lights all day.",
      "Keep nutrient input modest and remove dead tissue.",
      "Add fast-growing plants or floating plants to compete for nutrients.",
      "Use a cleanup crew appropriate to the enclosure.",
    ],
    plants: ["plant-anubias-barteri-nana", "plant-taxiphyllum-barbieri", "plant-fissidens-fontanus"],
    related: ["cyanobacteria", "moss-browning"],
    guides: ["guide-paludarium-land-area", "guide-maintain-terrarium"],
    tags: ["lighting", "paludarium"],
  }),
  problem({
    id: "root-rot",
    title: "Root rot and collapsed stems",
    summary:
      "Roots turn brown and soft, stems blacken at the base, and the plant collapses even though the substrate is wet. Usually a drainage and airflow failure.",
    symptoms: [
      "Black or brown mushy stem base",
      "Yellowing leaves that fall at a touch",
      "A sour smell from the substrate",
      "Roots that break apart instead of holding together",
    ],
    causes: [
      "Substrate that stays saturated for days",
      "No drainage layer or a blocked one",
      "Watering on a schedule instead of checking moisture",
      "Cold, stagnant conditions that slow water use",
    ],
    diagnostics: [
      "Lift the plant gently and inspect the roots.",
      "Check for standing water in the drainage layer.",
      "Feel the substrate at depth, not just at the surface.",
      "Review how often the container is watered and how long it stays wet.",
    ],
    severity: "high",
    immediate: [
      "Remove the plant and cut away soft, black roots and stem tissue.",
      "Repot into fresh, airy mix in a clean container.",
      "Hold back water for a few days and keep the plant in gentle light.",
      "Discard the old, sour substrate rather than reusing it.",
    ],
    prevention: [
      "Use a drainage layer and a mix with at least 30% coarse material.",
      "Water only when the substrate tells you it needs it.",
      "Keep plants warm enough to use water actively.",
      "Never let pots sit in standing water.",
    ],
    plants: ["plant-peperomia-caperata", "plant-fittonia-albivenis", "plant-syngonium-podophyllum"],
    related: ["mould-substrate", "yellowing-leaves"],
    guides: ["guide-drainage-layer", "guide-planting-terrarium"],
    tags: ["drainage", "mould"],
    body: [
      "Root rot is the most common cause of sudden collapse in terraria, and it is almost always a design or watering problem rather than a pathogen arriving from nowhere.",
      "Once the stem base is soft and black, the plant cannot be saved by drying the substrate. Take cuttings from healthy growth, discard the affected plant, and fix the drainage before replanting.",
    ],
  }),
  problem({
    id: "yellowing-leaves",
    title: "Yellowing leaves",
    summary:
      "Leaves lose colour evenly or between the veins. Yellowing is a symptom with many causes, so the pattern and position of the leaves matter more than the colour itself.",
    symptoms: [
      "Uniform yellowing of older leaves",
      "Yellowing between green veins on newer leaves",
      "Pale new growth with long internodes",
      "Leaves dropping while still yellow",
    ],
    causes: [
      "Normal ageing of older leaves",
      "Waterlogged or compacted root zone",
      "Too little light for the species",
      "Nutrient imbalance or exhausted substrate",
    ],
    diagnostics: [
      "Identify whether the affected leaves are old or new.",
      "Check substrate moisture and smell.",
      "Compare light levels with the species' requirement.",
      "Look for pests on the undersides of leaves.",
    ],
    severity: "low",
    immediate: [
      "Remove completely yellow leaves to reduce pest and mould risk.",
      "Correct the most obvious moisture problem first.",
      "Move the plant gradually if light is inadequate.",
      "Avoid feeding until the cause is clear.",
    ],
    prevention: [
      "Match species to the light and moisture the container actually provides.",
      "Refresh organic substrate components every year or two.",
      "Water by observation, not by calendar.",
      "Inspect new plants before adding them to a display.",
    ],
    plants: ["plant-ficus-pumila", "plant-epipremnum-aureum", "plant-maranta-leuconeura"],
    related: ["root-rot", "etiolation"],
    guides: ["guide-troubleshoot-terrarium", "guide-maintain-terrarium"],
    tags: ["lighting", "drainage"],
  }),
  problem({
    id: "etiolation",
    title: "Leggy, stretched growth",
    summary:
      "New stems are long and thin with wide gaps between leaves, and variegation fades. The plant is reaching for light it is not receiving.",
    symptoms: [
      "Long internodes and small new leaves",
      "Stems leaning toward the glass or light source",
      "Loss of leaf colour or variegation",
      "Lower leaves dropping as they are shaded",
    ],
    causes: [
      "Light level too low for the species",
      "Light blocked by algae, dust or overgrown plants",
      "Photoperiod too short",
      "Plants placed too far from the light source",
    ],
    diagnostics: [
      "Check the distance between the light and the tallest foliage.",
      "Clean the lid and glass.",
      "Compare the species' light requirement with the position in the scape.",
      "Review the daily light duration.",
    ],
    severity: "low",
    immediate: [
      "Move the plant closer to the light or increase the photoperiod gradually.",
      "Prune stretched growth back to a node.",
      "Remove plants that are shading it.",
      "Clean the cover glass.",
    ],
    prevention: [
      "Plan the planting with light gradients in mind.",
      "Keep taller plants at the back and low-light species in shade.",
      "Maintain the light schedule consistently.",
      "Prune before growth becomes weak and sparse.",
    ],
    plants: ["plant-hypoestes-phyllostachya", "plant-tradescantia-zebrina", "plant-hedera-helix"],
    related: ["yellowing-leaves"],
    guides: ["guide-choose-plants", "guide-maintain-terrarium"],
    tags: ["lighting"],
  }),
  problem({
    id: "brown-leaf-tips",
    title: "Brown or crispy leaf tips",
    summary:
      "Leaf margins brown and dry while the rest of the leaf stays green. Often a humidity or water-quality issue rather than a lack of watering.",
    symptoms: [
      "Brown, dry tips on older and newer leaves",
      "Crisp edges on thin-leaved plants",
      "Brown patches that spread inward from the margin",
      "Symptoms appearing after a dry spell or water change",
    ],
    causes: [
      "Air that is too dry for the species",
      "Hard or mineral-rich water",
      "Inconsistent watering with repeated dry-downs",
      "Fertiliser salts accumulating in the substrate",
    ],
    diagnostics: [
      "Check humidity with a hygrometer over a few days.",
      "Find out the water hardness in your area.",
      "Review whether the substrate has dried out repeatedly.",
      "Look for salt crusting on the substrate surface.",
    ],
    severity: "low",
    immediate: [
      "Trim the browned tissue with clean scissors.",
      "Raise humidity gradually, especially around thin-leaved species.",
      "Switch to rainwater or filtered water where appropriate.",
      "Flush the substrate if salt build-up is suspected.",
    ],
    prevention: [
      "Group thirsty species in the same humidity zone.",
      "Water consistently rather than in extremes.",
      "Avoid misting hard water directly onto leaves.",
      "Use a substrate that holds moisture evenly.",
    ],
    plants: ["plant-fittonia-albivenis", "plant-maranta-leuconeura", "plant-adiantum-raddianum"],
    related: ["yellowing-leaves", "fern-dieback"],
    guides: ["guide-humidity-without-mould", "guide-troubleshoot-terrarium"],
    tags: ["humidity"],
  }),
  problem({
    id: "fungus-gnats",
    title: "Fungus gnats",
    summary:
      "Small dark flies hover around the container and larvae live in damp organic substrate. Annoying, and a sign that the mix is staying wet.",
    symptoms: [
      "Small black flies around plants and windows",
      "Fine larvae in the top centimetre of substrate",
      "Yellowing or weak growth in seedlings and cuttings",
      "Gnats returning after every watering",
    ],
    causes: [
      "Consistently wet organic substrate",
      "Composted material that arrived already infested",
      "Poor airflow and high humidity",
      "Overwatering and decaying plant material",
    ],
    diagnostics: [
      "Inspect the substrate surface for moving larvae.",
      "Check whether the top layer stays damp for days.",
      "Look for adults resting on the glass.",
      "Trace recent additions of new substrate or plants.",
    ],
    severity: "moderate",
    immediate: [
      "Let the substrate surface dry between waterings.",
      "Remove severely affected substrate and replace it.",
      "Use yellow sticky traps to reduce adults.",
      "Quarantine new plants before adding them.",
    ],
    prevention: [
      "Use a mineral-rich, free-draining mix.",
      "Water from below or at the substrate level.",
      "Keep a consistent airflow and avoid stagnant humidity.",
      "Inspect new bags of compost before use.",
    ],
    plants: ["plant-peperomia-caperata", "plant-soleirolia-soleirolii"],
    related: ["mould-substrate", "root-rot"],
    guides: ["guide-cleanup-crew", "guide-troubleshoot-terrarium"],
    tags: ["pests", "substrate"],
  }),
  problem({
    id: "spider-mites",
    title: "Spider mites",
    summary:
      "Tiny mites on leaf undersides cause fine stippling and webbing. They thrive in dry indoor air and spread quickly between plants.",
    symptoms: [
      "Fine pale stippling on leaves",
      "Delicate webbing between stems and leaf undersides",
      "Leaves turning dull and then brown",
      "Tiny moving specks visible with a hand lens",
    ],
    causes: [
      "Dry air and warm indoor conditions",
      "New plants introduced without quarantine",
      "Stress from inconsistent watering",
      "Crowded foliage with little airflow",
    ],
    diagnostics: [
      "Turn leaves over and look along the veins with a lens.",
      "Tap a leaf over white paper and watch for movement.",
      "Check webbing near growing tips.",
      "Review the humidity and airflow in the room.",
    ],
    severity: "high",
    immediate: [
      "Isolate the affected plant immediately.",
      "Rinse the foliage thoroughly with room-temperature water.",
      "Remove heavily infested leaves and discard them.",
      "Clean the surrounding glass and hardscape.",
    ],
    prevention: [
      "Quarantine new plants for at least two weeks.",
      "Keep humidity appropriate and avoid very dry air.",
      "Inspect leaf undersides weekly.",
      "Avoid overcrowding plants in a closed scape.",
    ],
    plants: ["plant-hedera-helix", "plant-ficus-pumila"],
    related: ["yellowing-leaves"],
    guides: ["guide-troubleshoot-terrarium"],
    tags: ["pests", "humidity"],
    confidence: "well-supported",
  }),
  problem({
    id: "moss-browning",
    title: "Moss turning brown",
    summary:
      "Moss loses colour and turns brown or black. Moss has no roots, so the cause is usually humidity, water quality or light rather than substrate nutrients.",
    symptoms: [
      "Brown or black patches spreading through a moss carpet",
      "Dry, crispy texture instead of soft and pliable",
      "Moss lifting away from the substrate",
      "Green edges surviving while the centre dies",
    ],
    causes: [
      "The moss dried out at any point",
      "Too much direct light or heat",
      "Mineral-rich water or hard water deposits",
      "Waterlogged base with stagnant air",
    ],
    diagnostics: [
      "Feel the moss: crispy means dry, slimy means too wet.",
      "Check whether condensation reaches the moss surface.",
      "Review misting frequency and water type.",
      "Measure light and temperature at the moss surface.",
    ],
    severity: "moderate",
    immediate: [
      "Trim dead brown patches away.",
      "Mist with rainwater or distilled water.",
      "Move the container away from direct sun.",
      "Vent if the base is waterlogged and sour.",
    ],
    prevention: [
      "Keep humidity high and stable.",
      "Use mineral-poor water for misting.",
      "Provide bright, indirect light rather than strong sun.",
      "Choose species suited to the container's conditions.",
    ],
    plants: ["plant-hypnum-cupressiforme", "plant-leucobryum-glaucum", "plant-taxiphyllum-barbieri"],
    related: ["mould-substrate", "mineral-stains"],
    guides: ["guide-moss-carpet", "guide-humidity-without-mould"],
    tags: ["moss", "humidity"],
    confidence: "community-observation",
    body: [
      "Moss is often treated as a low-maintenance carpet, but it is more sensitive to change than most vascular plants. A single dry afternoon can undo months of growth.",
      "The most common mistake is replacing dead moss without changing the conditions. The new moss will fail the same way unless the humidity, light or water source is corrected.",
    ],
  }),
  problem({
    id: "fern-dieback",
    title: "Fern fronds dying back",
    summary:
      "Fronds brown from the tip or base and the centre of the plant thins out. Ferns signal problems slowly, which makes early observation important.",
    symptoms: [
      "Fronds browning from the tips inward",
      "New fronds emerging small and distorted",
      "A hollow, thinning centre",
      "Brown, soft patches at the base of the plant",
    ],
    causes: [
      "Dry air or a dry root ball",
      "Water sitting in the crown",
      "Hard water or accumulated salts",
      "Root disturbance or a pot that is too small",
    ],
    diagnostics: [
      "Check moisture at the root ball, not just the surface.",
      "Inspect the crown for trapped water or rot.",
      "Review water source and any recent repotting.",
      "Check for pests on the undersides of fronds.",
    ],
    severity: "moderate",
    immediate: [
      "Cut dead fronds back to the base.",
      "Correct the watering and humidity immediately.",
      "Flush the substrate if salts are suspected.",
      "Move the plant out of direct sun and draughts.",
    ],
    prevention: [
      "Keep the root ball evenly moist but never saturated.",
      "Water around the crown, never into it.",
      "Use rainwater where possible.",
      "Give ferns enough space for their fronds to unfurl.",
    ],
    plants: ["plant-nephrolepis-exaltata", "plant-adiantum-raddianum", "plant-asplenium-nidus"],
    related: ["brown-leaf-tips", "root-rot"],
    guides: ["guide-choose-plants", "guide-troubleshoot-terrarium"],
    tags: ["ferns", "humidity"],
  }),
  problem({
    id: "cyanobacteria",
    title: "Cyanobacteria in a paludarium",
    summary:
      "Slimy blue-green or dark green film in water and on surfaces. It is not algae in the strict sense and often signals low oxygen and high organic load.",
    symptoms: [
      "Slimy film that peels off surfaces in sheets",
      "Blue-green, dark green or purple-brown colour",
      "Foul or earthy smell from the water",
      "Rapid spread across substrate and plants",
    ],
    causes: [
      "Low oxygen and poor circulation",
      "Accumulated organic matter and nutrients",
      "Strong light combined with stagnant water",
      "An immature or overloaded system",
    ],
    diagnostics: [
      "Smell the water and check surface movement.",
      "Test for accumulated debris in the filter and substrate.",
      "Review feeding and livestock load.",
      "Look for dead spots in water circulation.",
    ],
    severity: "high",
    immediate: [
      "Remove visible mats with a siphon, taking care not to spread fragments.",
      "Increase water movement and surface agitation.",
      "Do a partial water change with dechlorinated water.",
      "Reduce light and feeding temporarily.",
    ],
    prevention: [
      "Maintain circulation and oxygen exchange.",
      "Avoid overstocking and overfeeding.",
      "Clean filters and remove detritus regularly.",
      "Keep the photoperiod moderate and stable.",
    ],
    plants: ["plant-anubias-barteri-nana", "plant-riccia-fluitans", "plant-fissidens-fontanus"],
    related: ["algae-glass", "root-rot"],
    guides: ["guide-paludarium-land-area", "guide-cleanup-crew"],
    tags: ["paludarium", "lighting"],
    confidence: "well-supported",
  }),
  problem({
    id: "mineral-stains",
    title: "Mineral stains on glass and leaves",
    summary:
      "White, chalky rings and spots on glass, stone and leaves. Hard water leaves deposits as it evaporates, and they are difficult to remove once baked on.",
    symptoms: [
      "White rings at the waterline",
      "Chalky spots on leaves after misting",
      "Cloudy film on glass that does not wipe away",
      "Crusting around the drainage layer",
    ],
    causes: [
      "Hard tap water used for misting or topping up",
      "Water evaporating from glass and stone surfaces",
      "Fertiliser residues",
      "Poor drainage leaving water to evaporate repeatedly in one place",
    ],
    diagnostics: [
      "Check your local water hardness.",
      "Look for deposits where water regularly sits.",
      "Test whether the film dissolves in diluted white vinegar (on glass only).",
      "Review misting and topping-up habits.",
    ],
    severity: "low",
    immediate: [
      "Wipe glass with a soft cloth and a little diluted white vinegar, then rinse.",
      "Remove badly stained leaves if they are otherwise healthy.",
      "Switch misting water to rainwater or distilled water.",
      "Clean the waterline before it dries hard.",
    ],
    prevention: [
      "Use low-mineral water for misting and paludarium top-ups.",
      "Wipe condensation from the glass weekly.",
      "Avoid misting leaves that are sensitive to salts.",
      "Keep the water level stable rather than letting it evaporate and refill.",
    ],
    plants: ["plant-neoregelia-fireball", "plant-adiantum-raddianum"],
    related: ["brown-leaf-tips", "algae-glass"],
    guides: ["guide-maintain-terrarium"],
    tags: ["humidity", "lighting"],
  }),
];
