import type { EditorialConfidence } from "../../../src/types/content";
import type { SeedDocument } from "./helpers";
import { REVIEW_DATE, body, isoDate, pt, ref, slug } from "./helpers";
import { sourceRefs } from "./sources";
import { categoryRef, tagRefs } from "./taxonomy";

interface ArticleInput {
  id: string;
  title: string;
  summary: string;
  category: string;
  tags: string[];
  reading: number;
  difficulty: "beginner" | "intermediate" | "advanced";
  plants?: string[];
  guides?: string[];
  articles?: string[];
  sources?: string[];
  featured?: boolean;
  confidence?: EditorialConfidence;
  content: unknown[];
}

function article(i: ArticleInput): SeedDocument {
  return {
    _id: `article-${i.id}`,
    _type: "article",
    title: i.title,
    slug: slug(i.id),
    summary: i.summary,
    author: ref("author-editorial-team"),
    category: categoryRef(i.category),
    tags: tagRefs(...i.tags),
    readingTime: i.reading,
    difficulty: i.difficulty,
    relatedPlants: (i.plants ?? []).map((p) => ref(`plant-${p}`)),
    relatedGuides: (i.guides ?? []).map((g) => ref(`guide-${g}`)),
    relatedArticles: (i.articles ?? []).map((a) => ref(`article-${a}`)),
    body: body(i.content),
    editorialConfidence: i.confidence ?? "well-supported",
    status: "published",
    publishedAt: isoDate(50),
    updatedAt: isoDate(9),
    lastReviewedAt: REVIEW_DATE,
    sources: sourceRefs(...(i.sources ?? ["abg-vivarium", "wsu-houseplants"])),
    featured: i.featured ?? false,
    seo: { metaDescription: i.summary.slice(0, 180) },
  };
}

