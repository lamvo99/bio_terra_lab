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
      pt.h2("A week in each system"),
      pt.p(
        "It helps to imagine the same week in both containers. In a closed jar, you open the lid for a few minutes, wipe the glass and maybe add a little water once. The plants are growing in still, humid air, so you watch for mould at the base of stems and condensation that never clears.",
      ),
      pt.p(
        "In an open bowl, you check the substrate every two or three days. The surface dries first, then the layer below it. You water at the edge, let it soak in and come back to see whether it drained. The plants are growing in moving air, so you watch for crispy tips and leaves that feel thinner than they should.",
      ),
      pt.p(
        "Neither week is harder. They are different kinds of attention. Closed systems reward patience and restraint; open systems reward regular observation. Choose the kind of attention you will actually give.",
      ),
      pt.h2("The mistake that catches people"),
      pt.p(
        "The common failure is not choosing the wrong lid. It is changing the lid without changing the plants, the substrate or the watering. A sealed jar with succulent soil will rot. An open bowl with a bog mix will dry into a hard crust. The lid, the mix and the plant list are one decision, not three.",
      ),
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
      pt.h2("The squeeze test"),
      pt.p(
        "You cannot judge a mix from a photograph. Take a handful from the depth where roots actually sit, squeeze it and open your hand. A good mix holds its shape for a moment, then crumbles when you poke it. A mix that stays in a wet ball is holding too much water. A mix that falls apart immediately is too loose to hold moisture at all.",
      ),
      pt.table("What a handful tells you", [
        ["What happens", "What it means", "What to change"],
        ["Stays in a tight, wet ball", "Too much fine organic matter or compaction", "Add bark or pumice; water less"],
        ["Holds shape, then crumbles", "Close to the right structure", "Leave it alone"],
        ["Falls apart and feels dusty", "Too much coarse material or very dry", "Add a little coir and water slowly"],
        ["Smells sour or looks grey-black at depth", "Anaerobic, compacted zone", "Rebuild; do not just add drainage stone"],
      ]),
      pt.h2("Tuning the mix for the enclosure"),
      pt.p(
        "A sealed jar and an open bowl are not asking the same thing of a substrate. In a closed system the mix should drain freely but stay consistently moist, because water is recycled. In an open system it needs to hold more water, because it is lost to the room every day.",
      ),
      pt.table("Enclosure adjustments", [
        ["Enclosure", "Structure", "Organic fraction", "Watch for"],
        ["Closed tropical", "Open and crumbly", "Moderate", "Compaction after six months"],
        ["Semi-open", "Balanced", "Moderate to high", "Surface drying between mistings"],
        ["Open arid", "Very free-draining", "Low", "Mix pulling away from the glass"],
        ["Moss dish", "Shallow and fine", "Low", "Waterlogged base with no roots to use it"],
      ]),
      pt.h2("Depth and layering"),
      pt.p(
        "Depth matters less than people expect. Most small terrariums need 5–8 cm of substrate, not a foot of soil. Deeper substrate holds more water at the bottom and gives you less usable height for plants. Build in this order and check the total against the container before you start mixing.",
      ),
      pt.ol([
        "Rinse the drainage aggregate until the water runs clear.",
        "Add 2–4 cm and level it, keeping the container upright.",
        "Lay mesh across the whole surface, with a small overlap at the walls.",
        "Add the substrate in two layers and firm it gently, not hard.",
        "Leave 2–3 cm of clear space below the rim for planting and watering.",
      ]),
      pt.callout(
        "note",
        "Charcoal has a small job",
        "A thin band of activated charcoal can adsorb some odorous compounds, but it saturates and does nothing for drainage or aeration. If you use it, keep it to a few millimetres and do not treat it as a filter.",
      ),
      pt.h2("Common questions"),
      pt.h3("Can I use soil from the garden?"),
      pt.p(
        "It is possible, but it brings weeds, worms, pests and a structure that compacts in a container. If you want to use it, pasteurise it and mix it heavily with bark and pumice. For a first build, a peat-free houseplant mix is far easier to control.",
      ),
      pt.h3("How often should the substrate be replaced?"),
      pt.p(
        "In a closed container, expect two to three years before the organic fraction breaks down enough to compact. A sour smell, permanently wet lower layers or a substrate line that has dropped noticeably are signs to rebuild rather than top up.",
      ),
      pt.h3("Do I need a drainage layer if I barely water?"),
      pt.p(
        "Yes, but for a different reason. The layer is a buffer for the water you do add and a place for excess to collect away from roots. It also gives you a visible warning: if water sits above the stone, the system is already too wet.",
      ),
      pt.h2("The next useful step"),
      pt.p(
        "If you have a container and a recipe, run the numbers in the substrate calculator before buying materials. It converts parts into litres and adds a sensible waste allowance, which is where most first builds go wrong.",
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
      pt.h2("Choose one dominant tree"),
      pt.p(
        "A forest reads as a forest because one vertical element sets the scale. Pick a single plant to be the trunk or the canopy and build everything else around it. If three plants compete for the same height, the eye reads a crowded shelf rather than a landscape.",
      ),
      pt.p(
        "For a 30 cm cube, the dominant plant should top out around 18–22 cm, leaving room for it to grow before it touches the lid. A Ficus pumila trained up a piece of wood works well. A small Philodendron or a compact Schefflera can do the same job in a taller container.",
      ),
      pt.h2("Use distance to fake depth"),
      pt.p(
        "Forced perspective is the oldest trick in miniature landscaping. Put the smallest leaves at the front, medium leaves in the middle and the largest leaves at the back. The viewer's brain reads the size change as distance, even though everything is within 30 cm.",
      ),
      pt.table("A scale cheat sheet", [
        ["Position", "Leaf size", "Height", "Job"],
        ["Front", "2–10 mm", "Low", "Floor and path edges"],
        ["Middle", "1–3 cm", "Medium", "Understory and texture"],
        ["Back", "3–8 cm", "Tall", "Canopy and silhouette"],
      ]),
      pt.h2("A planting plan for a 30 cm cube"),
      pt.ol([
        "Place the tallest plant at the back-left, not dead centre.",
        "Add a piece of vertical wood or stone as the trunk line.",
        "Group two or three mid-size plants around its base.",
        "Leave an open path or clearing through the middle.",
        "Fill the floor with moss, pressing it into contact.",
        "Add one small accent plant near the front edge.",
      ]),
      pt.p(
        "The clearing matters. A forest floor with no open space looks like a hedge. A gap of bare substrate or moss gives the eye somewhere to rest and makes the planting look deeper than it is.",
      ),
      pt.h2("What to leave out"),
      pt.ul([
        "Large-leaved houseplants that overwhelm the scale in a month.",
        "Fast vines that will climb the glass and block the view.",
        "Plants with radically different moisture needs, however good they look together.",
        "Too many species. Three or four is usually enough for a small scape.",
        "Anything you cannot prune without destroying its shape.",
      ]),
      pt.callout(
        "tip",
        "One colour accent is enough",
        "A single pink Fittonia or a pale variegated leaf draws the eye through the scape. Two or three accent colours turn a forest into a mixed border.",
      ),
      pt.h2("Common questions"),
      pt.h3("Can I use a bonsai tree in a terrarium?"),
      pt.p(
        "Usually not. Most bonsai species need strong light, seasonal change and free airflow that a sealed container cannot provide. A small ficus can work in a large, vented setup, but it is no longer a low-maintenance terrarium.",
      ),
      pt.h3("How long before the scape looks finished?"),
      pt.p(
        "Two to three months. Newly planted moss needs time to knit, ferns need to push new fronds and the substrate needs to settle. Plant for the space you want in three months, not the space you see on day one.",
      ),
      pt.h3("Why does my forest look flat?"),
      pt.p(
        "Usually because all the plants are the same height and leaf size, or because they are arranged in a straight line. Vary height, overlap the layers and leave a clearing. Depth is made by occlusion, not by adding more plants.",
      ),
      pt.h2("The next useful step"),
      pt.p(
        "Check your shortlist in the compatibility checker before planting. It will flag the pairings that disagree on light or humidity, which is much easier to fix on a plant list than in a finished scape.",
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
      pt.h2("Three jobs, three kinds of moss"),
      pt.p(
        "Not every moss wants the same position. Think about the job first, then choose a moss that naturally grows that way. A carpet species pressed into a mound will flatten; a mound species used as a carpet will leave gaps.",
      ),
      pt.table("Moss by position", [
        ["Position", "Growth habit", "Examples", "Establishment note"],
        ["Flat carpet", "Creeping, dense", "Hypnum, Thuidium", "Needs full surface contact"],
        ["Mound or cushion", "Upright, clumping", "Leucobryum, Dicranum", "Plant as a plug, do not flatten"],
        ["Vertical surface", "Adhesive or trailing", "Taxiphyllum, Vesicularia", "Tie or glue lightly, keep humid"],
        ["Bog edge", "Saturated, spongy", "Sphagnum", "Wants constant moisture, not a dry carpet"],
      ]),
      pt.h2("A two-week establishment protocol"),
      pt.ol([
        "Clean the moss of soil, twigs and dead brown material.",
        "Rinse it gently in rainwater and squeeze out the excess.",
        "Press pieces 2–5 cm across onto a damp, firm surface.",
        "Fill the gaps with smaller fragments rather than overlapping sheets.",
        "Mist lightly, cover, and keep the container out of direct sun.",
        "Open the lid for a few minutes every second day.",
        "After two weeks, begin normal ventilation and watch the new tips.",
      ]),
      pt.p(
        "The first sign of success is not a flush of green. It is a slight brightening at the growing tips and a surface that stays turgid between mistings. If the moss is still loose under your finger after a week, contact was never made.",
      ),
      pt.h2("Light and temperature, honestly"),
      pt.p(
        "Most temperate mosses want bright, diffuse light and cool conditions. A warm sealed jar under a bright lamp is the wrong combination: the moss browns at the tips while algae takes the glass. If the container sits in a warm room, choose tropical species and keep the light moderate.",
      ),
      pt.p(
        "There is no single lux figure that fits every species. Watch the colour and the growth habit instead. Pale, tight, dry-looking tips suggest too much light. Dark green, leggy, soft growth suggests too little. Bright green with compact new tips is the range you want.",
      ),
      pt.h2("Buying and harvesting"),
      pt.p(
        "Buy cultivated moss where you can. Wild-collected cushions often carry pests, weed seeds and a species that will not adapt to indoor conditions. If you do collect from a garden, take small fragments from abundant patches, never from protected sites, and rinse them before use.",
      ),
      pt.callout(
        "caution",
        "Do not bleach moss",
        "A dilute bleach dip is sometimes recommended for wild moss. It damages the living tissue and is rarely worth the risk. Rinse, inspect and quarantine instead.",
      ),
      pt.h2("Common questions"),
      pt.h3("Why does moss turn brown in the middle?"),
      pt.p(
        "The centre usually stays wet while the edges dry, or the reverse. Check whether water is pooling under the mat. Lift a corner: if the substrate below smells sour, the moss is sitting on an anaerobic layer and needs to be reopened and dried back.",
      ),
      pt.h3("Can I grow moss from spores?"),
      pt.p(
        "Yes, but it is slow and not a reliable first project. Spores need consistent humidity, low competition and months of patience. Buying a small amount of cultivated moss and dividing it is far more predictable.",
      ),
      pt.h3("Does moss need fertiliser?"),
      pt.p(
        "No. Moss takes up small amounts of nutrients from water and debris. Added fertiliser mostly feeds algae, mould and faster-growing plants that will outcompete the moss.",
      ),
      pt.h2("The next useful step"),
      pt.p(
        "If you are planning a full carpet, read the moss carpet guide and then check the lighting planner for your room. Most browning is a light or airflow problem, not a watering problem.",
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
      pt.h2("Reading fern distress"),
      pt.p(
        "Ferns collapse in a similar way whether they are too wet, too dry or too bright. The difference is in the pattern and the speed. Look at the oldest fronds first, then the newest, then the crown.",
      ),
      pt.table("What the fronds are telling you", [
        ["Symptom", "Most likely cause", "First move"],
        ["Crispy tips on older fronds", "Dry air or inconsistent watering", "Raise humidity, check the root ball"],
        ["Yellowing from the base upward", "Waterlogged roots", "Vent, reduce watering, inspect drainage"],
        ["New fronds small and pale", "Too little light or exhausted substrate", "Move to brighter diffuse light"],
        ["Black, soft crown", "Water sitting in the growing point", "Remove affected tissue, water around the crown"],
        ["Brown papery patches between veins", "Sunburn through glass", "Move away from direct sun"],
      ]),
      pt.h2("Planting so the crown stays dry"),
      pt.p(
        "The crown is the growing point at the centre of the plant. If it sits below the substrate line or fills with water, rot starts there and the whole fern can collapse in a week. Plant ferns slightly high, with the top of the root ball just above the surface.",
      ),
      pt.ol([
        "Make a hole wide enough for the root ball, not just deep enough.",
        "Hold the fern so the crown sits 5–10 mm above the substrate.",
        "Fill around the roots and firm gently.",
        "Water the substrate at the edge, never over the crown.",
        "Add a thin layer of moss or grit around the base to keep splash down.",
      ]),
      pt.h2("Old fronds are part of the plant"),
      pt.p(
        "Do not cut every brown frond the moment it appears. A fern withdraws nutrients from an ageing frond before it dies. Remove it only when it is fully dry and loose, and cut at the base rather than pulling, which can tear the crown.",
      ),
      pt.p(
        "If the whole plant is declining, cut the damaged fronds back hard and keep the container slightly drier for two weeks. Many ferns have dormant buds at the crown and will push new growth once the rot cycle is broken.",
      ),
      pt.h2("Ferns that stay small"),
      pt.ul([
        "Asplenium trichomanes and small Asplenium species for rock crevices.",
        "Davallia species for mounted culture, where the rhizome can creep.",
        "Small Adiantum species for a sheltered, consistently humid corner.",
        "Nephrolepis cultivars selected for compact growth, not the full-size Boston fern.",
        "Selaginella, which is not a true fern but fills a similar niche in a scape.",
      ]),
      pt.callout(
        "note",
        "Match the fern to the container, not the other way around",
        "A fern that outgrows the container in one season will be pruned constantly and never look natural. Choose a species whose mature spread fits the space you have.",
      ),
      pt.h2("Common questions"),
      pt.h3("Can ferns grow in a sealed terrarium?"),
      pt.p(
        "Some can, but most do better with a vent. Sealed containers hold humidity but also hold still air, and wet fronds pressed against glass rot quickly. A vented lid or a daily air exchange makes a real difference.",
      ),
      pt.h3("Why are the frond tips turning brown in winter?"),
      pt.p(
        "Indoor humidity drops when heating runs. The root ball may be adequately moist while the air is too dry for the fronds. Group ferns together, move them away from radiators and check the hygrometer before adding water.",
      ),
      pt.h3("Should I mist ferns directly?"),
      pt.p(
        "Light misting helps in dry rooms, but it is not a substitute for correct substrate moisture. Mist in the morning so the fronds dry before the cooler night, and avoid misting a fern whose crown is already wet.",
      ),
      pt.h2("The next useful step"),
      pt.p(
        "If you are mounting a fern rather than planting it, read the epiphyte guide next. The root pocket, the angle of the mount and the position of the rhizome decide whether it establishes or rots.",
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
      pt.h2("Size the water section honestly"),
      pt.p(
        "The water section is not decoration. It is a volume that has to stay stable between water changes, hold a filter if you use one, and leave room for the bank to drain into it. A shallow puddle at the front of a 45 cm tank looks good in photographs and behaves badly in a room.",
      ),
      pt.p(
        "As a rough starting point, give the water at least a third of the footprint and 8–12 cm of depth. That is enough to hide a small pump, keep the surface from evaporating down to the gravel in a week, and let you siphon without disturbing the bank.",
      ),
      pt.h2("Hardscape that earns its place"),
      pt.p(
        "A naturalistic paludarium usually has one dominant stone or piece of wood, a secondary piece that supports it, and a few small pieces that repeat the angle. Too many focal points read as a pile of rocks rather than a landscape.",
      ),
      pt.ul([
        "Place the dominant piece off-centre, roughly at a third of the width.",
        "Let wood cross the waterline so the two zones connect.",
        "Keep the tallest vertical element away from the exact middle.",
        "Leave one open stretch of water with no hardscape in it.",
        "Repeat one angle or texture three times to make the composition feel deliberate.",
      ]),
      pt.h2("The first month"),
      pt.table("What to check and when", [
        ["When", "Check", "Why"],
        ["Day 1–3", "Cloudiness and floating debris", "New substrate and wood release fines"],
        ["Week 1", "Water level and bank erosion", "The first fill settles and reveals weak spots"],
        ["Week 2", "Flow, filter access and smell", "Stagnant water announces itself early"],
        ["Week 3–4", "Plant establishment and algae", "New growth shows whether light and moisture agree"],
      ]),
      pt.p(
        "Do not add animals in the first month. The tank is still cycling, the plants are still rooting and the bank is still settling. Use the time to adjust the flow, remove debris and learn where the waterline sits after a week of evaporation.",
      ),
      pt.h2("Common questions"),
      pt.h3("Can I build a paludarium in a jar?"),
      pt.p(
        "You can build a very small one, but the water volume is so low that temperature and chemistry swing quickly. A jar paludarium is a display for plants and springtails, not a reliable home for fish or amphibians.",
      ),
      pt.h3("Do I need a filter?"),
      pt.p(
        "If there are animals, yes. For plants only, a small pump to move the surface and regular partial water changes can be enough. Still water grows algae and loses oxygen.",
      ),
      pt.h3("How do I stop soil washing into the water?"),
      pt.p(
        "Build the bank core from rock in mesh bags, cap it with a coarse mix, and keep the cap thinner near the waterline. Add moss or litter to break the impact of splashing, and leave a gravel margin between soil and water.",
      ),
      pt.h2("The next useful step"),
      pt.p(
        "Read the land-area guide before you mix substrate. It covers the bank core, the cap and the drainage channel in the order you will actually build them.",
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
