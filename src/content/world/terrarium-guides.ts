import type { WorldBiomeId } from "@/types/world";

export interface TerrariumGuideStep {
  title: string;
  detail: string;
}

export interface TerrariumPlantPick {
  slug: string;
  why: string;
  caution?: string;
}

export interface TerrariumGuide {
  title: string;
  summary: string;
  difficulty: string;
  container: string;
  substrate: string;
  substrateSlug?: string;
  lighting: string;
  watering: string;
  humidity: string;
  airflow: string;
  temperature: string;
  cleanupCrew: string;
  steps: TerrariumGuideStep[];
  avoid: string[];
  plantPicks: TerrariumPlantPick[];
  catalogNote?: string;
  terrariumTypeSlugs: string[];
  guideSlugs: string[];
  articleSlugs: string[];
  safetyNote: string;
}

/**
 * Biome-level, region-inspired terrarium blueprints. Each guide links back to
 * existing BioTerraLab plant records, terrarium types, substrate recipes and
 * detailed guides rather than duplicating those records. The guidance is a
 * deliberate approximation of an outdoor biome — not a claim that wild
 * endemic species can be kept in a small glass box.
 */
export const TERRARIUM_GUIDES: Record<WorldBiomeId, TerrariumGuide> = {
  "tropical-rainforest": {
    title: "Tropical rainforest terrarium",
    summary:
      "A warm, humid closed planting that echoes rainforest structure: a moisture-holding substrate, epiphytes and ferns at different heights, and a tightly cycled water supply.",
    difficulty: "Beginner to moderate — assembly is forgiving, but a sealed wet system can rot quickly.",
    container:
      "Closed glass terrarium or bottle garden with a clear lid. Pick a vessel wide enough to plant with your hand and tall enough for ferns without crushing fronds against the glass.",
    substrate:
      "Build a 2–4 cm coarse drainage layer, add a thin charcoal band above it, then use a moist but airy tropical mix with bark and pumice. Keep the substrate mounded toward the back.",
    substrateSlug: "closed-tropical-mix",
    lighting:
      "Medium to bright filtered light or a suitably sized grow light. Hot direct sun through glass overheats a sealed build and scorches shade-grown leaves.",
    watering:
      "Mist the glass and foliage lightly, or add small amounts of water only when condensation thins. Aim for a closed water cycle rather than a permanent puddle at the bottom.",
    humidity:
      "High. Condensation should clear for part of the day; if the inside stays completely fogged, wipe the glass and vent briefly.",
    airflow:
      "Closed systems have no fan. Leave enough air gap above the planting, avoid overcrowding and open the lid for a short daily exchange if condensation stays heavy.",
    temperature:
      "Warm room temperatures, roughly 20–26°C; keep away from cold draughts and hot radiators.",
    cleanupCrew:
      "Springtails, and small isopods in a larger bioactive build. Introduce them only after the system is humid and established, and never release captive animals outdoors.",
    steps: [
      {
        title: "Plan the container and layers",
        detail:
          "Choose a clear vessel with an opening you can work through. Add coarse drainage, a thin charcoal band and a barrier mesh so the mix does not sink into the drainage.",
      },
      {
        title: "Build structure before planting",
        detail:
          "Place cork bark or a piece of driftwood to create height differences and anchor epiphytes; leave a visible foreground and a route to the back of the build.",
      },
      {
        title: "Plant from back to front",
        detail:
          "Set ferns and taller foliage at the back and sides, mount epiphytes on wood above the substrate, then fill gaps with low groundcover.",
      },
      {
        title: "Settle and cycle moisture",
        detail:
          "Mist lightly, close the lid and observe condensation for a week. Open briefly if water is pooling; mist if the glass stays dry.",
      },
      {
        title: "Maintain by observation",
        detail:
          "Remove yellowing leaves before mould starts, trim plants that block light, and keep the glass clean so photosynthesis continues.",
      },
    ],
    avoid: [
      "A sealed jar packed to the rim with zero air gap",
      "Water pooling permanently in the drainage layer",
      "Hot direct sun through glass",
      "Collecting wild plants or moss from forest habitats",
    ],
    plantPicks: [
      {
        slug: "nephrolepis-exaltata",
        why: "A vigorous arching fern that fills the middle and back layers and tolerates humid closed builds.",
        caution: "Can outgrow a small jar quickly; choose a generous vessel or divide it.",
      },
      {
        slug: "asplenium-nidus",
        why: "A rosette fern that behaves like an epiphyte when mounted or set high on a mound.",
        caution: "Keep the crown above wet substrate to prevent rot.",
      },
      {
        slug: "platycerium-bifurcatum",
        why: "The staghorn fern brings a sculptural rainforest epiphyte form when mounted on cork or wood.",
        caution: "Needs good drainage around the root ball and space for its fronds to arch.",
      },
      {
        slug: "peperomia-caperata",
        why: "A compact, glossy-leaved groundcover that fills the foreground without covering the whole scene.",
        caution: "Avoid letting it sit in waterlogged mix.",
      },
    ],
    catalogNote:
      "The catalogue has no large emergent rainforest trees for tabletop terrariums; ferns, epiphytes and understory plants create the layered effect instead.",
    terrariumTypeSlugs: ["closed-tropical", "bioactive-vivarium", "bottle-garden"],
    guideSlugs: ["build-closed-terrarium", "choose-container", "humidity-without-mould", "cleanup-crew"],
    articleSlugs: ["ferns-for-humid-spaces", "preventing-mold", "how-often-to-water-a-terrarium"],
    safetyNote:
      "Source plants from cultivation, not the forest floor. Never release terrarium plants, springtails or isopods outdoors.",
  },

  "temperate-forest": {
    title: "Temperate woodland terrarium",
    summary:
      "A cooler, well-ventilated woodland planting that echoes temperate rainforest and old-growth forest: ferns, ivy and moss cushions over a moisture-retentive but airy floor.",
    difficulty: "Beginner to moderate — most failures come from keeping temperate plants too hot or too wet.",
    container:
      "Semi-open temperate terrarium, open woodland display or shallow mossarium. Use a loose-fitting lid or vented cover rather than sealing the container completely.",
    substrate:
      "A free-draining woodland mix with a small amount of leaf litter on top. Use a thin drainage layer if the container has no drainage holes.",
    substrateSlug: "fern-mix",
    lighting:
      "Bright indirect light or a modest grow light. Temperate species often prefer cooler light levels than tropical ferns and can scorch behind hot glass.",
    watering:
      "Keep the mix evenly moist, like a wrung-out sponge. Let the top layer begin to dry before watering again and reduce watering in cooler months.",
    humidity:
      "Moderate to high, depending on the species. Mosses prefer damp air; ferns and ivy appreciate humidity without a permanent film of water.",
    airflow:
      "Good ventilation is essential. A loose lid, open top or small vented cover keeps air moving and discourages mould while retaining some moisture.",
    temperature:
      "Cool room temperatures, roughly 15–22°C, with a cooler winter period if possible. Avoid hot, stuffy rooms and heat sources.",
    cleanupCrew:
      "Springtails and small isopods in a leaf-litter layer; they recycle dead plant material and help slow mould in bioactive builds.",
    steps: [
      {
        title: "Set a cool, airy container",
        detail:
          "Pick a shallow or medium vessel with a vented or loose cover. Place it where temperatures stay moderate and light is bright but filtered.",
      },
      {
        title: "Create a moisture gradient",
        detail:
          "Add a thin drainage layer, then woodland mix. Mound soil toward the back and keep the front lower so water does not collect in the viewing zone.",
      },
      {
        title: "Plant in layers",
        detail:
          "Place ferns toward the back, ivy at the sides to trail over the edge, and moss cushions around stones and between stems.",
      },
      {
        title: "Add leaf litter and settle",
        detail:
          "Tuck a small amount of leaf litter around plants and mist gently. Leave the cover loose for the first week and watch for condensation or mould.",
      },
      {
        title: "Follow the seasons",
        detail:
          "Water less and keep the build cooler in winter. Trim ivy regularly so it does not shade out mosses and smaller ferns.",
      },
    ],
    avoid: [
      "A completely sealed hot jar for cool-temperate species",
      "Heavy, fertiliser-rich compost",
      "Moss buried under wet leaf litter",
      "Letting ivy trail into pots or gardens where it is not wanted",
    ],
    plantPicks: [
      {
        slug: "hedera-helix",
        why: "A familiar woodland climber and trailer that makes a controlled canopy or edge on a mossy hardscape.",
        caution: "Prune regularly; ivy can dominate and must never be planted outside its native range.",
      },
      {
        slug: "hypnum-cupressiforme",
        why: "Sheet moss creates a soft green carpet over stones and substrate.",
        caution: "Needs cool humidity and airflow; it can brown if baked in hot sun.",
      },
      {
        slug: "dicranum-scoparium",
        why: "Mood moss gives a fine, cushiony woodland-floor texture.",
        caution: "Keep damp but not waterlogged; mist lightly and maintain air exchange.",
      },
      {
        slug: "leucobryum-glaucum",
        why: "Pincushion moss forms pale mounds that read clearly against darker woodland mosses.",
        caution: "Slow to recover from drying out or algae-covered surfaces.",
      },
    ],
    terrariumTypeSlugs: ["semi-open-temperate", "temperate-open", "miniature-forest", "mossarium"],
    guideSlugs: ["drainage-layer", "moss-carpet", "choose-plants", "maintain-terrarium"],
    articleSlugs: ["plants-for-miniature-forest", "moss-growth-and-care", "low-light-terrarium-plants"],
    safetyNote:
      "Do not collect moss, ferns or ivy from wild woodland. Garden ivy cuttings must not be discarded outside; bag them for disposal.",
  },

  desert: {
    title: "Desert terrarium",
    summary:
      "An open, free-draining arid planting that echoes desert conditions: mineral substrate, bright light and long dry intervals between sparse waterings.",
    difficulty: "Beginner to moderate — easy to plant, very easy to overwater.",
    container:
      "Wide, shallow open glass container or trough with no lid. A sealed build traps humidity and quickly rots arid-adapted roots.",
    substrate:
      "Start with a coarse drainage base of pumice or lava rock, then a gritty, low-organic arid mix. Top-dress with mineral grit or coarse sand so the crown stays dry.",
    substrateSlug: "arid-succulent-mix",
    lighting:
      "Bright light, including gentle direct morning sun or a strong grow light. Acclimatise plants gradually to stronger light and protect glass builds from scorching afternoon sun.",
    watering:
      "Water sparingly at the substrate edge, then let the mix dry almost completely. In a shallow open build, a small monthly soak-and-drain is usually safer than frequent misting.",
    humidity:
      "Low. Do not mist; good room airflow matters more than trying to measure low humidity.",
    airflow:
      "Open top with gentle air movement. Place where air is not trapped against a wall or in a sealed cabinet.",
    temperature:
      "Warm days and cooler nights suit many arid succulents. Protect from freezing unless the particular plant is known to be cold-hardy.",
    cleanupCrew:
      "Springtails can help in humid pockets but often struggle in very dry mineral mixes. Remove fallen leaves and keep the surface clean rather than relying on a cleanup crew.",
    steps: [
      {
        title: "Choose a shallow, open vessel",
        detail:
          "A wide bowl or trough gives you a planting surface and evaporative area. Avoid deep vases, narrow jars and anything with a sealing lid.",
      },
      {
        title: "Build a gritty base",
        detail:
          "Add a coarse drainage layer, then arid mix. Keep the substrate level low in the container so the final planting surface sits below the rim and dries freely.",
      },
      {
        title: "Place stones as structure",
        detail:
          "Group two or three rocks with a clear front and back. Hardscape gives the shallow composition height and separates planting pockets.",
      },
      {
        title: "Plant with crowns high",
        detail:
          "Set succulents slightly raised, with their crowns above the grit line. Avoid burying leaves or packing roots tightly into wet soil.",
      },
      {
        title: "Top-dress and wait",
        detail:
          "Cover the surface with mineral grit, leave the planting undisturbed for several days, then water lightly at an edge and let it drain completely.",
      },
    ],
    avoid: [
      "Misting or sealing a desert planting",
      "Peat-heavy, water-retentive compost",
      "Watering directly into the centre of rosettes",
      "Placing shade-adapted ferns or mosses in a desert planting",
    ],
    plantPicks: [
      {
        slug: "haworthia-cooperi",
        why: "A compact rosette succulent with translucent leaf windows that suits a bright, free-draining arid build.",
        caution: "Needs strong light and a real dry cycle; treat it as a desert plant, not a humid terrarium groundcover.",
      },
    ],
    catalogNote:
      "BioTerraLab currently holds one arid-specialist plant record. Other succulents belong in the build only when their own light and water needs are verified — do not substitute shade-loving tropical plants just to fill space.",
    terrariumTypeSlugs: ["open-desert"],
    guideSlugs: ["drainage-layer", "choose-plants", "maintain-terrarium"],
    articleSlugs: ["desert-terrarium-design", "drainage-and-substrate"],
    safetyNote:
      "Never dig wild cacti, succulents or desert stones from protected land. Buy nursery-propagated plants and check local rules before collecting anything from nature.",
  },

  "arctic-polar": {
    title: "Cool polar-inspired moss & stone study",
    summary:
      "A deliberately cool, low and open study that borrows polar colour and texture — moss cushions, grit and stone — without pretending that Arctic or Antarctic flora belongs in a warm terrarium.",
    difficulty: "Moderate — the challenge is keeping a small glass container cool and well ventilated.",
    container:
      "Shallow open or loosely covered glass tray, cool mossarium or wide stone bowl. Avoid sealed tropical jars, which overheat quickly.",
    substrate:
      "A thin drainage layer of grit under a low-nutrient, peat-free moss mix. Keep the substrate shallow and mounded around stones so mosses stay damp but not buried.",
    substrateSlug: "moss-mix",
    lighting:
      "Low to moderate cool light or a dimmable grow light kept well above the glass. Bright hot light in a small volume can overheat the cushion.",
    watering:
      "Mist lightly to keep mosses damp. Let the surface breathe between mistings and never leave standing water in the base.",
    humidity:
      "Moderate to high around the moss surface, balanced by frequent air exchange. Polar habitats are not tropical greenhouses.",
    airflow:
      "Open or loosely covered at all times; choose the airiest spot in a cool room and avoid enclosed cabinets.",
    temperature:
      "Cool room temperatures and a drop at night. Keep away from radiators and sunny windowsills; never freeze a glass container.",
    cleanupCrew:
      "Springtails in established moss cushions. Keep the build clean and remove any mouldy material early.",
    steps: [
      {
        title: "Start with a small open tray",
        detail:
          "A shallow vessel is easier to keep cool and airy than a deep jar. Place it where temperatures stay moderate and light is gentle.",
      },
      {
        title: "Build a thin, gritty base",
        detail:
          "Use a thin drainage layer and a shallow layer of peat-free moss mix. Keep the total depth low so moisture does not sit at the bottom.",
      },
      {
        title: "Make a stone-and-moss miniature",
        detail:
          "Group three or four stones at different angles, then press moss cushions into the gaps. Leave open ground between cushions so air can move.",
      },
      {
        title: "Mist and observe",
        detail:
          "Mist gently, let the surface dry slightly, and watch for yellowing or grey mould. If condensation persists, move the build to a cooler, airier spot.",
      },
      {
        title: "Keep it cool and slow",
        detail:
          "Expect slower growth than a tropical terrarium. Trim dead material and avoid fertiliser; low-nutrient conditions suit mosses better.",
      },
    ],
    avoid: [
      "Sealed jars and hot grow lights",
      "Collecting wild Arctic or Antarctic plants, mosses, lichens or rocks",
      "Rich compost or heavy feeding",
      "Trying to keep penguins, polar bears or other animals in a terrarium",
    ],
    plantPicks: [
      {
        slug: "sphagnum-palustre",
        why: "Bog sphagnum gives a cool, pale-green cushion that holds moisture while staying airy.",
        caution: "Keep it cool and ventilated; it can rot in a warm, stagnant sealed jar.",
      },
      {
        slug: "dicranum-scoparium",
        why: "Mood moss forms neat cushions that work well between stones in a low, cool build.",
      },
      {
        slug: "hypnum-cupressiforme",
        why: "Sheet moss spreads over stone and substrate for a soft, ground-hugging texture.",
      },
      {
        slug: "leucobryum-glaucum",
        why: "Pincushion moss adds pale, rounded mounds that echo tundra cushions.",
      },
    ],
    catalogNote:
      "These are cool temperate mosses used as visual and ecological analogues. True Arctic and Antarctic vascular plants are not ordinary terrarium subjects and must never be collected from the wild.",
    terrariumTypeSlugs: ["mossarium", "temperate-open", "bog"],
    guideSlugs: ["moss-carpet", "maintain-terrarium", "choose-container"],
    articleSlugs: ["moss-growth-and-care", "low-light-terrarium-plants", "mossarium-build"],
    safetyNote:
      "Antarctic and Arctic ecosystems are protected and slow to recover. Learn from them through observation and a temperate moss study — never collect plants, lichens, rocks or animals from polar regions.",
  },

  "cloud-forest": {
    title: "Cloud forest terrarium",
    summary:
      "A cool, mossy, epiphyte-rich planting that echoes cloud forest: mounted ferns and bromeliad-like rosettes, constant mist, and careful airflow to keep moisture moving.",
    difficulty: "Intermediate — high humidity must be balanced with ventilation and good drainage.",
    container:
      "Closed or lidded glass terrarium with a small vent if possible. A taller vessel gives space for mounted epiphytes and trailing roots without touching wet glass.",
    substrate:
      "Use an airy epiphyte-friendly mix for the base, with cork bark or wood for mounted plants. Keep a drainage layer and avoid compacting the mix under the mounts.",
    substrateSlug: "epiphyte-mix",
    lighting:
      "Medium to bright filtered light or a grow light. Cloud forest plants evolved under cloud-filtered light and can scorch easily.",
    watering:
      "Mist often enough to keep mounts and moss damp, but let the surface dry slightly between mistings. Water mounted root balls thoroughly and let them drain.",
    humidity:
      "High, with visible mist for part of the day. If water runs down the glass continuously, reduce misting or open a vent.",
    airflow:
      "Gentle air exchange is essential. Open a vent, leave a small gap, or air the build briefly each day if condensation stays thick.",
    temperature:
      "Cool to mild temperatures, roughly 16–24°C. Avoid hot, stuffy rooms and heat from nearby electronics.",
    cleanupCrew:
      "Springtails in the moist substrate and leaf litter; keep fallen leaves cleared from moss cushions.",
    steps: [
      {
        title: "Choose a tall vented vessel",
        detail:
          "Pick a glass terrarium with a lid you can partly open. A vessel with flat sides gives better views than a round jar that distorts epiphytes.",
      },
      {
        title: "Build drainage and an airy base",
        detail:
          "Add a drainage layer, then a shallow layer of epiphyte mix. Slope the substrate so water moves away from the front glass.",
      },
      {
        title: "Mount epiphytes above the base",
        detail:
          "Soak the mount, tie or pin fern roots to cork or wood, and keep the root ball above the wet substrate so it can dry between mistings.",
      },
      {
        title: "Plant small groundcover",
        detail:
          "Tuck peperomia and small ferns into pockets around the base, leaving moss and wood visible. Avoid burying stems under deep wet litter.",
      },
      {
        title: "Mist, vent and observe",
        detail:
          "Mist in the morning so leaves dry before the cooler night. Watch the glass: light fogging that clears is fine, constant heavy fogging is a warning.",
      },
    ],
    avoid: [
      "Warm stuffy rooms with no air exchange",
      "Mounting epiphytes so they stay permanently waterlogged",
      "Direct hot sun through glass",
      "Collecting wild epiphytes, moss or orchid material",
    ],
    plantPicks: [
      {
        slug: "asplenium-nidus",
        why: "A rosette fern that grows well mounted on wood or set high on a mound, echoing cloud-forest epiphytes.",
        caution: "Keep the crown dry and above the wet substrate.",
      },
      {
        slug: "platycerium-bifurcatum",
        why: "Staghorn fern gives a sculptural mounted form with broad fronds that catch mist.",
        caution: "Needs a sturdy mount and generous airflow around the root ball.",
      },
      {
        slug: "peperomia-caperata",
        why: "Compact glossy leaves make a neat understory plant around the base without crowding the scene.",
      },
      {
        slug: "nephrolepis-exaltata",
        why: "Arching fronds fill the lower and middle layers and tolerate humid, filtered light.",
        caution: "Trim runners so it does not smother smaller plants and moss.",
      },
    ],
    catalogNote:
      "Cloud-forest orchids and bromeliads are mostly absent from the current catalogue. Mounted ferns, peperomia and moss give the structural feel without pretending to be a complete cloud-forest collection.",
    terrariumTypeSlugs: ["closed-tropical", "mossarium", "bioactive-vivarium"],
    guideSlugs: ["mount-epiphytes", "humidity-without-mould", "troubleshoot-terrarium"],
    articleSlugs: ["epiphyte-wall-design", "ferns-for-humid-spaces", "preventing-mold"],
    safetyNote:
      "Epiphytes are slow to recover from wild collection and many are protected. Buy nursery-propagated plants and never strip moss or ferns from cloud-forest trees.",
  },

  wetland: {
    title: "Tropical wetland paludarium",
    summary:
      "A shallow-water planted build that echoes seasonal wetlands: a planted land bank beside a small water volume, with moisture-loving plants at the waterline.",
    difficulty: "Intermediate to advanced — water, land and roots need separate zones and careful maintenance.",
    container:
      "Watertight rimless aquarium or glass paludarium with open or screened top. Plan the water volume and choose a footprint wide enough for both a planted bank and an open water area.",
    substrate:
      "Use paludarium bank mix for the land area, separated from the water with a barrier. Keep soil from leaching directly into the water column.",
    substrateSlug: "paludarium-bank-mix",
    lighting:
      "A planted-tank spectrum light on a consistent daily timer. Avoid direct sun, which causes heat spikes and algae.",
    watering:
      "Top up the water with dechlorinated water of the same temperature; change a portion regularly once the system is running. Keep land-bank roots moist but not waterlogged.",
    humidity:
      "High immediately above the water, with fresh air moving across the surface.",
    airflow:
      "Semi-open or open top with gentle air movement. A small low-powered fan can help if the room is still.",
    temperature:
      "Stable warm tropical room temperature. Use a thermometer and avoid placing the build in direct sun.",
    cleanupCrew:
      "In a cycled freshwater water zone, appropriate aquatic invertebrates can help; follow local rules and never collect from the wild. Springtails and isopods can work on the land bank in a bioactive setup.",
    steps: [
      {
        title: "Plan land and water first",
        detail:
          "Decide where the water will sit and where the planted bank will rise. Build a barrier so soil cannot slide into the water; leave access for maintenance.",
      },
      {
        title: "Build the land bank",
        detail:
          "Shape a gentle slope with paludarium bank mix. Keep the highest planting pockets away from the waterline so roots breathe.",
      },
      {
        title: "Add water and let it settle",
        detail:
          "Add dechlorinated water slowly, top up to the planned line and let sediment settle. Do not add animals while the system is still cloudy or uncycled.",
      },
      {
        title: "Plant the bank and waterline",
        detail:
          "Place ferns and moisture-tolerant plants on the bank, attach aquatic plants to hardscape at the waterline and leave open water visible.",
      },
      {
        title: "Cycle and maintain",
        detail:
          "Run the light on a timer, change part of the water regularly and trim decaying leaves before they foul the water. Never release aquarium life into local waterways.",
      },
    ],
    avoid: [
      "Soil directly touching the water without a barrier",
      "Stocking fish or invertebrates before the water is cycled",
      "Direct sunlight overheating a small water volume",
      "Releasing captive plants or animals into wetlands or rivers",
    ],
    plantPicks: [
      {
        slug: "taxiphyllum-barbieri",
        why: "Java moss attaches to hardscape at and below the waterline, softening the transition between land and water.",
      },
      {
        slug: "anubias-barteri-nana",
        why: "Anubias nana is slow-growing and attaches to rock or wood at the waterline, giving stable structure.",
        caution: "Keep the rhizome above the substrate so it does not rot.",
      },
      {
        slug: "nephrolepis-exaltata",
        why: "Boston fern works on the damp land bank where roots stay moist but not submerged.",
        caution: "Keep fern roots out of standing water.",
      },
    ],
    catalogNote:
      "The current plant catalogue does not include floating wetland specialists or wild fauna. Build the land–water structure first, then choose additional plants with verified paludarium needs.",
    terrariumTypeSlugs: ["paludarium", "bioactive-vivarium"],
    guideSlugs: ["paludarium-land-area", "drainage-layer", "choose-plants"],
    articleSlugs: ["paludarium-waterline-design", "how-often-to-water-a-terrarium"],
    safetyNote:
      "Never collect fish, frogs or plants from wetlands. Never release aquarium plants, animals or water into rivers, lakes or drains.",
  },

  mangrove: {
    title: "Mangrove-inspired tidal paludarium",
    summary:
      "A study of the mangrove waterline — roots, mud and tidal water — best approached as a freshwater paludarium analogue unless you are prepared for the specialist demands of true mangroves.",
    difficulty: "Advanced / specialist — true mangroves need space, brackish water and long-term care beyond a typical terrarium.",
    container:
      "Large watertight paludarium or shallow tank with a separate land zone and open top. True mangroves grow into trees and are not suitable for a small sealed terrarium.",
    substrate:
      "For a freshwater analogue, use paludarium bank mix behind a barrier and attach epiphytes to wood at the waterline. True mangrove culture requires specialised fine mud/sand and salinity management, not standard terrarium soil.",
    substrateSlug: "paludarium-bank-mix",
    lighting:
      "Bright planted-tank light on a consistent timer; strong light supports the plants without overheating a small water volume.",
    watering:
      "Maintain a stable water level with appropriate water chemistry for the plants you actually keep. Do not add marine salt to a standard planted terrarium.",
    humidity:
      "High above the water, with air moving freely across the surface.",
    airflow:
      "Open or screened top with gentle ventilation; avoid stagnant, hot air.",
    temperature:
      "Warm, stable tropical temperatures; avoid direct sun and cold draughts.",
    cleanupCrew:
      "Appropriate aquatic grazers only in a cycled water zone, plus springtails/isopods on a separate land bank. Never collect wild mangrove fauna.",
    steps: [
      {
        title: "Decide which ecosystem you are keeping",
        detail:
          "True mangroves are not a beginner houseplant project. For most homes, choose a freshwater paludarium that evokes the root-and-water structure without claiming to be a mangrove habitat.",
      },
      {
        title: "Build land and water zones",
        detail:
          "Use a barrier to separate bank mix from the water, create exposed roots or vertical wood at the waterline and leave open space for maintenance.",
      },
      {
        title: "Attach waterline plants",
        detail:
          "Tie or wedge Java moss and Anubias to wood near the water surface. Keep rhizomes and crowns out of suffocating mud.",
      },
      {
        title: "Cycle the water slowly",
        detail:
          "Let the system settle, run the light on a timer, make partial water changes and keep fallen leaves out of the water before adding any animals.",
      },
      {
        title: "Choose a tidal rhythm",
        detail:
          "If you later work with true intertidal plants, research species-specific salinity and water-level cycles first. Never experiment with wild-collected material.",
      },
    ],
    avoid: [
      "Adding marine salt to a standard terrarium",
      "Buying wild-collected mangrove seedlings without provenance",
      "Deep mud with no drainage or access",
      "Releasing brackish or freshwater organisms into nature",
    ],
    plantPicks: [
      {
        slug: "taxiphyllum-barbieri",
        why: "Java moss on wood at the waterline suggests the algae-and-epiphyte cover of mangrove roots.",
      },
      {
        slug: "anubias-barteri-nana",
        why: "Anubias nana provides sturdy green leaves at the waterline and tolerates slow growth in a shaded paludarium.",
        caution: "Keep the rhizome above substrate or mud.",
      },
    ],
    catalogNote:
      "No true mangrove species are currently recorded in the BioTerraLab plant database. This blueprint is a freshwater structural analogue, not instructions for keeping mangroves.",
    terrariumTypeSlugs: ["paludarium"],
    guideSlugs: ["paludarium-land-area", "humidity-without-mould"],
    articleSlugs: ["paludarium-waterline-design"],
    safetyNote:
      "Mangroves are protected in many countries. Never collect seedlings, roots or mud from mangrove forests, and never release captive organisms into coastal or freshwater habitats.",
  },

  "coral-reef": {
    title: "Coral reef — an ecosystem to learn from, not a terrarium",
    summary:
      "Coral reefs cannot be kept in a sealed terrarium. Reef-building corals are marine animals with very specific water, light and flow needs; use the field guide to understand the ecosystem, and choose a freshwater paludarium if you want to practise planted water care.",
    difficulty: "Not suitable as a terrarium — marine reef keeping is a separate, specialist aquarium discipline.",
    container:
      "No terrarium equivalent. Coral reef organisms need a marine aquarium with stable salinity, temperature, water movement and mineral balance; a glass box with soil and a lid is not a reef.",
    substrate:
      "Not applicable. Never collect coral skeletons, live rock, reef sand or shells from the wild — reef structures are habitat and are protected in many places.",
    substrateSlug: undefined,
    lighting:
      "Not applicable to a terrarium. If you are curious about reef light needs, study marine aquarium lighting and coral biology before keeping anything alive.",
    watering:
      "Not applicable. Saltwater does not follow the misting, drainage-layer or closed-jar rules of a terrarium.",
    humidity:
      "Not applicable — the reef is underwater, not a humid air space.",
    airflow:
      "Not applicable; marine reef aquariums use water circulation and surface gas exchange instead.",
    temperature:
      "Not applicable to a terrarium. Reef-building corals are sensitive to sea temperature; marine heatwaves cause bleaching.",
    cleanupCrew:
      "Not applicable in a terrarium. Reef aquarium clean-up organisms have their own specialist requirements and must never be collected from the wild.",
    steps: [
      {
        title: "Learn the reef food web",
        detail:
          "Explore the coral, fish, turtle and plankton relationships on this page. Understanding the ecosystem is more useful than trying to cram marine life into a glass box.",
      },
      {
        title: "Keep reef organisms out of a terrarium",
        detail:
          "Corals, reef fish, sea turtles and marine invertebrates cannot live in a sealed terrestrial terrarium. Do not buy them for one.",
      },
      {
        title: "Practise planted water skills instead",
        detail:
          "If you want to manage a living water zone indoors, start with a freshwater paludarium using the existing BioTerraLab guides and a separate watertight container.",
      },
      {
        title: "Support reef conservation",
        detail:
          "Choose reef-safe travel, avoid coral and shell souvenirs, reduce pollution and support marine protected areas and coral-reef monitoring.",
      },
    ],
    avoid: [
      "Trying to keep coral or marine fish in a terrarium",
      "Collecting coral, live rock, shells or reef sand",
      "Using a marine aquarium as a first project without dedicated research",
      "Releasing aquarium organisms into the sea or any wild habitat",
    ],
    plantPicks: [],
    catalogNote:
      "There is no coral or marine reef plant list here because marine reef organisms are outside the scope of a terrarium. See the conservation section for coral-reef protection.",
    terrariumTypeSlugs: ["paludarium"],
    guideSlugs: ["paludarium-land-area", "choose-plants"],
    articleSlugs: ["paludarium-waterline-design"],
    safetyNote:
      "Coral reefs are living ecosystems, not decor. Never remove coral, shells, reef rock or animals from reefs, and never release aquarium life into the ocean.",
  },

  alpine: {
    title: "Alpine rock-garden terrarium",
    summary:
      "A bright, cool, free-draining rock-garden build that echoes alpine slopes: mineral substrate, stone crevices and hardy moss cushions, with excellent airflow and cool nights.",
    difficulty: "Moderate to advanced — alpine plants need light and cool air without overheating.",
    container:
      "Wide, shallow open or semi-open glass terrarium or stone trough with ample drainage and no sealed lid. An open top is important for cool, moving air.",
    substrate:
      "A gritty, mineral-dominant mix with coarse grit or pumice and a small amount of low-organic matter. Build a drainage layer and plant into crevices between stones.",
    substrateSlug: "arid-succulent-mix",
    lighting:
      "Bright light, including some gentle direct sun or a strong grow light. Strong light keeps growth compact, but glass can overheat on sunny afternoons.",
    watering:
      "Water thoroughly at the substrate edge, let the container drain completely, then allow the mix to dry before watering again. Avoid wetting dense cushions in still air.",
    humidity:
      "Low to moderate, with fresh moving air. Alpine plants are not tropical humidity lovers.",
    airflow:
      "Open top and good ventilation at all times. Choose a cool, airy location rather than a sealed shelf.",
    temperature:
      "Cool days and distinctly cooler nights. Keep away from hot windowsills and heating vents.",
    cleanupCrew:
      "Springtails in damp moss pockets; keep fallen material off the foliage and never keep a sodden base.",
    steps: [
      {
        title: "Choose a shallow open trough",
        detail:
          "A wide, shallow container gives root depth without trapping heat and water. Avoid tall sealed vessels.",
      },
      {
        title: "Build a mineral base",
        detail:
          "Add a coarse drainage layer, then gritty mix. Set stones first to create crevices and small ledges before adding plants.",
      },
      {
        title: "Place moss cushions and small plants",
        detail:
          "Tuck moss cushions and suitable small plants into gaps with their crowns above the substrate. Leave bare gravel visible for drainage and contrast.",
      },
      {
        title: "Water and drain",
        detail:
          "Water gently at one corner until the base is damp, then let excess drain. Never leave water standing beneath the planting.",
      },
      {
        title: "Keep it cool and bright",
        detail:
          "Monitor summer heat: move the container to filtered light or a cooler spot if the glass feels hot. Trim brown material and avoid fertiliser.",
      },
    ],
    avoid: [
      "A sealed humid jar",
      "Rich potting compost or poor drainage",
      "Collecting wild alpine plants, edelweiss or rare cushion species",
      "Letting summer sun bake a small glass container",
    ],
    plantPicks: [
      {
        slug: "dicranum-scoparium",
        why: "Mood moss makes compact green cushions between stones, echoing the ground-hugging alpine mat.",
      },
      {
        slug: "hypnum-cupressiforme",
        why: "Sheet moss softens rock edges and holds moisture in small crevices.",
      },
      {
        slug: "leucobryum-glaucum",
        why: "Pincushion moss forms pale hummocks that contrast with gravel and rock.",
      },
    ],
    catalogNote:
      "True alpine wildflowers such as edelweiss are not in the current terrarium plant catalogue and should not be dug from the wild. Moss cushions and a well-drained rock layout create the alpine structure without false claims.",
    terrariumTypeSlugs: ["semi-open-temperate", "temperate-open", "mossarium"],
    guideSlugs: ["drainage-layer", "choose-plants", "mount-epiphytes"],
    articleSlugs: ["plants-for-miniature-forest", "moss-growth-and-care"],
    safetyNote:
      "Alpine plants are slow-growing and protected in many mountain regions. Never collect wild plants, moss or rock from alpine habitats; use cultivated mosses and buy only legally propagated specialist plants.",
  },
};