export const articles: SeedDocument[] = [
  article({
    id: "beginner-closed-terrarium",
    title: "A Beginner's Guide to Building a Closed Terrarium",
    summary:
      "What a closed terrarium actually is, why it works, and the build decisions that decide whether it thrives or turns into a jar of mould.",
    category: "build-and-setup",
    tags: ["beginner", "closed-terrarium", "drainage"],
    reading: 12,
    difficulty: "beginner",
    plants: ["ficus-pumila", "fittonia-albivenis", "hypnum-cupressiforme"],
    guides: ["build-closed-terrarium", "drainage-layer", "choose-plants"],
    articles: ["open-vs-closed", "drainage-and-substrate", "how-often-to-water-a-terrarium"],
    featured: true,
    content: [
      pt.p(
        "A closed terrarium is a transparent container with a lid, planted so that moisture cycles inside rather than escaping. It is a small greenhouse, and like any greenhouse it works because water is recycled rather than replaced.",
      ),
      pt.h2("Why it works"),
      pt.p(
        "Plants take up water through their roots and release it through their leaves. In a sealed container that vapour condenses on the cooler glass and runs back into the substrate. The result is a humid environment that needs very little watering.",
      ),
      pt.p(
        "The catch is that there is no escape route for excess water. A closed system that is too wet stays too wet. Most beginner failures are water problems, not plant problems.",
      ),
      pt.h2("The three layers"),
      pt.table("Layer functions", [
        ["Layer", "Typical depth", "Job"],
        ["Drainage", "2–4 cm", "Collects excess water, keeps roots out of it"],
        ["Substrate", "5–8 cm", "Holds moisture and air around roots"],
        ["Surface", "0–2 cm", "Moss, litter and planting"],
      ]),
      pt.p(
        "The drainage layer needs a mesh separation, or substrate will wash into it and block the air spaces. This is the single most common construction mistake.",
      ),
      pt.diagram(
        "closed-layers",
        "The closed system, in section",
        "Water evaporates from the substrate, condenses on the cooler glass and returns to the root zone. The drainage layer is a buffer, not a watering schedule.",
      ),
      pt.h2("Choosing plants"),
      pt.p(
        "Stick to species that tolerate high humidity and modest light: creeping fig, Fittonia, Peperomia, small ferns and moss. Succulents and carnivorous plants do not belong in a sealed tropical jar. A classic mistake is treating a terrarium as a place for any attractive small plant.",
      ),
      pt.callout(
        "tip",
        "Plant less than you want to",
        "Everything grows toward the glass. Leave 2–3 cm of clear space around the foliage and plan to prune.",
      ),
      pt.h2("The first month"),
      pt.p(
        "Expect condensation. Expect a little surface mould. Vent the container for a few minutes a day and resist the urge to water. If the glass stays wet all day, open the lid wider. If it stays dry, add a small amount of water and close it.",
      ),
      pt.h2("A realistic maintenance routine"),
      pt.ul([
        "Weekly: check smell, condensation and dead leaves.",
        "Monthly: trim growth away from the glass.",
        "Seasonally: check the drainage layer and replace litter.",
      ]),
      pt.p(
        "A closed terrarium is not maintenance-free, but it is low-maintenance once balanced. The skill is observation: reading the glass and the substrate rather than following a watering calendar.",
      ),
      pt.h2("What to buy before you plant"),
      pt.ul([
        "A clear container with a lid you can open. Avoid narrow necks that make planting and pruning impossible.",
        "A drainage layer: washed gravel, pumice or leca, plus a mesh sheet that keeps substrate out of it.",
        "A free-draining substrate that still holds moisture. A peat-free mix with bark, coir and pumice is easier to manage than garden soil.",
        "Small, humidity-tolerant plants. Buy for the mature spread, not the pot size.",
        "Long tweezers, a spray bottle and a paper towel. These are the maintenance tools you will actually use.",
      ]),
      pt.h2("How wet should a closed terrarium be?"),
      pt.p(
        "The substrate should feel like a wrung-out sponge, not a wet handful. After planting, mist the surface once and let the system settle for a day. If condensation clears from the glass within a few hours, the balance is close. If the glass stays fogged all day, open the lid for longer and stop adding water.",
      ),
      pt.p(
        "Do not judge by a calendar. Judge by the glass, the smell and the substrate. A healthy closed terrarium has a short condensation cycle and a clean, earthy smell. A sour smell or standing water is a sign that the system needs more air, less water or both.",
      ),
      pt.h2("Common questions"),
      pt.h3("Do I need a drainage layer?"),
      pt.p(
        "It is the safest default. The drainage layer gives excess water somewhere to go and keeps roots out of a saturated zone. It is not a substitute for a free-draining mix, and it cannot rescue a container that is watered like a houseplant.",
      ),
      pt.h3("How often should I open a closed terrarium?"),
      pt.p(
        "Open it when the glass stays wet, when you see fresh mould, or when you need to prune. In a stable, well-planted system that may be once a week for a few minutes. In a new build, daily venting for the first two weeks is a reasonable start.",
      ),
      pt.h3("Why is there mould in my terrarium?"),
      pt.p(
        "Fresh organic matter, high humidity and still air are ideal for fungi. Remove the visible mould, vent the container, stop misting and let the surface dry back. If it returns within days, the system is still too wet or too still.",
      ),
      pt.h3("Can I use succulents in a closed terrarium?"),
      pt.p(
        "No. Succulents and carnivorous bog plants need more airflow and a different moisture regime. A sealed tropical jar will usually rot them. Match the plant to the enclosure, not the other way around.",
      ),
    ],
  }),
  article({
    id: "open-vs-closed",
    title: "Open vs Closed Terrariums: Choosing the Right Environment",
    summary:
      "The lid is the most important design decision in a terrarium. How open and closed systems differ in humidity, airflow, plant choice and maintenance.",
    category: "ecology-and-science",
    tags: ["open-terrarium", "closed-terrarium", "humidity"],
    reading: 9,
    difficulty: "beginner",
    guides: ["build-closed-terrarium", "choose-plants"],
    articles: ["beginner-closed-terrarium", "preventing-mold", "how-often-to-water-a-terrarium"],
    content: [
      pt.p(
        "The difference between an open and a closed terrarium is not a style choice. It changes the humidity, the airflow, the plants that can survive and the amount of work required.",
      ),
      pt.table("Open vs closed", [
        ["Factor", "Closed", "Open"],
        ["Humidity", "75–95%", "Room humidity, 40–60%"],
        ["Airflow", "Very low", "Constant"],
        ["Watering", "Rarely and sparingly", "More often, dries faster"],
        ["Typical plants", "Ferns, moss, tropical foliage", "Succulents, bromeliads, grasses"],
        ["Main risk", "Mould and rot", "Drying out"],
      ]),
      pt.diagram(
        "open-vs-closed",
        "The lid changes the job",
        "Closed systems recycle water but trap still air. Open systems exchange air but dry faster. Semi-open is the middle ground.",
      ),
      pt.h2("Closed systems"),
      pt.p(
        "A closed terrarium is best for plants that evolved in humid understories. The stable moisture makes them easy to keep once established, but it leaves no margin for overwatering. Ventilation must be designed in, even if it is only a daily lid-lift.",
      ),
      pt.h2("Open systems"),
      pt.p(
        "An open container is easier to plant and harder to keep humid. It suits succulents, bromeliads, carnivorous bog plants and anything that resents stagnant air. Watering becomes a regular task rather than an occasional one.",
      ),
      pt.h2("The middle ground"),
      pt.p(
        "Semi-open builds, with a vented lid or a partial cover, are often the most forgiving. They hold humidity while allowing air exchange, which reduces both mould and desiccation. For ferns and temperate mosses, a vented container is usually a better choice than a sealed one.",
      ),
      pt.callout(
        "note",
        "Match the lid to the plant, not the room",
        "A beautiful sealed jar is the wrong home for a succulent, no matter how good it looks on a shelf. Choose the enclosure after choosing the plant group.",
      ),
      pt.h2("A practical rule"),
      pt.p(
        "If the plant's natural habitat is a rainforest floor, use a closed or semi-open container. If it comes from a dry, bright or breezy place, leave the top open. The further you move from that match, the more maintenance the display will demand.",
      ),
      pt.h2("How to choose for your room"),
      pt.p(
        "The lid is only one variable. A bright windowsill with dry air will push even a closed system toward faster water loss; a dim, still corner makes an open system harder to keep humid. Look at the room before choosing the enclosure.",
      ),
      pt.ul([
        "If the room is dry and bright, a semi-open or closed container holds moisture more reliably.",
        "If the room is humid and still, an open or vented container reduces mould risk.",
        "If you travel often, a closed or semi-open system is more forgiving than an open bowl.",
        "If you want to keep succulents or carnivorous bog plants, plan for an open top and more frequent watering.",
      ]),
      pt.h2("Common questions"),
      pt.h3("Which is better for beginners?"),
      pt.p(
        "A semi-open container is usually the most forgiving starting point. It holds enough humidity for ferns and tropical foliage while still allowing some air exchange. A fully sealed jar leaves no margin for overwatering.",
      ),
      pt.h3("Can I convert an open terrarium to closed?"),
      pt.p(
        "Only if the plants and substrate suit a humid system. Adding a lid to an open succulent bowl traps moisture and usually leads to rot. Convert the plant list and substrate first, then add the lid.",
      ),
      pt.h3("Do closed terrariums need a drainage layer?"),
      pt.p(
        "Yes, as a safe default. A drainage layer gives excess water somewhere to go and keeps roots out of standing water. It does not replace a free-draining substrate or careful watering.",
      ),
    ],
  }),
  article({
    id: "drainage-and-substrate",
    title: "Understanding Drainage Layers and Substrate",
    summary:
      "Why a drainage layer is not a substitute for a good mix, what the components actually do, and how to read a substrate recipe.",
    category: "materials-and-substrates",
    tags: ["drainage", "substrate", "beginner"],
    reading: 8,
    difficulty: "beginner",
    guides: ["drainage-layer", "build-closed-terrarium"],
    articles: ["beginner-closed-terrarium", "preventing-mold", "how-often-to-water-a-terrarium"],
    content: [
      pt.p(
        "Terrarium substrate advice is full of confident ratios and very little explanation. The ratios matter, but only because of what each component does. Once you understand the jobs, you can adapt any recipe.",
      ),
      pt.h2("Four jobs"),
      pt.ul([
        "Hold moisture without becoming saturated.",
        "Let air reach the roots.",
        "Keep structure over months and years.",
        "Support the plants physically.",
      ]),
      pt.p(
        "No single material does all four well. Coco coir holds water but compacts. Bark creates air space but dries quickly. Pumice drains but holds no nutrients. A mix works because the components compensate for each other.",
      ),
      pt.h2("Reading a ratio"),
      pt.p(
        "A recipe written as 3:2:2 means three parts of the first ingredient, two of the second and two of the third, by volume. The total is seven parts. To fill four litres, divide by seven and multiply each part by 0.57 litres.",
      ),
      pt.callout(
        "tip",
        "Use the substrate calculator",
        "Recipes in parts are easy to scale wrongly. The calculator converts a target volume and a ratio into litres and a shopping list.",
      ),
      pt.h2("Drainage is a separate system"),
      pt.p(
        "A drainage layer collects water that leaves the substrate. It does not improve the mix itself. If the substrate holds too much water, the reservoir fills and stays full. The fix is a better mix and less water, not a deeper layer of stone.",
      ),
      pt.h2("Charcoal, sand and the myths"),
      pt.p(
        "Activated charcoal adsorbs some compounds but saturates quickly and cannot oxygenate a waterlogged root zone. Fine sand is often recommended as a drainage layer but actually reduces air space. Use coarse materials and keep the charcoal thin and optional.",
      ),
      pt.h2("When to replace it"),
      pt.p(
        "Organic components break down. In a closed container, a mix may last two to three years before it compacts enough to need rebuilding. A sour smell, persistent waterlogging or a sunken substrate line are signs that the structure has gone.",
      ),
    ],
  }),
  article({
    id: "plants-for-miniature-forest",
    title: "How to Choose Plants for a Miniature Forest",
    summary:
      "Scale, light and growth habit decide whether a planting reads as a forest. A practical approach to building layers that survive.",
    category: "design-and-inspiration",
    tags: ["closed-terrarium", "low-light", "ferns"],
    reading: 8,
    difficulty: "intermediate",
    plants: ["nephrolepis-exaltata", "ficus-pumila", "hypnum-cupressiforme", "asplenium-nidus"],
    guides: ["choose-plants", "planting-terrarium"],
    articles: ["beginner-closed-terrarium", "ferns-for-humid-spaces"],
    content: [
      pt.p(
        "A miniature forest is a trick of scale. The viewer has to believe that the trunks are trees, the ferns are understory and the moss is the forest floor. Plant choice does most of that work.",
      ),
      pt.h2("Build in three layers"),
      pt.p(
        "A convincing forest has a canopy, a mid-layer and a floor. Skip one and the planting reads as a collection of houseplants. Each layer should use plants with visibly different leaf size and growth habit.",
      ),
      pt.table("Forest layers", [
        ["Layer", "Role", "Example plants"],
        ["Canopy", "Vertical structure and shade", "Ficus pumila, small Philodendron"],
        ["Understory", "Texture and depth", "Boston fern, Asplenium"],
        ["Floor", "Carpet and litter", "Moss, Fittonia, Selaginella"],
      ]),
      pt.h2("Scale beats rarity"),
      pt.p(
        "A common fern at the right scale looks better than a rare plant that is too large. Choose small-leaved forms and young plants. A single large leaf can ruin the illusion of a forest.",
      ),
      pt.h2("Light reaches the floor"),
      pt.p(
        "A dense canopy that looks right on day one will starve the moss within months. Leave a gap in the planting, keep the tallest growth at the back, and prune to let light through. In a small container, this is the difference between a lasting scape and a slow decline.",
      ),
      pt.callout(
        "caution",
        "Do not mix deserts and rainforests",
        "A succulent on the forest floor will rot; a fern in a dry desert bowl will crisp. Compatibility is about conditions, not aesthetics.",
      ),
      pt.h2("Let it grow in"),
      pt.p(
        "Plant with space between the layers and let the scape mature. The first month will look sparse. By month three the moss will have knitted and the ferns will have produced new fronds, and the proportions will be closer to what you imagined.",
      ),
    ],
  }),
  article({
    id: "moss-growth-and-care",
    title: "Moss in Terrariums: Growth, Moisture and Care",
    summary:
      "Moss is not a low-light carpet that looks after itself. How it absorbs water, why it browns, and what actually helps it establish.",
    category: "moss-and-ferns",
    tags: ["moss", "high-humidity", "closed-terrarium"],
    reading: 9,
    difficulty: "intermediate",
    plants: ["hypnum-cupressiforme", "dicranum-scoparium", "leucobryum-glaucum", "sphagnum-palustre"],
    guides: ["moss-carpet", "humidity-without-mould"],
    articles: ["beginner-closed-terrarium", "ferns-for-humid-spaces"],
    featured: true,
    sources: ["grower-observation"],
    content: [
      pt.p(
        "Moss is the most-used and least-understood plant in terrarium culture. It has no roots, no flowers and no vascular system. It absorbs water and nutrients directly through its leaves, which is why surface conditions matter more than substrate.",
      ),
      pt.h2("How moss takes up water"),
      pt.p(
        "Most mosses dry out and rehydrate repeatedly in nature. They can survive desiccation, but repeated cycles cost energy. In a terrarium the goal is stable, high humidity with brief air exchange, not a wet-dry cycle.",
      ),
      pt.h2("Why moss turns brown"),
      pt.table("Symptom", [
        ["Symptom", "Likely cause"],
        ["Crispy, pale brown patches", "Dried out or too much direct light"],
        ["Dark, mushy brown areas", "Waterlogged base, stagnant air"],
        ["White crust on tips", "Hard water deposits"],
        ["Green edges, dead centre", "Centre stayed wet while edges dried"],
      ]),
      pt.h2("Establishment"),
      pt.p(
        "Press moss firmly onto a damp surface. Contact is essential. Keep it covered for the first two weeks and mist lightly every few days. Do not fertilise; excess nutrients feed algae and mould.",
      ),
      pt.callout(
        "tip",
        "Use mineral-poor water",
        "Rainwater or distilled water avoids the white deposits that make a carpet look old before its time.",
      ),
      pt.h2("Choosing species"),
      pt.p(
        "Temperate mosses such as Hypnum and Dicranum suit cooler, airier builds. Tropical species tolerate warmer sealed containers. Sphagnum is a bog moss and behaves differently again: it wants saturation and is better used around roots than as a dry carpet.",
      ),
      pt.h2("The honest limits"),
      pt.p(
        "Some mosses simply will not adapt to indoor conditions. Wild-collected cushions often fail, and no amount of misting fixes a species that needs cool, moving air. Start with small quantities and see what establishes before investing in a full carpet.",
      ),
    ],
  }),
  article({
    id: "ferns-for-humid-spaces",
    title: "Ferns for Humid Miniature Ecosystems",
    summary:
      "Ferns bring structure and movement to a terrarium, but they need air as well as moisture. A species-by-species look at the common choices.",
    category: "moss-and-ferns",
    tags: ["ferns", "high-humidity", "closed-terrarium"],
    reading: 9,
    difficulty: "intermediate",
    plants: ["nephrolepis-exaltata", "asplenium-nidus", "adiantum-raddianum", "davallia-tyermannii"],
    guides: ["choose-plants", "mount-epiphytes"],
    articles: ["plants-for-miniature-forest", "moss-growth-and-care"],
    content: [
      pt.p(
        "Ferns are the natural canopy of a humid miniature landscape. They provide scale, movement and a depth that broad-leaved tropicals cannot match. They are also less forgiving than their soft appearance suggests.",
      ),
      pt.h2("The common mistake"),
      pt.p(
        "Ferns are often placed in sealed containers because they like humidity. But most ferns also need moving air. A sealed jar with wet fronds against the glass is a recipe for rot. Semi-open containers with a vent usually produce better results.",
      ),
      pt.h2("Species notes"),
      pt.h3("Nephrolepis exaltata (Boston fern)"),
      pt.p(
        "Fast and forgiving, but large. It needs vertical room and a vent. Best in a container at least 40 cm tall, where the fronds can arch without pressing against a lid.",
      ),
      pt.h3("Asplenium nidus (bird's nest fern)"),
      pt.p(
        "Architectural and slow. The crown must stay above the substrate and must never fill with water. Plant it high and water around it, not into it.",
      ),
      pt.h3("Adiantum raddianum (maidenhair fern)"),
      pt.p(
        "Beautiful and demanding. It needs constant moisture, soft water and stable humidity. It is not a plant for someone who opens the container once a week and forgets to close it.",
      ),
      pt.h3("Davallia tyermannii (rabbit's foot fern)"),
      pt.p(
        "An epiphyte with a creeping rhizome. It grows best mounted on cork or wood, with the rhizome exposed to air and the roots kept barely damp.",
      ),
      pt.callout(
        "caution",
        "Water the root zone, not the crown",
        "Water sitting in a fern crown causes rot that is often mistaken for underwatering, because the fronds collapse in the same way.",
      ),
      pt.h2("Feeding and repotting"),
      pt.p(
        "Ferns in a terrarium rarely need feeding. If growth is pale and slow after a year, a very dilute liquid feed once in spring is enough. Repot or divide when the root ball fills the container, usually every two years.",
      ),
    ],
  }),
  article({
    id: "preventing-mold",
    title: "Preventing Mould in a Terrarium",
    summary:
      "Mould is a symptom of wet, still, nutrient-rich conditions. How to tell harmless surface bloom from a system that is going anaerobic.",
    category: "troubleshooting",
    tags: ["mould", "humidity", "drainage"],
    reading: 10,
    difficulty: "beginner",
    guides: ["humidity-without-mould", "troubleshoot-terrarium"],
    articles: ["beginner-closed-terrarium", "drainage-and-substrate"],
    featured: true,
    content: [
      pt.p(
        "Almost every new terrarium grows some mould in the first two weeks. That is normal: fresh organic matter, high humidity and still air are ideal conditions for fungi. The question is whether it settles or takes over.",
      ),
      pt.h2("Harmless or not?"),
      pt.table("What you see", [
        ["What you see", "What it usually means", "What to do"],
        ["Thin white fuzz on fresh soil", "Early colonisation", "Remove, vent, wait"],
        ["Grey-green fuzz on wood", "Damp wood with no airflow", "Increase air movement, dry the surface"],
        ["Sour smell, black patches", "Anaerobic substrate", "Rebuild or remove affected area"],
        ["Mould returning within days", "System too wet and too still", "Reduce water, increase venting"],
      ]),
      pt.h2("The three causes"),
      pt.ul([
        "Too much water in the substrate.",
        "Too little air exchange.",
        "Too much fresh organic material at once.",
      ]),
      pt.p(
        "Fixing only one of the three rarely works. A wet substrate with good airflow still grows mould; a dry substrate with no airflow still goes stale.",
      ),
      pt.h2("What actually helps"),
      pt.p(
        "Remove visible mould with a paper towel, vent the container, stop misting and let the surface dry back. Add springtails if the system is bioactive. Do not spray fungicide into a terrarium; it disrupts the system and is rarely appropriate indoors.",
      ),
      pt.diagram(
        "mould-cycle",
        "Mould is a balance problem, not a stain",
        "Remove the visible patch, then change the conditions that let it return: surface moisture, air exchange and decaying organic matter.",
      ),
      pt.callout(
        "note",
        "Charcoal will not save a wet jar",
        "Activated charcoal adsorbs some compounds, but it cannot create oxygen or remove standing water. Treat it as a small optional layer, not a cure.",
      ),
      pt.h2("Prevention by design"),
      pt.p(
        "Build with a drainage layer, a free-draining mix and a lid that can be opened. Leave space between plants. In a new build, vent daily for the first two weeks and only close the container fully once the condensation cycle is stable.",
      ),
      pt.h2("A 14-day recovery plan"),
      pt.ol([
        "Day 1: remove visible mould with a paper towel. Do not scrub it into the substrate.",
        "Day 1: stop misting and open the lid. Wipe condensation from the glass if it is heavy.",
        "Days 2–4: leave the lid partly open for a few hours a day and let the surface dry back.",
        "Days 5–7: remove dead leaves and any soft, brown plant material. Check that the drainage layer is not full of water.",
        "Days 8–14: close the lid for longer periods and watch the condensation cycle. If mould returns, repeat the drying phase.",
      ]),
      pt.p(
        "If the substrate smells sour, black patches appear or the drainage layer is stagnant, the problem is deeper than surface mould. Remove the affected area or rebuild the wet layer rather than masking it with more charcoal.",
      ),
      pt.h2("Mould, algae or something else?"),
      pt.p(
        "Not every green or white patch is the same problem. A thin white fuzz on fresh soil is usually early fungal colonisation. Green film on glass or standing water is algae and points to light plus moisture. A sour smell and black, slimy substrate point to anaerobic conditions, which need a rebuild rather than a spot treatment.",
      ),
      pt.ul([
        "White fuzz on the surface: remove it, increase airflow and let the surface dry.",
        "Green film on glass: reduce standing water and clean the glass; algae needs light and moisture.",
        "Sour smell or black slime: remove the affected substrate and rebuild the drainage zone.",
        "Mould on dead leaves: remove the leaves; decaying tissue is the food source.",
      ]),
      pt.h2("Common questions"),
      pt.h3("Is terrarium mould harmful?"),
      pt.p(
        "Most early surface mould is not a health emergency, but it is a signal that the balance is off. Do not let it spread into the substrate or onto living tissue. Remove it, correct the moisture and airflow, and watch whether it returns.",
      ),
      pt.h3("Will springtails get rid of mould?"),
      pt.p(
        "Springtails eat mould and decaying organic matter, but they do not fix standing water or stagnant air. They are part of a bioactive system, not a substitute for ventilation and a free-draining substrate.",
      ),
      pt.h3("Should I use hydrogen peroxide or fungicide?"),
      pt.p(
        "Avoid spraying fungicide into a planted terrarium. It disrupts the system and is rarely appropriate indoors. A spot treatment may damage moss and beneficial organisms. Mechanical removal plus moisture and airflow correction is the safer first response.",
      ),
      pt.h3("How long does mould last in a new terrarium?"),
      pt.p(
        "Some surface bloom in the first two weeks is common. It should decline as the system settles and the surface dries between mistings. Mould that keeps returning after a month is a design or watering problem, not a phase.",
      ),
    ],
  }),
  article({
    id: "plan-naturalistic-paludarium",
    title: "How to Plan a Naturalistic Paludarium",
    summary:
      "A paludarium has to work as a landscape and as a water system. Planning the bank, water flow and sight lines before buying anything.",
    category: "design-and-inspiration",
    tags: ["paludarium", "hardscape", "drainage"],
    reading: 10,
    difficulty: "advanced",
    plants: ["anubias-barteri-nana", "taxiphyllum-barbieri", "nephrolepis-exaltata"],
    guides: ["paludarium-land-area", "cleanup-crew"],
    articles: ["open-vs-closed", "drainage-and-substrate", "how-often-to-water-a-terrarium"],
    sources: ["abg-vivarium", "grower-observation"],
    content: [
      pt.p(
        "A naturalistic paludarium is not a terrarium with a puddle. It is a landscape in which water and land are both designed. Get the structure wrong and no amount of planting will fix it.",
      ),
      pt.h2("Start with the sight line"),
      pt.p(
        "Decide where the viewer stands and what they should see first. A common composition puts the water in the foreground, a steep bank behind it and emergent wood crossing the two. The bank should not hide the water, and the water should not look like a gap.",
      ),
      pt.h2("Design the water system"),
      pt.ul([
        "Where does water enter and leave the visible area?",
        "How will you siphon or drain the water?",
        "Is there a filter, and can you reach it?",
        "Will the water surface stay clear of soil?",
      ]),
      pt.p(
        "Small paludaria are less stable than large ones. A 60 cm tank gives you room for a filter, a bank and a water volume that does not swing every time you top it up.",
      ),
      pt.h2("Build the bank from rock"),
      pt.p(
        "Soil alone will slump and cloud the water. Use lava rock in mesh bags to build the core, then cap it with a bank mix and mesh. The bank should be at least 5 cm above the waterline and slope back into the land area.",
      ),
      pt.callout(
        "caution",
        "Leave an access point",
        "A paludarium with no way to reach the drainage layer or filter becomes a maintenance problem within a month. Plan the access before the hardscape is fixed.",
      ),
      pt.h2("Planting for depth"),
      pt.table("Planting zones", [
        ["Zone", "Conditions", "Suitable plants"],
        ["Submerged", "Low light, constant water", "Anubias, Fissidens, Java moss"],
        ["Splash zone", "Wet roots, humid air", "Java moss, Christmas moss, ferns"],
        ["Bank", "Moist substrate, high humidity", "Ferns, Fittonia, Selaginella"],
        ["Upper hardscape", "Airy, bright", "Bromeliads, epiphytic ferns"],
      ]),
      pt.h2("Let it cycle"),
      pt.p(
        "Run the water system for at least two weeks before adding animals. The tank needs time for biofilm and plant roots to establish. Test the water, adjust the flow and only then consider livestock.",
      ),
      pt.h2("The honest summary"),
      pt.p(
        "A paludarium is the most demanding common format. It rewards planning and punishes improvisation. If this is your first build, start with a closed terrarium, then a semi-open one, and move to water once the basics are second nature.",
      ),
    ],
  }),
  article({
    id: "how-often-to-water-a-terrarium",
    title: "How Often Should You Water a Terrarium?",
    summary:
      "A practical answer for closed, semi-open and open terrariums: read the condensation cycle, check the substrate, and stop watering on a calendar.",
    category: "plant-care",
    tags: ["humidity", "closed-terrarium", "beginner"],
    reading: 9,
    difficulty: "beginner",
    plants: ["ficus-pumila", "fittonia-albivenis", "hypnum-cupressiforme"],
    guides: ["humidity-without-mould", "build-closed-terrarium", "choose-plants"],
    articles: ["beginner-closed-terrarium", "open-vs-closed", "preventing-mold"],
    content: [
      pt.p(
        "Most terrarium watering advice fails because it starts with a number: mist twice a week, water every ten days, add a cup a month. A sealed jar and an open bowl do not lose water at the same rate. The substrate, the room and the plant mass all change the answer.",
      ),
      pt.p(
        "The useful question is not “how often?” but “how wet is it right now?” Read the container before you pick up the spray bottle.",
      ),
      pt.h2("The short answer"),
      pt.table("Watering by enclosure type", [
        ["Enclosure", "Typical interval", "What to check first"],
        ["Closed with a lid", "Weeks, often not at all after settling", "Condensation cycle and substrate feel"],
        ["Semi-open / vented", "Every 1–3 weeks", "Surface dryness and leaf firmness"],
        ["Open bowl", "Every few days to a week", "Substrate at 2 cm depth and pot weight"],
        ["Moss-only closed", "Rarely; avoid saturation", "Moss colour and standing water"],
      ]),
      pt.p(
        "Those intervals are starting points, not schedules. A closed terrarium in a cool room may hold water for a month. The same build under a warm lamp can dry faster. Always confirm with the substrate and the glass.",
      ),
      pt.diagram(
        "closed-layers",
        "Where the water actually goes",
        "In a closed system, water evaporates from the substrate, condenses on the glass and returns. The drainage layer stores excess; it does not create a watering schedule.",
      ),
      pt.h2("Read the condensation cycle"),
      pt.p(
        "Condensation should form overnight and clear from the glass during the day. If the glass stays fogged all day, the system is holding too much water or too little air. Open the lid for longer and stop misting. If the glass never fogs and the substrate pulls away from the sides, the system is drying.",
      ),
      pt.ul([
        "Fog clears within a few hours: the balance is close.",
        "Fog stays all day: vent more, water less, check airflow.",
        "No fog and dry substrate: add a small amount of water and close the lid for a day.",
        "Water pooling in the drainage layer: the substrate is saturated; stop watering and inspect drainage.",
      ]),
      pt.h2("Use the substrate, not the calendar"),
      pt.p(
        "Push a finger into the substrate about 2 cm deep. It should feel like a wrung-out sponge: cool and moist, not dripping. If it is soggy, wait. If it is dusty and pulls away from the glass, water slowly around the edges rather than dumping water into the centre.",
      ),
      pt.p(
        "For a closed terrarium, a spray bottle is usually enough. For an open bowl, water the substrate at the edge and let it soak in; do not fill the container like an aquarium. A small watering can with a narrow spout gives more control than a mist bottle for open systems.",
      ),
      pt.h2("When the answer changes"),
      pt.ul([
        "A new build holds more water than an established one. Do not water on the first day just because the glass looks dry.",
        "A hot, bright room dries faster; a cool, dim room stays wet longer.",
        "A densely planted tank transpires more water but also blocks airflow.",
        "A moss-only build has no roots to store water; it needs humidity, not a flooded substrate.",
        "A paludarium has a water section and a land section; water the land zone, not the whole tank.",
      ]),
      pt.callout(
        "caution",
        "More plants die from overwatering than underwatering",
        "A closed terrarium can recover from a short dry spell. A saturated substrate can go anaerobic, smell sour and rot roots before the glass looks different. When in doubt, wait a day.",
      ),
      pt.h2("A simple weekly check"),
      pt.ol([
        "Look at the glass: is there condensation, and does it clear?",
        "Smell the air when you open the lid: earthy is fine, sour is not.",
        "Touch the substrate 2 cm down: moist, not dripping.",
        "Remove dead leaves before they become mould food.",
        "Only water if the substrate is dry and the glass no longer clears.",
      ]),
      pt.h2("Common questions"),
      pt.h3("Should I mist a closed terrarium every day?"),
      pt.p(
        "No. A closed terrarium recycles water. Daily misting is the fastest way to turn a balanced jar into a wet, stagnant one. Mist only when the substrate is genuinely dry.",
      ),
      pt.h3("How do I know if I overwatered?"),
      pt.p(
        "Standing water in the drainage layer, constant fog, a sour smell, yellowing lower leaves or mould that returns within days are all signs. Stop watering, vent the container and let the surface dry back.",
      ),
      pt.h3("Can I use tap water?"),
      pt.p(
        "It depends on your water. Hard tap water leaves mineral deposits on glass and can stress sensitive moss. Rainwater, distilled water or filtered water is safer for misting. If you use tap water, let it stand overnight and watch for white residue.",
      ),
      pt.h3("Do I need to water a terrarium with a lid?"),
      pt.p(
        "Usually very little, and often not at all once the cycle is stable. The lid limits evaporation, so the substrate stays moist for longer. Check the glass and substrate rather than adding water by habit.",
      ),
      pt.h2("The next useful step"),
      pt.p(
        "If humidity keeps swinging, use the humidity planner to match the enclosure and plant group. If you are still choosing plants, check their light and moisture records before planting.",
      ),
    ],
  }),
];