/** Short, region-specific framing for the biome blueprint above. */
export const REGION_TERRARIUM_NOTES: Record<string, string> = {
  "amazon-rainforest":
    "For an Amazon-inspired build, think layered rainforest rather than a flooded river tank: a closed tropical terrarium with ferns, epiphytes and a damp air space captures the humid forest interior more reliably than trying to recreate seasonal flooding.",
  "congo-basin":
    "Echo the Congo Basin with a warm, shaded, closed tropical planting and a deep leaf-litter layer. Keep the base airflowy — the forest floor is humid, not a swamp.",
  "borneo-rainforest":
    "Use height: mount epiphytes on cork or wood to suggest Borneo's dipterocarp trunks and misty ridges, with a closed vessel and careful venting to balance humidity.",
  "daintree-rainforest":
    "A Daintree-inspired indoor build works best as a lush closed tropical or epiphyte-led terrarium with bright filtered light and a clear foreground, recalling forest meeting a creek.",
  "new-guinea-rainforest":
    "New Guinea's montane forests are cool, wet and mossy. Aim for a closed tropical build with abundant moss and epiphytes and keep it out of hot afternoon sun.",
  "olympic-national-park":
    "Recreate the Hoh Rainforest mood with a cool, ventilated temperate moss-and-fern terrarium: damp moss cushions, ferns and ivy on wood, never a hot sealed tropical jar.",
  "tongass-national-forest":
    "A Tongass-inspired study can use a cool mossarium or boggy temperate tray with sphagnum and moisture-loving ferns. Keep the glass cool and air moving.",
  "bialowieza-forest":
    "Think old-growth woodland floor: a semi-open temperate terrarium with ferns, ivy, moss and leaf litter, allowed a cooler winter rhythm and never baked in strong heat.",
  "fiordland":
    "A Fiordland-inspired build is a cool, wet fern-and-moss terrarium with good ventilation. Keep it away from heat sources and avoid sealed tropical conditions.",
  "sahara-desert":
    "For a Sahara-inspired build, choose an open shallow desert terrarium with a gritty mix and sparse watering. Strong light and complete drying cycles matter far more than decoration.",
  "taklamakan-desert":
    "The Taklamakan is a cold-winter desert. An open, very free-draining build with bright light and cool nights comes closer than a hot sealed container; water only after full drying.",
  "gobi-desert":
    "A Gobi-inspired indoor version is an open, gravel-mulched arid planting with plenty of airflow. Keep organic matter low and never mist.",
  "atacama-desert":
    "Atacama aridity is extreme: make the substrate mostly mineral grit, leave the top open and water sparingly. Indoor humidity is already higher than the desert, so drainage is the priority.",
  "namib-desert":
    "Use coarse sand and grit in a shallow open container with strong light and long dry intervals to evoke the Namib's dune fields without rotting the roots.",
  "mojave-desert":
    "A Mojave-inspired build should be an open, sunlit arid trough with a gravel top-dress and ample air movement. Avoid closed glass and rich soil.",
  svalbard:
    "Svalbard's tundra is cool, short-season and exposed. Use a cool, open moss-and-stone study with low light and strong ventilation; do not expect Arctic plants to thrive in a warm jar.",
  greenland:
    "Greenland's ice-free fringe is tundra and polar desert. A cool mossarium or rock study with low moss cushions and pale stone is a more honest indoor analogue than tropical planting.",
  "arctic-tundra":
    "For an Arctic tundra feel, make a shallow cool moss bog with sphagnum and moss cushions, open to air and kept away from heat. Avoid rich soil and fertiliser.",
  "antarctic-peninsula":
    "Antarctica has only two native flowering plants and is protected by the Antarctic Treaty. Learn through a cool temperate moss-and-stone model; never collect Antarctic material.",
  "mcmurdo-dry-valleys":
    "The Dry Valleys are a polar desert with almost no vascular plants. A minimal cool moss-and-gravel study can teach the idea of scarce water and slow life without imitating a warm wet terrarium.",
  "monteverde-cloud-forest":
    "Monteverde-inspired builds need cool temperatures, high humidity and constant gentle air exchange. Mount ferns on cork, keep the base airy and avoid stuffy rooms.",
  pantanal:
    "A Pantanal-inspired build is a shallow-water paludarium with a planted bank and open water. Keep the water cycled and separate from soil; leave out wild animals.",
  sundarbans:
    "True mangrove conditions are too specialised for most terrariums. A freshwater paludarium with Java moss and Anubias on wood at the waterline captures the root-zone idea more responsibly.",
  "great-barrier-reef":
    "Coral reefs are marine ecosystems, not terrarium subjects. Use the guide to understand reef ecology and consider a freshwater planted paludarium if you want to care for a water zone.",
  "swiss-alps":
    "An Alpine-inspired indoor build should be open, bright, gritty and cool, with moss cushions between stones. Avoid sealed humid builds and never collect wild alpine plants.",
};

export interface TerrariumConditionRow {
  key: "container" | "substrate" | "lighting" | "watering" | "humidity" | "airflow" | "temperature" | "cleanupCrew";
  label: string;
  value: string;
}

/** Condition rows shared by the regional build guide and the biome landing page. */
export function getTerrariumConditions(guide: TerrariumGuide): TerrariumConditionRow[] {
  return [
    { key: "container", label: "Container & enclosure", value: guide.container },
    { key: "substrate", label: "Substrate & drainage", value: guide.substrate },
    { key: "lighting", label: "Light", value: guide.lighting },
    { key: "watering", label: "Watering", value: guide.watering },
    { key: "humidity", label: "Humidity", value: guide.humidity },
    { key: "airflow", label: "Airflow", value: guide.airflow },
    { key: "temperature", label: "Temperature", value: guide.temperature },
    { key: "cleanupCrew", label: "Cleanup crew", value: guide.cleanupCrew },
  ];
}

export function getTerrariumGuide(biome: WorldBiomeId): TerrariumGuide {
  return TERRARIUM_GUIDES[biome];
}

export function getRegionTerrariumNote(slug: string): string | undefined {
  return REGION_TERRARIUM_NOTES[slug];
}
