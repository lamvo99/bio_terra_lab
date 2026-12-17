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
  status?: "draft" | "review" | "published" | "needs-update";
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
    status: i.status ?? "published",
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
      "What a closed terrarium actually is, why it works, and the build decisions that decide whether it thrives or turns into a jar of mould. A practical first build.",
    category: "build-and-setup",
    tags: ["beginner", "closed-terrarium", "drainage"],
    reading: 5,
    difficulty: "beginner",
    plants: ["ficus-pumila", "fittonia-albivenis", "hypnum-cupressiforme"],
    guides: ["build-closed-terrarium", "drainage-layer", "choose-plants"],
    articles: ["open-vs-closed", "drainage-and-substrate", "how-often-to-water-a-terrarium"],
    sources: ["penn-state-closed-terrarium", "msstate-closed-terrarium", "isu-terrarium"],
    confidence: "needs-review",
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
      pt.h2("The first month, week by week"),
      pt.table("What to expect", [
        ["Week", "What you may see", "What to do"],
        ["1", "Heavy condensation, some wilt", "Vent daily; do not water"],
        ["2", "Surface mould on fresh organic matter", "Remove it, vent, dry the surface"],
        ["3", "New growth and clearer glass", "Normal ventilation; check moisture"],
        ["4", "The scape starts to fill", "Prune away from the glass; judge the light"],
      ]),
      pt.p(
        "A new closed terrarium is not stable yet. The substrate is settling, the roots are recovering from transplanting and the water cycle is finding its level. Resist the urge to “fix” every change in the first week.",
      ),
      pt.h2("Reading the glass"),
      pt.p(
        "Condensation should form overnight and clear from the glass during the day. If it stays fogged all day, the system is holding too much water or too little air. If it never fogs and the substrate pulls away from the sides, the system is drying.",
      ),
      pt.p(
        "Wipe the glass and watch how quickly the film returns. A light morning film is normal. Water running down the glass all day is a sign to vent and stop watering.",
      ),
      pt.h2("What to skip at the shop"),
      pt.ul([
        "A decorative container with no way to reach the back corner.",
        "A bag of garden soil or rich compost.",
        "Succulents or carnivorous plants for a sealed tropical jar.",
        "A plant that already fills the container.",
        "Fertiliser; a fresh mix does not need it.",
      ]),
      pt.h2("A closed jar in a cool room"),
      pt.p(
        "A cool room slows water loss and plant growth. The glass may stay fogged longer, and the substrate may stay wet for weeks. In winter, move the jar away from a cold window and reduce watering. A closed terrarium that is cool and wet is more likely to rot than one that is warm and balanced.",
      ),
      pt.p(
        "If the room is below about 16°C, choose temperate mosses and ferns rather than tropical plants. A tropical scape in a cold room will sulk even if the watering is right.",
      ),
      pt.h2("When to open the lid"),
      pt.p(
        "Open the lid when the glass stays fogged all day, when the substrate smells sour, or when you have just misted. Do not open it every time the glass looks dry. A daily air exchange for a few minutes is enough for most balanced builds.",
      ),
      pt.h2("A note on springtails"),
      pt.p(
        "Springtails can help with surface mould in a closed terrarium, but they need a damp substrate and a food source. Do not add them to a new, wet jar and expect them to fix it. Get the moisture and airflow right first, then add a small culture.",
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
    reading: 5,
    difficulty: "beginner",
    guides: ["build-closed-terrarium", "choose-plants"],
    articles: ["beginner-closed-terrarium", "preventing-mold", "how-often-to-water-a-terrarium"],
    sources: ["penn-state-closed-terrarium", "msstate-closed-terrarium", "isu-terrarium"],
    confidence: "needs-review",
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
      pt.h2("A decision table for real rooms"),
      pt.table("Match the lid to the room", [
        ["Room", "Better enclosure", "Why"],
        ["Bright, dry, heated", "Closed or semi-open", "Holds moisture"],
        ["Humid, still, dim", "Open or vented", "Reduces mould risk"],
        ["Cool, bright, airy", "Semi-open", "Balances exchange and moisture"],
        ["Dark corner", "Closed plus a lamp", "Light is the limiting factor"],
      ]),
      pt.p(
        "The room decides more than the plant list. A sealed jar in a dry, bright room loses less water than an open bowl in the same spot; an open bowl in a humid bathroom may stay too wet.",
      ),
      pt.h2("The cost of changing your mind"),
      pt.p(
        "Converting an open bowl to a closed one is not just adding a lid. The substrate, the plants and the watering all have to change. A succulent bowl with a lid becomes a rot trap; a fern bowl without a lid becomes a daily watering task.",
      ),
      pt.p(
        "If you want to change the enclosure, change the plant list and the mix at the same time. A lid is a system decision, not an accessory.",
      ),
      pt.h2("Common mistakes"),
      pt.ul([
        "Choosing the container before the plant group.",
        "Sealing a wet container to raise humidity.",
        "Using an open bowl for plants that need constant moisture.",
        "Putting a closed jar in direct sun.",
        "Changing the lid without changing the watering.",
      ]),
      pt.h2("Signs you chose the wrong lid"),
      pt.ul([
        "The glass stays fogged all day and the substrate is wet: the lid is too tight.",
        "The substrate dries within a day and the leaves crisp: the top is too open.",
        "Mould returns within a week despite cleaning: the air is too still.",
        "The plants stretch toward the window: the light is too low, not the lid.",
      ]),
      pt.p(
        "A lid is a tool for managing moisture and air, not a style choice. If the signs point to the wrong lid, change the lid or change the plant list; do not compensate with more water.",
      ),
      pt.h2("A note on semi-open builds"),
      pt.p(
        "A semi-open build with a vented lid is often the most forgiving. It holds humidity while allowing exchange, which reduces both mould and desiccation. For ferns and temperate mosses, a vented container is usually a better choice than a sealed one.",
      ),
      pt.h2("A note on lid materials"),
      pt.p(
        "A glass lid holds humidity but can seal too tightly. A mesh panel or a lid with a small gap allows exchange. Cork and wood lids absorb water and can warp; plastic lids are light but scratch. Choose a lid you can adjust without dismantling the scape.",
      ),
      pt.p(
        "A lid that works in spring may be wrong in winter. The same container loses less water in a cool room and more in a warm, bright one. Treat the lid as adjustable: open it more in the humid season, close it more when the room is dry and the plants are actively growing.",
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
      "Why a drainage layer is not a substitute for a good mix, what the components actually do, and how to read and adjust a substrate recipe without guessing.",
    category: "materials-and-substrates",
    tags: ["drainage", "substrate", "beginner"],
    reading: 5,
    difficulty: "beginner",
    guides: ["drainage-layer", "build-closed-terrarium"],
    articles: ["beginner-closed-terrarium", "preventing-mold", "how-often-to-water-a-terrarium"],
    sources: ["penn-state-closed-terrarium", "msstate-closed-terrarium", "isu-terrarium"],
    confidence: "needs-review",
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
      pt.h2("Reading a mix by feel"),
      pt.p(
        "You cannot judge a mix from a photograph. Take a handful from the depth where roots sit, squeeze it and open your hand. A good mix holds its shape for a moment and then crumbles. A mix that stays in a wet ball is holding too much water; one that falls apart is too loose.",
      ),
      pt.p(
        "A sour smell, a grey-black colour at depth or a substrate that has pulled away from the glass are signs the structure has gone. The fix is a new mix, not another layer of stone.",
      ),
      pt.h2("Drainage myths that refuse to die"),
      pt.ul([
        "“A deep gravel layer means I can water more.” No; it just moves the waterlogging lower.",
        "“Charcoal stops rot.” No; it adsorbs some compounds but does not add oxygen.",
        "“Sand drains better than soil.” Fine sand fills the pores and makes drainage worse.",
        "“A drainage layer replaces a drainage hole.” It buffers water; it does not remove it.",
      ]),
      pt.h2("When to replace the mix"),
      pt.p(
        "In a closed container, organic components break down and the mix compacts. Two to three years is a realistic lifespan. A sour smell, a permanently wet base or a sunken substrate line are signs that the structure has failed.",
      ),
      pt.h2("A simple layer checklist"),
      pt.ol([
        "Rinse the aggregate until the runoff is clear.",
        "Add 2–4 cm and level it without compacting.",
        "Cut mesh slightly wider than the container.",
        "Lay the mesh across the whole surface and up the walls.",
        "Add substrate in two passes and firm it gently.",
        "Check that the mesh is still covered before planting.",
      ]),
      pt.p(
        "If the container is shallow, use 1–2 cm of aggregate and spend the space on substrate instead. A deep stone layer in a shallow dish leaves almost no root room.",
      ),
      pt.h2("A note on false bottoms"),
      pt.p(
        "A false bottom raises the substrate above a larger reservoir, usually with egg crate or stacked rock. It is useful in a paludarium or a bioactive tank where you need to siphon water. In a small decorative jar it usually takes more space than it gives back.",
      ),
      pt.p(
        "Check the layer with your hand before planting; if it feels like a solid block, add more coarse material.",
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
      "Scale, light and growth habit decide whether a planting reads as a forest. A practical approach to building layers that survive and stay in proportion.",
    category: "design-and-inspiration",
    tags: ["closed-terrarium", "low-light", "ferns"],
    reading: 5,
    difficulty: "intermediate",
    plants: ["nephrolepis-exaltata", "ficus-pumila", "hypnum-cupressiforme", "asplenium-nidus"],
    guides: ["choose-plants", "planting-terrarium"],
    articles: ["beginner-closed-terrarium", "ferns-for-humid-spaces"],
    sources: ["penn-state-closed-terrarium", "msstate-closed-terrarium", "isu-terrarium"],
    confidence: "needs-review",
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
      pt.h2("A 30 cm planting budget"),
      pt.table("A workable plant count", [
        ["Role", "Number", "Space", "Example"],
        ["Structure", "1", "Back or side", "Ficus pumila on wood"],
        ["Mid-layer", "2–3", "Middle third", "Peperomia, small fern"],
        ["Accent", "1", "Front third", "Fittonia colour patch"],
        ["Groundcover", "1 species", "Open floor", "Moss or Selaginella"],
      ]),
      pt.p(
        "A 30 cm cube does not need many plants. The forest reads through layers and scale, not through species count. If you cannot see the substrate between the plants, you have planted too densely.",
      ),
      pt.h2("What to remove as it grows"),
      pt.ul([
        "Runners that cross the front glass.",
        "Leaves that touch the lid or the sides.",
        "Fast growers that shade the moss floor.",
        "Any plant that has lost its scale.",
        "Dead lower leaves before they become litter.",
      ]),
      pt.p(
        "Prune little and often. A hard cut once a year leaves a gap that takes months to fill; a monthly pinch keeps the silhouette and the scale.",
      ),
      pt.h2("Lighting the forest floor"),
      pt.p(
        "A dense canopy that looks right on day one will starve the moss within months. Leave a gap in the planting, keep the tallest growth at the back and prune to let light through. A small LED above the container is more effective than moving the scape to a brighter room.",
      ),
      pt.h2("Moss and scale"),
      pt.p(
        "Moss is the forest floor, not a carpet to fill every gap. Use it to define the open ground and the path, and leave some bare substrate or leaf litter for contrast. A uniform moss carpet flattens the composition.",
      ),
      pt.h2("Hardscape sets the scale"),
      pt.p(
        "A piece of wood or stone gives the eye a reference for the trees. Without it, the plants are just small foliage in a box. Choose one vertical element and let the planting gather around it; the forest reads as a place, not a plant collection.",
      ),
      pt.h2("A note on fern choice"),
      pt.p(
        "A fern is the easiest way to add understory texture, but not every fern fits a small cube. Choose a compact species or a young division, and keep the crown above the substrate. A fern that fills the middle of the scape leaves no room for the layers behind it.",
      ),
      pt.p(
        "Water the forest at the edges, not over the canopy. A dense planting intercepts mist and rain before it reaches the substrate, so the floor can stay dry while the leaves look wet. Check the mix at depth and water the root zone directly.",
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
      "Moss is not a low-light carpet that looks after itself. How it absorbs water, why it browns, and what actually helps it establish in a terrarium.",
    category: "moss-and-ferns",
    tags: ["moss", "high-humidity", "closed-terrarium"],
    reading: 5,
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
      pt.h2("A four-week timeline"),
      pt.table("What to expect", [
        ["Week", "What happens", "What to do"],
        ["1", "Moss looks dull and slightly loose", "Keep covered, mist lightly"],
        ["2", "Tips brighten; some browning at the edges", "Open the lid briefly each day"],
        ["3", "New growth appears at the tips", "Normal ventilation, no fertiliser"],
        ["4", "Patches knit together", "Trim brown edges, judge the light"],
      ]),
      pt.h2("Buying moss without hitchhikers"),
      pt.p(
        "Inspect the moss for weeds, liverworts and tiny insects before it goes in. Rinse it in rainwater and remove soil and twigs. Quarantine a new batch for a week in a covered container so you can see what emerges.",
      ),
      pt.p(
        "Avoid moss collected from polluted sites, roadsides or protected areas. A cultivated batch is more predictable and carries fewer surprises.",
      ),
      pt.h2("A note on water quality"),
      pt.p(
        "Hard water leaves mineral deposits on moss and can burn fine tips. Rainwater, distilled water or reverse-osmosis water is safer. If you must use tap water, let it stand overnight and watch for white crusting.",
      ),
      pt.h2("A note on moss species"),
      pt.p(
        "Hypnum and Dicranum are forgiving temperate mosses for a cool, airy build. Leucobryum makes a cushion but needs more light and consistent moisture. Sphagnum is a bog moss and behaves differently; it wants saturation and is better used around roots than as a dry carpet.",
      ),
      pt.h2("Wash, then press"),
      pt.p(
        "Rinse moss in rainwater before planting to remove soil, weeds and pests. Squeeze out the excess, then press it onto a damp surface. A wet, heavy piece that is not in contact will dry from below and brown.",
      ),
      pt.h2("A note on light measurement"),
      pt.p(
        "A phone light meter is not a laboratory instrument, but it can compare the shelf with the window. Take a reading at moss level at the same time of day. If the back of the container is much darker than the front, rotate it or add a small lamp.",
      ),
      pt.h2("A note on mould"),
      pt.p(
        "Moss and mould compete for the same damp surface. A little surface fuzz on fresh organic matter is normal; a spreading mat means the air is too still or the moss is staying wet. Vent the container and remove the affected moss before it spreads.",
      ),
      pt.p(
        "Harvest moss in small patches, never from protected sites or a single cushion. A thin slice from a healthy mat regenerates faster than a thick block, and it carries less soil and fewer weeds into the terrarium.",
      ),
      pt.p(
        "Moss is more sensitive to temperature than many houseplants. A warm, sealed jar can push a temperate species past its limit, while a cool room slows growth without killing it. If the moss browns in summer, check the temperature before adding water.",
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
      "Ferns bring structure and movement to a terrarium, but they need air as well as moisture. A species-by-species look at the common choices and crown care.",
    category: "moss-and-ferns",
    tags: ["ferns", "high-humidity", "closed-terrarium"],
    reading: 5,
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
        "Ferns collapse in a similar way whether they are too wet, too dry or too bright. The key difference is in the pattern and the speed. Look at the oldest fronds first, then the newest, then the crown.",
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
      pt.h2("A fern for a 20 cm jar"),
      pt.p(
        "Small Asplenium species and compact Davallia are better choices than a Boston fern for a small container. Look for a plant whose mature fronds fit the height and width without pressing against the glass. A fern that touches the glass traps condensation and rots where it contacts the surface.",
      ),
      pt.h2("When to divide a fern"),
      pt.p(
        "Divide when the root ball fills the container and new fronds are crowding the crown. Do it in spring or early summer, when the plant is growing. Cut the root ball into sections with a clean knife, keep each section with several fronds and replant at the same height.",
      ),
      pt.p(
        "Do not divide a fern that is already stressed. Fix the light, moisture and airflow first; a struggling plant does not have the energy to recover from division.",
      ),
      pt.h2("A note on humidity and airflow"),
      pt.p(
        "Ferns want humid air, not wet fronds. A vented container with a small fan in the room is better than a sealed jar with condensation dripping on the leaves. If the fronds stay wet overnight, increase the airflow before adding more water.",
      ),
      pt.h2("A note on feeding"),
      pt.p(
        "Ferns in a terrarium rarely need feeding. If growth is pale and slow after a year, a very dilute liquid feed once in spring is enough. Excess nutrients feed algae and mould, and a fern in a fresh mix does not need them.",
      ),
      pt.h2("A note on root disturbance"),
      pt.p(
        "Ferns resent root disturbance more than many houseplants. Repot only when the root ball fills the container or the mix has broken down. A fern that is moved every few months never settles, and the fronds show it.",
      ),
      pt.p(
        "Remove old fronds only when they are fully dry and loose. A fern withdraws nutrients from an ageing frond before it dies. Cutting too early removes food the plant is still using.",
      ),
      pt.p(
        "Ferns want bright, diffuse light, not deep shade. A fern in a dark corner may survive but will produce small, pale fronds. Move it closer to the window or add a small lamp before changing the watering.",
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
      "Mould is a symptom of wet, still, nutrient-rich conditions. How to tell harmless surface bloom from a system that is going anaerobic, and what to change.",
    category: "troubleshooting",
    tags: ["mould", "humidity", "drainage"],
    reading: 5,
    difficulty: "beginner",
    guides: ["humidity-without-mould", "troubleshoot-terrarium"],
    articles: ["beginner-closed-terrarium", "drainage-and-substrate"],
    sources: ["penn-state-closed-terrarium", "msstate-closed-terrarium", "isu-terrarium"],
    confidence: "needs-review",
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
      pt.h2("Where mould actually starts"),
      pt.p(
        "Mould rarely starts in the middle of a clean substrate. It starts on dead leaves, exposed wood, spilled food, a buried stem or a spot where condensation drips. Walk the container with that list in mind and you will find the source faster than by treating the whole surface.",
      ),
      pt.h2("Mould, algae or anaerobic substrate?"),
      pt.table("Three problems that look similar", [
        ["Sign", "Likely problem", "Action"],
        ["White fuzz on soil or wood", "Surface mould", "Remove, vent, dry the surface"],
        ["Green film on glass", "Algae", "Reduce light, clean, check nutrients"],
        ["Sour smell at depth", "Anaerobic substrate", "Stop water, drain, rebuild if needed"],
      ]),
      pt.h2("A note on airflow"),
      pt.p(
        "Airflow is the variable most people ignore. A small vent, a lid propped open for ten minutes or a fan on the other side of the room is enough to reduce surface moisture without drying the plants. Do not blow air directly into the container; you will dry the moss and stress the leaves.",
      ),
      pt.p(
        "If the glass stays fogged all day, the air is too still or the substrate is too wet. Fix both before adding charcoal or another cleanup crew.",
      ),
      pt.h2("When to rebuild"),
      pt.p(
        "Rebuild when the smell is sour at depth, when the drainage layer stays full, or when mould returns across the whole surface within days of cleaning. A surface patch is a warning; a persistent bloom across the substrate is a structural problem.",
      ),
      pt.h2("A note on charcoal"),
      pt.p(
        "Charcoal can adsorb some odorous compounds, but it cannot oxygenate a wet substrate. A thin layer is optional; a thick block is not a fix. If mould returns after cleaning, check the drainage and airflow before adding more charcoal.",
      ),
      pt.h2("A note on surface drying"),
      pt.p(
        "The surface needs to dry between waterings, even in a humid terrarium. If the top layer stays damp, mould has a constant foothold. Water at the edges, not over the whole surface, and let the centre dry back.",
      ),
      pt.h2("A note on ventilation"),
      pt.p(
        "A vent is not a hole you cut once and forget. It has to match the room and the season. In a humid summer, a small vent may be enough; in a dry winter, the same vent may dry the moss. Adjust the opening rather than changing the watering.",
      ),
      pt.p(
        "Remove dead leaves before they become a wet mat. A single fallen leaf on damp substrate is enough to start a patch of mould. A weekly pass with tweezers is more effective than any treatment.",
      ),
      pt.p(
        "A dry surface is the first defence; ventilation is the second.",
      ),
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
      "A paludarium has to work as a landscape and as a water system. Plan the bank, water flow and sight lines before the hardscape is fixed. A practical order.",
    category: "design-and-inspiration",
    tags: ["paludarium", "hardscape", "drainage"],
    reading: 5,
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
      pt.h2("A realistic summary"),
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
      pt.h2("Sizing the water section"),
      pt.p(
        "Give the water at least a third of the footprint and 8–12 cm of depth. That is enough to hide a small pump, keep the surface from evaporating to the gravel in a week and let you siphon without disturbing the bank.",
      ),
      pt.h2("Hardscape composition"),
      pt.p(
        "A naturalistic paludarium usually has one dominant stone or piece of wood, a secondary piece that supports it and a few small pieces that repeat the angle. Place the dominant piece off-centre, let wood cross the waterline and keep the tallest element away from the exact middle.",
      ),
      pt.p(
        "Leave one open stretch of water with no hardscape in it. A water section filled with stones has no foreground and no depth.",
      ),
      pt.h2("A paludarium equipment list"),
      pt.ul([
        "A watertight tank with a front opening.",
        "Lava rock in mesh bags for the bank core.",
        "Fibreglass mesh and a coarse bank mix.",
        "A small pump or filter with accessible intake.",
        "A siphon hose and a bucket for water changes.",
        "Aquarium-safe silicone for any fixed structure.",
      ]),
      pt.p(
        "Buy the equipment before the plants. A paludarium that is planted before the filter and siphon point are planned is a maintenance problem waiting to happen.",
      ),
      pt.h2("A note on water clarity"),
      pt.p(
        "Cloudy water in the first week is usually fine particles from the bank. Rinse the filter floss, do a partial water change and give the tank time. Green water is an algae bloom; reduce light and check the nutrient load.",
      ),
      pt.h2("A note on the bank cap"),
      pt.p(
        "Keep the cap coarse and thin near the waterline. A thick layer of fine soil holds water and slides into the tank. Press moss into the slope to break the impact of splashing and top up the cap only after the erosion settles.",
      ),
      pt.h2("A note on hardscape weight"),
      pt.p(
        "Wet rock and wood are heavier than they look. Build the bank core from light lava rock in mesh bags, and check that the tank and stand can take the load before you fill it. A beautiful bank that cracks the base is not a successful build.",
      ),
      pt.p(
        "Leave the access point visible; a hidden siphon is a future rebuild.",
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
    reading: 5,
    difficulty: "beginner",
    plants: ["ficus-pumila", "fittonia-albivenis", "hypnum-cupressiforme"],
    guides: ["humidity-without-mould", "build-closed-terrarium", "choose-plants"],
    articles: ["beginner-closed-terrarium", "open-vs-closed", "preventing-mold"],
    sources: ["penn-state-closed-terrarium", "msstate-closed-terrarium", "isu-terrarium"],
    confidence: "needs-review",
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
        "A balanced container fogs overnight and clears by midday. If the glass stays fogged all day, the system is holding too much water or too little air. Open the lid for longer and stop misting. If the glass never fogs and the substrate pulls away from the sides, the system is drying.",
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
      pt.h2("A watering decision table"),
      pt.table("What the container is telling you", [
        ["Signal", "Meaning", "Action"],
        ["Glass fogs overnight, clears by midday", "Balanced cycle", "No water"],
        ["Glass stays fogged all day", "Too wet or too still", "Vent, stop watering"],
        ["No fog, substrate pulls from glass", "Drying", "Water lightly, close the lid"],
        ["Water visible in drainage layer", "Reservoir full", "Stop water, siphon or rebuild"],
        ["Leaves limp, substrate wet", "Root problem", "Vent, inspect roots"],
      ]),
      pt.h2("A note on water temperature"),
      pt.p(
        "Use room-temperature water. Cold water can shock roots and leave spots on leaves, especially in a warm terrarium. Let tap water stand overnight if you use it, and avoid water straight from a cold tap.",
      ),
      pt.p(
        "Water slowly at the edge and let it soak in. A sudden flood runs through the substrate, fills the drainage layer and leaves the root ball dry.",
      ),
      pt.h2("A note on seasonal change"),
      pt.p(
        "A terrarium near a window receives more light and heat in summer, so it dries faster. In winter, the same container may stay wet for weeks. Adjust the watering to the season, not just to the plant.",
      ),
      pt.h2("A note on pot weight"),
      pt.p(
        "For a small container, weight is a useful signal. A dry jar feels light; a wet one feels heavy. Pick it up before you water and compare. Do not rely on weight alone for a large tank.",
      ),
      pt.h2("A note on misting"),
      pt.p(
        "Misting is not watering. It wets the surface and raises humidity, but it does not reach a dry root ball. Use a spray bottle for the moss and the glass, and a narrow-spout can for the substrate.",
      ),
      pt.h2("A note on drainage"),
      pt.p(
        "If water sits in the drainage layer, stop watering. The substrate is saturated and the reservoir has become a sump. Siphon it if you can, or plan a rebuild before the roots rot.",
      ),
      pt.h2("A note on humidity"),
      pt.p(
        "High humidity does not mean the roots have water. A hygrometer measures the air, not the substrate. Check the mix at depth before adding water, even if the reading looks high.",
      ),
      pt.h2("A note on leaves"),
      pt.p(
        "Limp leaves can mean thirst, but they can also mean wet roots. Check the substrate and the stem before watering. A plant in a wet jar that is watered again is on the path to root rot.",
      ),
      pt.p(
        "The first month is not the same as the first year. A new build holds more water because the substrate has not settled and the plants are not using much. Do not water on the first day just because the glass looks dry.",
      ),
      pt.p(
        "Check the drainage layer as part of every watering. If water is visible above the stone, the substrate is saturated and the reservoir is full. Stop watering and siphon or rebuild before the roots suffer.",
      ),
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

  article({
    id: "fungus-gnats-terrarium",
    title: "Fungus Gnats in a Terrarium: Why They Return and How to Stop Them",
    summary:
      "Fungus gnats are a moisture problem, not just a fly problem. How the cycle works, why traps fail alone, and how to break it without wrecking the terrarium.",
    category: "troubleshooting",
    tags: ["pests", "humidity", "substrate"],
    reading: 6,
    difficulty: "beginner",
    status: "published",
    plants: ["fittonia-albivenis", "peperomia-caperata"],
    guides: ["cleanup-crew", "troubleshoot-terrarium", "humidity-without-mould"],
    articles: ["preventing-mold", "how-often-to-water-a-terrarium"],
    sources: ["clemson-hgic", "wsu-houseplants", "grower-observation"],
    content: [
      pt.p(
        "Fungus gnats rarely arrive as a swarm. You notice one dark fly walking on the glass, then another, and by the time a sticky trap is up there are larvae working in the top layer of the substrate. The adults are the visible part of a cycle that is mostly happening below the surface.",
      ),
      pt.p(
        "Calling them fruit flies sends people down the wrong path. Fruit flies are drawn to ripe fruit and fermenting sugar; fungus gnats are drawn to wet, organic substrate and the fungi that grow in it. A terrarium is an excellent nursery.",
      ),
      pt.p(
        "What matters more is not how to kill the flies. It is why the top layer is staying wet long enough for them to breed. Answer that and the population collapses. Skip it and you will be buying traps every month.",
      ),
      pt.h2("What you are actually seeing"),
      pt.p(
        "Fungus gnats are small, dark, mosquito-like flies in the family Sciaridae. They are weak fliers. In a terrarium they tend to walk on the glass, run across the substrate or gather near the lid rather than fly in a straight line. The adults live for roughly a week and do not bite. The damage comes from the larvae: small, clear-headed, legless worms in the top few centimetres of wet substrate. They feed on fungi, algae, decaying organic matter and, when those run short, fine root hairs.",
      ),
      pt.p(
        "A few larvae in a rich new build are not a crisis. A population that keeps producing adults for a month is a moisture and organic-matter problem, and it usually points to a substrate that is staying wet below the surface.",
      ),
      pt.h2("The life cycle in a closed container"),
      pt.p(
        "Eggs are laid in damp organic matter, usually within the top centimetre. Larvae feed for roughly two to three weeks depending on temperature, then pupate near the surface. Adults emerge, mate and start again. In a warm room the whole cycle can run in about three to four weeks; in a cool room it stretches out.",
      ),
      pt.p(
        "A sealed terrarium does not exclude them. Eggs and larvae arrive on nursery plants, in bagged substrate, on cork or wood, or through a vent. The lid keeps humidity in, which is exactly what the larvae need. The first generation often appears two weeks after a new plant goes in.",
      ),
      pt.diagram(
        "gnat-life-cycle",
        "The cycle runs through the top layer",
        "Adults lay eggs in wet organic matter. Larvae feed in the top few centimetres, pupate, and emerge as adults in roughly three to four weeks in a warm room.",
      ),
      pt.h2("Why sticky traps alone fail"),
      pt.p(
        "Yellow sticky traps catch adults. They are useful for monitoring and for reducing the number of egg-laying females, but they do not touch the larvae that are already feeding. If the substrate stays wet, the next generation is already in progress. Traps also catch other small insects, so a full trap is not proof that the gnats are winning.",
      ),
      pt.p(
        "Place traps close to the substrate, not high near the lid. Replace them when they are covered in dust and catch nothing. Use the count as a trend, not a score.",
      ),
      pt.h2("Dry the surface without killing the plants"),
      pt.p(
        "The single most effective change is to let the top one to two centimetres of substrate dry between waterings. That is harder in a sealed jar than in an open bowl, but it is still possible. Water at the edges, not over the whole surface. Stop misting for two weeks. Open the lid for longer each day. If the container has a drainage layer, check that water is not sitting in it.",
      ),
      pt.p(
        "Do not bake the terrarium or put it in direct sun to dry it. You will cook the plants and the moss before the substrate dries. Aim for a surface that is dry to the touch while the layer below remains cool and moist. A bamboo skewer or a finger tells you more than the glass does.",
      ),
      pt.table("Where the moisture is coming from", [
        ["Source", "What it does", "What to change"],
        ["Watering on a calendar", "Keeps the lower layer saturated", "Check the substrate before watering"],
        ["Rich compost or fresh leaf litter", "Feeds larvae and holds water", "Use a leaner mix; remove wet litter"],
        ["Blocked drainage layer", "Bottom stays waterlogged", "Siphon or rebuild"],
        ["Condensation dripping from the lid", "Surface never dries", "Vent more; wipe the lid"],
        ["Daily misting", "Surface stays damp", "Mist less; water the substrate instead"],
      ]),
      pt.h2("What to do with the larvae"),
      pt.p(
        "If the population is small, drying the surface plus traps may be enough. If it persists, there are a few options, each with a trade-off.",
      ),
      pt.p(
        "Bt israelensis, often sold as mosquito dunks or granules, is a biological control that kills fungus gnat larvae. In a terrarium, soak a small piece in water and apply that water to the substrate rather than burying the dunk. It is specific to fly larvae and does not harm plants or springtails, but it also does not fix a wet substrate. Treat it as a bridge, not a routine.",
      ),
      pt.p(
        "Beneficial nematodes are another option for houseplants, but they need a consistently moist soil environment and are difficult to manage in a small sealed container. Hydrogen peroxide drenches are widely repeated online; they can damage fine roots and microfauna and are not a reliable cure. Insecticides are a poor fit indoors, especially in a closed system where residues persist.",
      ),
      pt.p(
        "Repotting is the decisive option. If the substrate is old, compacted or sour, replace it, rinse the roots and start with a leaner mix. That removes the breeding site instead of chasing adults.",
      ),
      pt.h2("Springtails and the cleanup crew"),
      pt.pLinks([
        "Springtails eat fungi and fine detritus. They do not eat gnat larvae, but a healthy springtail population makes the substrate less fungal and less attractive to gnats. The catch is that springtails need moisture; adding them to a wet, airless substrate just moves the problem around. Read the ",
        { text: "cleanup crew guide", href: "/guides/cleanup-crew" },
        " before adding animals.",
      ]),
      pt.h2("Prevention that fits a terrarium"),
      pt.ul([
        "Quarantine new plants for two weeks and inspect the top of the root ball and the drainage holes.",
        "Use a lean, free-draining mix rather than rich compost.",
        "Keep the drainage layer working and siphon standing water.",
        "Remove dead leaves before they become a wet mat.",
        "Water by substrate feel, not by calendar.",
        "Vent the container, especially after misting.",
        "Do not overfeed a bioactive system; uneaten food feeds gnats and mould.",
      ]),
      pt.h2("When to rebuild"),
      pt.p(
        "Rebuild when the population survives two rounds of drying and trapping, when the substrate smells sour, or when you can see larvae in the drainage layer. At that point the substrate is the habitat, and replacing it is faster than treating it. The rebuild sequence in the drainage guide is the same one you would use for a waterlogged jar.",
      ),
      pt.h2("Common questions"),
      pt.h3("Are fungus gnats harmful to plants?"),
      pt.p(
        "The adults are harmless. Larvae can damage fine roots in large numbers, and the wet conditions that suit them also suit root rot. Treat a persistent population as a signal, not just a nuisance.",
      ),
      pt.h3("Do potato slices or vinegar traps work?"),
      pt.p(
        "Potato slices can attract larvae and make them easier to inspect, but they are not a control. Vinegar traps are for fruit flies and catch very little in a terrarium. Sticky traps are the more useful monitoring tool.",
      ),
      pt.h3("Will they go away if I stop watering?"),
      pt.p(
        "Often, yes, if the substrate can dry. In a sealed jar you may need to vent more, water at the edges and accept a slower dry-down. If the base stays wet, the cycle continues.",
      ),
      pt.h3("Can I use mosquito dunks in a terrarium?"),
      pt.p(
        "Bt israelensis is the active ingredient to look for. Use a small amount, applied as water, and do not rely on it to fix the moisture problem. It is a helpful bridge while the substrate dries.",
      ),
      pt.h2("The next useful step"),
      pt.pLinks([
        "If you are not sure whether the flies are fungus gnats or fruit flies, use the ",
        { text: "symptom checker", href: "/tools/symptom-checker" },
        ". If the substrate is staying wet, read the ",
        { text: "drainage guide", href: "/guides/drainage-layer" },
        " and the ",
        { text: "humidity guide", href: "/guides/humidity-without-mould" },
        " before adding anything else.",
      ]),
    ],
  }),
  article({
    id: "spider-mites-terrarium",
    title: "Spider Mites on Terrarium Plants: Early Signs and Treatment",
    summary:
      "Spider mites look like dust until the webbing appears. How to spot the damage, why humidity is not a cure, and a repeatable three-week treatment plan.",
    category: "troubleshooting",
    tags: ["pests", "ferns", "houseplants"],
    reading: 6,
    difficulty: "intermediate",
    status: "published",
    plants: ["ficus-pumila", "fittonia-albivenis", "nephrolepis-exaltata"],
    guides: ["troubleshoot-terrarium", "choose-plants"],
    articles: ["ferns-for-humid-spaces", "preventing-mold"],
    sources: ["clemson-hgic", "wsu-houseplants", "grower-observation"],
    content: [
      pt.p(
        "The leaf looked dusty. It was not. A week later there was fine webbing between the leaf and the stem, and the underside was covered in pale speckles. By then the mites had been feeding for a while.",
      ),
      pt.p(
        "Spider mites are small enough to look like a smudge or a bit of grit. They feed by piercing cells and removing the contents, which leaves the stippled, washed-out look that people mistake for dust, hard water or poor light. The mites themselves are usually on the underside, along the midrib or in the angle where the leaf meets the stem.",
      ),
      pt.p(
        "A humid terrarium is not automatically safe. Mites can arrive on a new plant, survive in a greenhouse, and build a population in a warm room before the container is even closed. What matters is to catch them while the damage is still cosmetic.",
      ),
      pt.h2("Mite damage vs dust"),
      pt.p(
        "Dust sits on the leaf and wipes off. Stippling does not. Hold the leaf up to the light: mite damage looks like tiny pale dots clustered between the veins, often with a bronzed or grey cast. Fine silk appears in the leaf axils, along the edge or between the leaf and the glass. A hand lens makes the difference obvious.",
      ),
      pt.diagram(
        "mite-damage",
        "Stippling is damage, not dust",
        "Spider mites remove cell contents from the underside, leaving pale speckles that do not wipe off. Webbing appears in leaf axils and along the edges.",
      ),
      pt.h2("Why a humid terrarium still gets mites"),
      pt.p(
        "The old advice that spider mites only thrive in dry air is too simple. Many species do better in warm, dry conditions, but they also persist in humid greenhouses and sealed containers. What matters is the leaf boundary layer, the plant's stress level and whether new plants were quarantined. A closed jar can be humid overall and still have warm, still air around a leaf.",
      ),
      pt.p(
        "Mites also exploit overcrowding. When leaves touch each other and the glass, they have protected runways and a microclimate that stays stable. A scape that looks full on day one can become a mite nursery by month three.",
      ),
      pt.h2("Where to look"),
      pt.p(
        "Check the undersides of the oldest leaves first, then the newest growth. Look at ferns, Ficus, Fittonia and anything with soft leaves. On ferns, damage often shows as brown, papery patches before webbing is visible. On Ficus, look along the midrib and where the leaf meets the stem.",
      ),
      pt.p(
        "Also check the glass. Mites can walk across the inside surface and use the film of condensation as a bridge. If you find them on one plant, inspect everything within reach before treating.",
      ),
      pt.h2("Isolate first"),
      pt.p(
        "Remove the affected plant from the display if you can do it without tearing the scape. Put it in a clear bag or a separate container, label the date and keep it away from the rest of the collection. Do not move it around the room while you decide what to do; that is how mites travel.",
      ),
      pt.p(
        "If the plant is rooted into the scape, isolate the whole container instead. Treat it last, after you have inspected the others, and change your clothes or wash your hands before working on a clean build.",
      ),
      pt.h2("Physical treatment that works"),
      pt.p(
        "For a light infestation, physical removal is often enough. Take the plant to the sink, support the root ball and rinse the undersides of the leaves with a gentle stream of room-temperature water. Repeat every three days for two to three weeks, because the eggs hatch in cycles. Wipe the leaves with a damp cloth between rinses and clean the glass.",
      ),
      pt.p(
        "Insecticidal soap can work on houseplants, but it is easy to burn tender leaves and it is a poor fit for a sealed terrarium. If you use it, test one leaf first, keep it away from moss and ferns, and follow the label. Do not spray a closed container and close it again; the residue and humidity stay in the air.",
      ),
      pt.p(
        "Predatory mites are a biological option for a persistent infestation in a larger collection. They need humidity and a food source, and they are not a good match for a small sealed jar. For a single terrarium, repeated rinsing and isolation are usually more practical.",
      ),
      pt.h2("Humidity and airflow"),
      pt.p(
        "Raising humidity helps the plant cope, but it does not reliably kill mites. Keep the container humid enough for the species, increase airflow for an hour a day and avoid wetting the foliage in the evening. Dry the leaves before the cooler night if you mist.",
      ),
      pt.p(
        "Do not seal a wet container to smother the mites. You are more likely to rot the plant than to end the infestation. The same airflow that helps the plant also makes the leaf surface less stable for mites.",
      ),
      pt.h2("When to discard"),
      pt.p(
        "Discard when the plant is already collapsing, when the growing point is covered in webbing, or when the infestation returns after two full treatment cycles. A severely damaged plant is a reservoir, and a replacement is cheaper than months of chasing.",
      ),
      pt.p(
        "Take cuttings only from clean growth, and inspect them under a lens before rooting. If the parent plant had mites, assume the cuttings can too.",
      ),
      pt.h2("Prevention"),
      pt.ul([
        "Quarantine every new plant for at least two weeks.",
        "Inspect leaf undersides before the plant goes into the scape.",
        "Leave space between leaves and the glass.",
        "Keep plants unstressed: correct light, moisture and airflow.",
        "Clean tools and pots between plants.",
        "Check the oldest leaves monthly, not just the new growth.",
      ]),
      pt.h2("A treatment calendar"),
      pt.table("Three weeks of checking", [
        ["When", "Action", "What to record"],
        ["Day 1", "Isolate, rinse undersides, clean the glass", "Number of plants affected"],
        ["Day 4", "Rinse again, inspect new growth", "New webbing or live mites"],
        ["Day 7", "Rinse, check the leaf axils", "Whether stippling is spreading"],
        ["Day 10", "Rinse, inspect the clean plants", "Any sign on neighbouring plants"],
        ["Day 14", "Rinse, decide whether to continue", "Two clear checks in a row"],
        ["Day 21", "Final inspection before returning", "No live mites, no new damage"],
      ]),
      pt.p(
        "The calendar matters because eggs hatch in waves. A single rinse kills the active mites but leaves the next generation. Three weeks of repeated checks is tedious; it is also the difference between ending the infestation and starting it again.",
      ),
      pt.h2("Springtails, predatory mites and other helpers"),
      pt.p(
        "Springtails do not eat spider mites. They process fungi and fine detritus, and they may compete with mites for surface space, but they are not a treatment. Predatory mites are a different animal: they hunt spider mites and can be useful in a larger collection, but they need humidity and a steady food supply, and they are a poor fit for a small sealed jar.",
      ),
      pt.p(
        "Do not release ladybirds or lacewing larvae into a terrarium. They need space, food and a way out. A contained jar is not a suitable habitat, and the population will die after the mites are gone.",
      ),
      pt.h2("Common questions"),
      pt.h3("Can spider mites live in a closed terrarium?"),
      pt.p(
        "Yes. They arrive on plants and can survive in humid conditions, especially in warm, still air. A sealed lid is not a barrier.",
      ),
      pt.h3("Are the tiny moving specks definitely mites?"),
      pt.p(
        "Not always. Springtails, soil mites and booklice are also small. Spider mites move slowly on the leaf, leave webbing and cause stippling. Use a lens and look at the damage pattern, not just the movement.",
      ),
      pt.h3("Does neem oil work?"),
      pt.p(
        "Neem can suppress mites, but it is not a clean fix in a terrarium. It can damage tender foliage, affect beneficial microfauna and leave a residue. Physical removal and quarantine are safer first steps.",
      ),
      pt.h3("Should I throw out the substrate?"),
      pt.p(
        "Usually not for spider mites alone. They live on the plant, not deep in the substrate. If the plant is heavily infested and the scape is small, replacing the plant is more decisive than replacing the mix.",
      ),
      pt.h2("The next useful step"),
      pt.pLinks([
        "If you are unsure whether the damage is mites, dust or algae, use the ",
        { text: "symptom checker", href: "/tools/symptom-checker" },
        ". If the plant is a fern, read the ",
        { text: "fern guide", href: "/blog/ferns-for-humid-spaces" },
        " before treating, because ferns are easy to burn.",
      ]),
    ],
  }),
  article({
    id: "root-rot-vs-underwatering",
    title: "Root Rot in a Terrarium: How to Tell It Apart from Underwatering",
    summary:
      "Limp leaves can mean root rot or drought. Use smell, stem firmness, substrate texture and a root check to tell them apart, then follow the right rescue plan.",
    category: "troubleshooting",
    tags: ["drainage", "substrate", "closed-terrarium"],
    reading: 5,
    difficulty: "beginner",
    status: "published",
    plants: ["peperomia-caperata", "fittonia-albivenis", "begonia-rex"],
    guides: ["drainage-layer", "troubleshoot-terrarium"],
    articles: ["how-often-to-water-a-terrarium", "drainage-and-substrate", "preventing-mold"],
    sources: ["clemson-hgic", "wsu-houseplants", "grower-observation"],
    content: [
      pt.p(
        "A limp plant is not a diagnosis. Both root rot and underwatering make leaves droop, fade and curl, and both can make a plant drop its oldest leaves. If you water a rotted plant because it looks thirsty, you speed up the decline. If you wait on a genuinely dry plant, it may not recover.",
      ),
      pt.p(
        "The difference is in the details: the smell, the firmness of the stem, the texture of the substrate and what the roots look like when you lift the plant. A ten-minute check is usually enough to decide which way to go.",
      ),
      pt.h2("Two failures that look alike"),
      pt.table("Reading the same symptom", [
        ["Signal", "Root rot", "Underwatering"],
        ["Leaves", "Limp, yellow, may drop green leaves", "Crisp, curling, dry edges"],
        ["Stem base", "Soft, dark, may smell", "Firm, maybe wrinkled"],
        ["Substrate", "Wet at depth, compacted", "Dry, pulling away from the glass"],
        ["Smell", "Sour or sewage-like", "Earthy, or no smell"],
        ["Roots", "Brown, mushy, sheath slips", "Pale, dry, brittle"],
      ]),
      pt.h2("The smell test"),
      pt.p(
        "Open the lid and smell the air just above the substrate. Fresh, earthy and slightly mossy is normal. A sour, sewage or strongly fungal smell is not. Do not cover it with charcoal or fragrance; the smell is information.",
      ),
      pt.p(
        "If the smell is only at the surface and the substrate below is crumbly, you may be dealing with a surface mould or a wet leaf, not root rot. If the smell is strong at the drainage layer, the lower substrate is anaerobic.",
      ),
      pt.h2("Stem and crown checks"),
      pt.p(
        "Hold the plant at the base and rock it gently. A healthy plant feels anchored. A rotted plant may lift out of the substrate with almost no resistance. Look at the stem where it meets the soil: black, soft tissue is rot. A firm stem with dry, crispy leaves points the other way.",
      ),
      pt.p(
        "For rosette plants, check the crown. Water sitting in the growing point can rot the centre while the outer leaves still look fine. If the crown is black and soft, the plant is in trouble even if the pot is not wet.",
      ),
      pt.h2("Reading the substrate"),
      pt.p(
        "Push a finger or a bamboo skewer two to three centimetres into the mix. It should feel cool and moist, not dripping. Squeeze a handful: it should hold its shape for a moment and then crumble. A ball that stays wet and compacted is holding too much water. A mix that is dusty and pulls away from the glass is too dry.",
      ),
      pt.diagram(
        "root-health",
        "Roots tell you which problem you have",
        "Healthy roots are firm and pale in a crumbly mix. Rotted roots are brown, soft and sitting in a dark, wet layer with little air.",
      ),
      pt.h2("Emergency triage"),
      pt.ol([
        "Stop watering and open the container wide.",
        "Check the drainage layer for standing water.",
        "Lift the plant and inspect the roots.",
        "Cut away brown, soft roots with clean scissors.",
        "Repot into fresh, free-draining mix at the same height.",
        "Keep the plant humid but not wet for two weeks.",
      ]),
      pt.p(
        "If the roots are pale and firm but the leaves are limp, the problem may be drought, heat or a root disturbance from recent planting. Water slowly at the edge, let it soak in and wait a day before adding more.",
      ),
      pt.h2("Rescuing a plant with partial roots"),
      pt.p(
        "A plant with some healthy roots can recover. Use a small container so the remaining roots are not sitting in a large volume of wet mix. Keep the substrate barely damp, put the plant in bright diffuse light and do not fertilise. A clear plastic bag over the top for a week can reduce transpiration, but open it daily to exchange air.",
      ),
      pt.p(
        "Expect slow growth for a month. New leaves are the sign that the root system is working again. If the stem continues to soften, the plant is not recoverable.",
      ),
      pt.h2("Rebuilding the substrate"),
      pt.p(
        "If most of the root system is gone, or the substrate is sour and compacted, rebuild. Save the healthy tops as cuttings if the species propagates easily, discard the old mix and clean the container. Reusing a wet, anaerobic substrate is how the same problem returns.",
      ),
      pt.h2("Prevention"),
      pt.ul([
        "Water by substrate feel, not by calendar.",
        "Keep a drainage layer and a mesh separation.",
        "Use a mix that holds structure: bark, pumice and coir, not fine compost alone.",
        "Leave the crown above the substrate line.",
        "Vent the container and keep air moving.",
        "Do not bury a plant deeper to hide a leggy stem.",
      ]),
      pt.h2("A root check without repotting everything"),
      pt.p(
        "You do not always need to lift the plant. If the container has a drainage layer, look at the water line and smell the aggregate. If the plant sits near the glass, check the substrate at the edge: dark, slimy mix against the glass is a bad sign. A gentle tug at the base tells you whether the roots are anchored. If the stem lifts with almost no resistance, stop tugging and inspect properly.",
      ),
      pt.p(
        "For a plant rooted into a scape, lift the whole root ball with a spoon or a small fork rather than pulling the stem. Keep the root ball intact until you can see the outer roots. If the outer roots are pale and firm, the problem may be at the crown or above the substrate, not in the root zone.",
      ),
      pt.h2("What recovery actually looks like"),
      pt.table("A realistic recovery timeline", [
        ["When", "What you may see", "What it means"],
        ["Day 1–3", "Leaves still limp, some yellowing", "Transplant shock; not a failure yet"],
        ["Week 1", "No new growth, old leaves may drop", "Roots are rebuilding; keep it barely damp"],
        ["Week 2–3", "First new leaf or bud", "The root system is working again"],
        ["Week 4–6", "Firmer stems, smaller but stable leaves", "Gradual recovery; do not rush fertiliser"],
      ]),
      pt.p(
        "Do not fertilise a recovering plant. It has few roots and cannot use the nutrients; the excess feeds algae and mould. Wait until there is a full new flush of growth, then use a very dilute feed if the plant looks pale.",
      ),
      pt.h2("Temperature and airflow change the risk"),
      pt.p(
        "A cool, wet substrate is more dangerous than a warm, moist one because roots use less water and the mix stays saturated for longer. A warm room with stagnant air is also risky: the plant transpires, the substrate stays wet and the oxygen drops. The safest combination is a moderate temperature, a free-draining mix and gentle air exchange.",
      ),
      pt.p(
        "If the container sits against a cold window in winter, move it back a little. Condensation on the inside of the glass is normal; water running down the glass all day is not. Wipe the glass and vent the container rather than adding a heater.",
      ),
      pt.h2("Common questions"),
      pt.h3("Can root rot recover on its own?"),
      pt.p(
        "Occasionally, if only a few fine roots are affected and the substrate dries. More often it spreads. Lifting the plant and cutting the damaged roots gives it a real chance.",
      ),
      pt.h3("Should I water a limp plant?"),
      pt.p(
        "Check the substrate first. If it is wet at depth and smells sour, water makes it worse. If it is dry and the leaves are crisp, water slowly and wait.",
      ),
      pt.h3("Does charcoal stop root rot?"),
      pt.p(
        "No. Charcoal can adsorb some odours, but it cannot restore oxygen to a saturated substrate. Drainage, a better mix and less water are the fixes.",
      ),
      pt.h3("Can I reuse the old substrate after drying it?"),
      pt.p(
        "For a small ornamental terrarium, it is rarely worth it. The structure has collapsed and the organic matter is breaking down. Use fresh mix and compost the old substrate.",
      ),
      pt.h2("The next useful step"),
      pt.pLinks([
        "If the plant is still alive but you are not sure what caused the collapse, run the ",
        { text: "symptom checker", href: "/tools/symptom-checker" },
        ". If the drainage layer is full, read the ",
        { text: "drainage guide", href: "/guides/drainage-layer" },
        " before you replant.",
      ]),
    ],
  }),
  article({
    id: "algae-terrarium-glass",
    title: "Algae on Terrarium Glass: Causes, Cleaning and Long-Term Balance",
    summary:
      "Green film on the glass is a light and nutrient problem, not just a cleaning problem. How to tell algae from cyanobacteria and stop it returning.",
    category: "troubleshooting",
    tags: ["lighting", "closed-terrarium", "substrate"],
    reading: 6,
    difficulty: "beginner",
    status: "published",
    plants: ["anubias-barteri-nana", "taxiphyllum-barbieri"],
    guides: ["maintain-terrarium", "troubleshoot-terrarium"],
    articles: ["preventing-mold", "open-vs-closed"],
    sources: ["wsu-houseplants", "abg-vivarium", "grower-observation"],
    content: [
      pt.p(
        "A green haze on the glass is not a cleaning failure. It is a sign that light, water and nutrients are arriving faster than the plants can use them. Cleaning the glass removes the evidence; changing the balance removes the cause.",
      ),
      pt.p(
        "The first step is to identify what is growing. Green algae, cyanobacteria and hard-water film look similar in a photograph and behave very differently. Cleaning them the same way is why some terrariums stay cloudy for months.",
      ),
      pt.h2("Identify the film"),
      pt.p(
        "Green algae is usually a soft, green film on the glass, often strongest on the side facing the light. It wipes off easily and does not smell. Cyanobacteria is a dark green, blue-green or brownish mat on the substrate, wood or waterline. It can look slimy, lift in sheets and smell unpleasant. Hard-water film is white, chalky and crusty; it does not wipe away with water alone.",
      ),
      pt.diagram(
        "algae-vs-cyano",
        "Algae and cyanobacteria are different problems",
        "Algae need light and grow as a green film on glass. Cyanobacteria form a dark mat on the substrate or waterline and often smell unpleasant.",
      ),
      pt.table("Three films that look alike", [
        ["Film", "Where it grows", "Texture", "Smell"],
        ["Green algae", "Glass, hardscape, near light", "Soft film", "None"],
        ["Cyanobacteria", "Substrate, waterline, still water", "Slimy mat", "Often unpleasant"],
        ["Hard-water film", "Glass, rim, leaves", "Chalky crust", "None"],
      ]),
      pt.h2("Cleaning without scratches"),
      pt.p(
        "Use a soft, clean cloth or a plastic scraper. Avoid kitchen scourers, steel wool and abrasive powders; they scratch glass and ruin acrylic. Do not use household glass cleaner inside a terrarium. A dilute vinegar solution can dissolve mineral film, but rinse the surface with water afterwards and keep it away from roots and moss.",
      ),
      pt.p(
        "Work from the top down and wipe the scraper after each pass. If algae is thick, remove it with a paper towel first so you are not spreading it across the glass. Clean the lid as well; condensation carries nutrients and spores back down.",
      ),
      pt.h2("Light and photoperiod"),
      pt.p(
        "Algae respond to light faster than most terrarium plants do. If the glass greens within a week of cleaning, reduce the photoperiod or diffuse the light before adding anything else. A container on a sunny sill can receive several times more light in summer than in winter; the algae bloom is often seasonal.",
      ),
      pt.p(
        "Do not solve it by turning the light off for a week. The plants slow down, the algae often return and the moss may brown. Reduce the intensity or duration gradually and keep a consistent daily cycle. The lighting planner can help you choose a realistic photoperiod for the plant group.",
      ),
      pt.h2("Nutrients and feeding"),
      pt.p(
        "Algae need nutrients as well as light. Over-fertilising, rich fresh compost, uneaten food, dead leaves and animal waste all feed it. In a closed terrarium, the nutrient load is whatever you put in at the start; every dead leaf adds to it. In a paludarium, fish waste and food are the main inputs.",
      ),
      pt.p(
        "Do not add fertiliser to a terrarium with an algae problem. Remove dead tissue, feed less and do a partial water change in a water section. If the substrate is fresh and rich, give the plants time to root before judging the algae.",
      ),
      pt.h2("Water movement in a paludarium"),
      pt.p(
        "Still water is an algae invitation. A small pump, a filter outlet or even a gentle surface ripple keeps the water from stratifying and discourages cyanobacteria. Make sure the filter is accessible and clean it before flow drops. In a terrarium without a water section, airflow around the glass plays the same role.",
      ),
      pt.h2("Prevention that does not starve the plants"),
      pt.ul([
        "Keep enough plant mass to use the light you provide.",
        "Clean the glass before the film becomes a mat.",
        "Remove dead leaves and uneaten food promptly.",
        "Avoid fertiliser unless a plant is genuinely deficient.",
        "Use a consistent photoperiod rather than bursts of bright light.",
        "In a paludarium, keep the filter running and change part of the water.",
        "Add snails or shrimp only if the water volume and conditions suit them.",
      ]),
      pt.p(
        "A cleanup crew can help in a paludarium, but it is not a substitute for light and nutrient control. Snails graze glass and surfaces; they do not remove the cause. In a small terrarium, manual cleaning is usually more reliable.",
      ),
      pt.h2("When to rebuild"),
      pt.p(
        "If cyanobacteria keeps returning across the substrate, if the lower layer smells sour, or if algae returns within days despite reduced light and cleaning, the substrate is the problem. Rebuild with a freer mix and a working drainage layer rather than cleaning the same surface every week.",
      ),
      pt.h2("A five-minute cleaning routine"),
      pt.p(
        "Once the balance is close, a weekly pass keeps the glass clear without turning cleaning into a project. Wipe the front and sides with a soft cloth, scrape the stubborn spots with a plastic blade, clean the lid and check the corners where condensation collects. Work top to bottom so debris falls onto the substrate rather than into a clean corner.",
      ),
      pt.p(
        "Do not scrub moss or slow-growing leaves to remove algae. You will damage the surface you are trying to protect. If algae is growing on a plant, improve the light and nutrient balance; a physical scrub is a last resort.",
      ),
      pt.h2("When light is not the problem"),
      pt.p(
        "If the glass greens again within days after reducing light, look at nutrients. A rich new substrate, fertiliser, uneaten food, dead leaves or animal waste can all feed algae in moderate light. In a closed terrarium, the nutrient load is set at planting; in a paludarium, it arrives with every feed.",
      ),
      pt.p(
        "Check the drainage layer too. A saturated base keeps organic matter breaking down and releases nutrients into the water film. Cleaning the glass without fixing the substrate is a weekly chore with no end.",
      ),
      pt.h2("Grazers are not a strategy"),
      pt.p(
        "Snails and shrimp can help in a paludarium with enough water volume, but they add waste and biosecurity risk, and they do not fix the light or nutrient imbalance. In a small terrarium, a snail may eat the moss you wanted to keep. Add animals only when the water section is stable and the species suits the tank.",
      ),
      pt.p(
        "The same caution applies to algae-eating fish. They grow, produce waste and may disturb the bank. A planted paludarium with a filter and a sensible photoperiod needs less grazing than a bare tank, not more.",
      ),
      pt.h2("Common mistakes"),
      pt.ul([
        "Cleaning with a dirty sponge that spreads algae back across the glass.",
        "Using a kitchen scourer and leaving permanent scratches.",
        "Turning the light off for a week and calling it a fix.",
        "Adding fertiliser to a terrarium that already has an algae bloom.",
        "Leaving dead leaves in the water section.",
        "Sealing the lid tighter to keep humidity in when the substrate is already wet.",
      ]),
      pt.h2("Common questions"),
      pt.h3("Is algae harmful to terrarium plants?"),
      pt.p(
        "A light film is mostly cosmetic. A thick mat on the glass reduces light, and algae on moss or slow growers can smother them. Cyanobacteria is more serious because it signals low oxygen and poor water movement.",
      ),
      pt.h3("Can I use a magnet cleaner?"),
      pt.p(
        "Only if it is designed for glass and the pad is clean. A trapped grain of sand will scratch the surface. For acrylic, use a plastic scraper and plenty of water.",
      ),
      pt.h3("Does vinegar kill algae?"),
      pt.p(
        "It can help with mineral film and some surface algae, but it is not a systemic fix. Rinse thoroughly and keep it away from plant roots and moss.",
      ),
      pt.h3("Why does algae grow only on one side?"),
      pt.p(
        "That side receives more light or condensation. Rotating the container regularly evens out the exposure and makes the pattern easier to read.",
      ),
      pt.h2("The next useful step"),
      pt.pLinks([
        "If you are not sure whether the film is algae, cyanobacteria or mineral stain, use the ",
        { text: "symptom checker", href: "/tools/symptom-checker" },
        ". If light is the suspected driver, open the ",
        { text: "lighting planner", href: "/tools/lighting-planner" },
        " and compare your current photoperiod with the plant group.",
      ]),
    ],
  }),
  article({
    id: "sour-smell-terrarium",
    title: "Why a Terrarium Smells Sour (and What to Do in the First 48 Hours)",
    summary:
      "A sour terrarium smell means the substrate has gone anaerobic. A 48-hour triage, what can be saved, and when a rebuild is the honest choice.",
    category: "troubleshooting",
    tags: ["drainage", "mould", "closed-terrarium"],
    reading: 6,
    difficulty: "beginner",
    status: "published",
    plants: ["peperomia-caperata", "fittonia-albivenis"],
    guides: ["drainage-layer", "humidity-without-mould", "troubleshoot-terrarium"],
    articles: ["drainage-and-substrate", "preventing-mold"],
    sources: ["clemson-hgic", "abg-vivarium", "grower-observation"],
    content: [
      pt.p(
        "If opening the lid smells like a drain, the problem is oxygen. A sour, sewage or rotten-egg smell is not the smell of healthy soil. It is the smell of anaerobic bacteria working in a substrate that has lost its air spaces.",
      ),
      pt.p(
        "This is different from the earthy smell of fresh substrate or the musty smell of surface mould. It is also more serious. Mould can sit on the surface while the root zone is still functioning. Anaerobic rot means the roots are already suffocating.",
      ),
      pt.p(
        "The first 48 hours decide how much you can save. Acting quickly is better than waiting for the plant to collapse, because the smell often appears before the leaves do.",
      ),
      pt.h2("What the smell is telling you"),
      pt.p(
        "Anaerobic bacteria produce hydrogen sulphide and other volatile compounds when oxygen is low. The smell is a by-product of a substrate that is saturated and compacted, not a stain you can wipe away. Venting the top helps for an hour, but the lower layer stays airless until water drains or the mix is replaced.",
      ),
      pt.diagram(
        "anaerobic-zones",
        "A sour smell means the lower layer has no oxygen",
        "Water fills the air spaces, oxygen drops with depth, and anaerobic bacteria produce hydrogen sulphide. Venting the top does not fix the bottom.",
      ),
      pt.table("Earthy vs sour vs fungal", [
        ["Smell", "What it usually means", "First move"],
        ["Fresh, earthy, mossy", "Normal substrate", "No action"],
        ["Musty, mushroom-like", "Surface mould or fresh organic matter", "Remove mould, vent, dry the surface"],
        ["Sour, sewage, rotten egg", "Anaerobic substrate", "Stop water, drain, inspect, rebuild if needed"],
        ["Chemical or solvent", "Cleaner, glue or preservative", "Remove the source and ventilate"],
      ]),
      pt.h2("First 48 hours"),
      pt.ol([
        "Stop watering immediately.",
        "Open the container and remove the lid for an hour.",
        "Check the drainage layer for standing water.",
        "Remove dead leaves, wet litter and any soft plant tissue.",
        "Do not stir the deep substrate; that can spread the anaerobic layer.",
        "Smell again after an hour. If the smell is still strong at depth, plan a rebuild.",
      ]),
      pt.p(
        "If the container has an access point, siphon or tilt out the water in the drainage layer. If it does not, a paper towel wick can pull some water up from the reservoir, but it will not rescue a saturated substrate on its own.",
      ),
      pt.h2("Draining and venting"),
      pt.p(
        "Tilt the container carefully over a sink or a bowl, supporting the hardscape so it does not slide. Do not shake it; you will mix the anaerobic layer into the root zone. If the drainage layer is full, water may come out slowly. Give it time.",
      ),
      pt.p(
        "After draining, leave the lid off in a bright, indirectly lit place for a few hours. Avoid direct sun. A small fan on the other side of the room can move air without blasting the plants. If the surface dries but the smell returns the next day, the lower layer is still the problem.",
      ),
      pt.h2("What can be saved"),
      pt.p(
        "Healthy plants with firm, pale roots can often be saved. Lift them, rinse the roots and remove any brown, soft tissue. Hardscape can be scrubbed and soaked; wood may need longer. Moss is usually discarded if it has been sitting on a sour layer, because the base is already dead even if the tips are green.",
      ),
      pt.p(
        "Do not reuse the old substrate. It has lost structure and is full of the bacteria that caused the smell. Compost it or discard it, and clean the container before rebuilding.",
      ),
      pt.h2("When rebuilding is honest"),
      pt.p(
        "Rebuild if the smell returns within a day, if water is visible above the drainage stone after draining, if the substrate is compacted into a solid layer, or if most roots are brown. Patching a sour substrate with charcoal, more stone or a fragrance does not restore oxygen.",
      ),
      pt.h2("Rebuild checklist"),
      pt.ol([
        "Clean the container with water and a soft cloth; avoid soap residue.",
        "Add fresh, rinsed drainage aggregate.",
        "Cover it with mesh that reaches the walls.",
        "Mix a fresh, free-draining substrate and moisten it lightly.",
        "Replant healthy divisions at the correct depth.",
        "Keep the lid vented for the first week and water only when the surface dries.",
      ]),
      pt.h2("Prevention"),
      pt.ul([
        "Keep the drainage layer working and check it monthly.",
        "Water less than you think, especially in a sealed container.",
        "Use a mix with bark and pumice, not fine compost alone.",
        "Avoid a deep substrate in a shallow container.",
        "Remove dead leaves before they form a wet mat.",
        "Do not seal a warm, wet container without air exchange.",
      ]),
      pt.h2("The drainage layer is your early warning"),
      pt.p(
        "A working drainage layer gives you a place to look before the plants show symptoms. Check the water line through the glass, smell the aggregate when you open the lid and look for a white mineral crust around the stones. If water sits above the stone for more than a day, the substrate is wicking it back up or the layer is blocked.",
      ),
      pt.p(
        "If there is an access point, siphon the reservoir. If there is not, tilt the container and use a paper towel wick as a temporary measure. A permanent fix needs a drain point or a rebuild; a full reservoir will keep the lower substrate airless.",
      ),
      pt.h2("What not to do"),
      pt.ul([
        "Do not stir the deep substrate; you will mix the anaerobic layer into the root zone.",
        "Do not add charcoal and close the lid; the smell may fade while the oxygen problem remains.",
        "Do not perfume the room or use air freshener near the container.",
        "Do not water to flush it through unless the container has a working drain.",
        "Do not seal the lid to keep the humidity in while the substrate is wet.",
        "Do not wait for the leaves to recover before acting; the smell is the earlier signal.",
      ]),
      pt.h2("Rebuilding without losing the scape"),
      pt.p(
        "You can often keep the hardscape and the healthy plants. Lift the plants, rinse the roots and cut away soft tissue. Scrub the wood and stone, then soak them in clean water for an hour. Clean the container with water and a soft cloth; avoid soap residue. Keep the moss only if it was on a healthy surface and the base is still green.",
      ),
      pt.p(
        "Reassemble with fresh drainage, fresh mesh and a fresh mix. Do not reuse the old substrate as a bottom layer for the microbes. The microbes you want will colonise the new mix; the ones you do not want are already established in the old one.",
      ),
      pt.h2("A note on the smell and the room"),
      pt.p(
        "Hydrogen sulphide is the compound behind the rotten-egg smell. A small terrarium is not a major exposure risk, but do not hold your face over the opening and take a deep breath. Open a window, work in a ventilated room and take breaks if the smell is strong. If the container is large or the smell is intense, move it outside to drain before working on it.",
      ),
      pt.h2("Common questions"),
      pt.h3("Is a sour smell always root rot?"),
      pt.p(
        "Not always, but it is a serious warning. Surface mould can smell musty without the substrate going anaerobic. A sour or sewage smell at depth is the stronger signal.",
      ),
      pt.h3("Can charcoal remove the smell?"),
      pt.p(
        "It may mask it for a short time. It cannot restore oxygen or drain water. If the smell returns after charcoal, the substrate is still the problem.",
      ),
      pt.h3("Should I repot immediately?"),
      pt.p(
        "If the smell is strong at depth and the substrate is saturated, yes. If it is mild and the surface can dry, a 48-hour vent and drain is worth trying first.",
      ),
      pt.h3("Will the plants recover after a rebuild?"),
      pt.p(
        "Plants with healthy roots usually do. Expect some leaf loss and slow growth for a few weeks. Keep the new substrate barely damp, not wet.",
      ),
      pt.h2("The next useful step"),
      pt.pLinks([
        "If the smell comes with limp, yellowing plants, read the ",
        { text: "root rot guide", href: "/blog/root-rot-vs-underwatering" },
        ". If you are rebuilding, follow the ",
        { text: "drainage guide", href: "/guides/drainage-layer" },
        " so the new layer does not repeat the same mistake.",
      ]),
    ],
  }),

  article({
    id: "akadama-pumice-lava-rock",
    title: "Akadama vs Pumice vs Lava Rock: Which Drainage Layer Works?",
    summary:
      "Akadama, pumice and lava rock are not interchangeable. Compare weight, pore space, water retention, cost and how each ages before copying a recipe.",
    category: "materials-and-substrates",
    tags: ["drainage", "substrate", "beginner"],
    reading: 5,
    difficulty: "beginner",
    status: "published",
    guides: ["drainage-layer", "build-closed-terrarium"],
    articles: ["drainage-and-substrate", "preventing-mold"],
    sources: ["abg-vivarium", "wsu-houseplants", "grower-observation"],
    content: [
      pt.p(
        "The drainage layer is the most over-prescribed part of a terrarium. Most guides give a depth and a material without explaining what the material is doing. Akadama, pumice and lava rock are all sold as drainage, but they behave differently in the hand, on the scale and after a year in a wet container.",
      ),
      pt.p(
        "The question worth asking is not which one is best. It is which one suits this container, this mix and this watering habit. A light 20 cm jar and a heavy 60 cm tank do not need the same aggregate.",
      ),
      pt.h2("What a drainage layer is for"),
      pt.p(
        "A drainage layer is a buffer. It gives excess water somewhere to go and keeps the bottom of the substrate out of standing water. It also creates a reservoir of air spaces, which is why coarse material works and fine sand does not. It is not a filter, and it does not make a dense mix drain freely.",
      ),
      pt.p(
        "The layer only works if the pores are connected. If fine particles wash down and fill the gaps, water stops moving and the reservoir becomes stagnant. That is why the mesh separation matters as much as the stone.",
      ),
      pt.diagram(
        "particle-functions",
        "Particle shape sets the job",
        "Coarse, porous materials create air space. Fine sand fills the gaps. A drainage layer needs connected pores, not just a hard material.",
      ),
      pt.h2("Akadama"),
      pt.p(
        "Akadama is a fired clay granule used in bonsai. It holds water inside the granule, holds nutrients at its surface and breaks down slowly into smaller particles. That makes it useful in a mix, but it is not the most efficient use of space in a pure drainage layer.",
      ),
      pt.p(
        "In a terrarium, akadama is better used as a structural component of the substrate than as the drainage reservoir. It is heavy when wet, expensive, and it eventually softens. If you already use it for bonsai, a thin layer can work; if you are buying a drainage material from scratch, pumice or lava rock usually gives more air space for the money.",
      ),
      pt.h2("Pumice"),
      pt.p(
        "Pumice is volcanic glass full of closed and open pores. It is light, rinses clean and keeps its structure for years. The open pores hold a little water and provide surface for microbes, while the spaces between the pieces do the drainage work.",
      ),
      pt.p(
        "The main drawbacks are dust and float. Rinse it until the runoff is clear, and mix it into the substrate rather than leaving a dry layer on top. In a shallow container, a 2–3 cm layer is enough; deeper layers take growing space without adding much benefit.",
      ),
      pt.h2("Lava rock"),
      pt.p(
        "Lava rock is heavier and rougher than pumice. Its surface is open and irregular, which makes it good for microbial colonisation and for gripping a bank in a paludarium. It is also cheap and available in several grades.",
      ),
      pt.p(
        "The rough edges can damage roots if you press plants against them, and the dust is abrasive. Rinse it well and use a mesh layer. In a glass container, lava rock also makes the build heavier; check the shelf before you fill a large tank.",
      ),
      pt.h2("Weight, cost and container choice"),
      pt.table("A practical comparison", [
        ["Material", "Weight", "Air space", "Water held", "Aging"],
        ["Akadama", "Heavy wet", "Moderate", "High", "Softens and breaks down"],
        ["Pumice", "Light", "High", "Moderate", "Stable for years"],
        ["Lava rock", "Medium–heavy", "High", "Low–moderate", "Stable, rough edges"],
        ["Coarse gravel", "Heavy", "High", "Low", "Stable, cheap"],
      ]),
      pt.p(
        "A light jar on a shelf is easier with pumice. A paludarium bank needs the weight and grip of lava rock. A bonsai-style display may already have akadama in the mix, and a thin layer can be justified. The container decides more than the label on the bag.",
      ),
      pt.h2("Reuse and cleaning"),
      pt.p(
        "Pumice and lava rock can be rinsed and reused if they are not contaminated with roots, algae or soap. Sieve out the fines, rinse until the water runs clear and dry them before storage. Akadama is more fragile; once it has broken down, it is better composted than reused as drainage.",
      ),
      pt.p(
        "Never clean any of these with household soap or disinfectant. The residue stays in the pores and is difficult to rinse out. Plain water and a soft brush are enough.",
      ),
      pt.h2("A decision table"),
      pt.table("Choose by job", [
        ["Job", "First choice", "Why"],
        ["Light jar, easy to move", "Pumice", "High air space at low weight"],
        ["Paludarium bank", "Lava rock", "Grips, heavy, open surface"],
        ["Bonsai-style mix", "Akadama", "Water and nutrient holding"],
        ["Budget build", "Coarse gravel or pumice", "Cheap, stable, easy to rinse"],
        ["Shallow moss dish", "Thin pumice or no layer", "Do not sacrifice root depth"],
      ]),
      pt.h2("How the layer behaves after a year"),
      pt.p(
        "Pumice and lava rock are stable. They may collect roots, fines and biofilm, but the particles do not dissolve. Akadama is different: it softens, cracks and breaks into smaller pieces. Those fines migrate into the mesh and reduce the pore space the layer was supposed to provide.",
      ),
      pt.p(
        "If you use akadama, inspect it at the first rebuild. Sieve out the broken material and replace it rather than rinsing it back into service. A layer that has turned to paste is no longer a drainage layer.",
      ),
      pt.p(
        "Pumice and lava can be reused after rinsing, but roots and algae should be removed. Do not reuse aggregate from a sour or diseased build without cleaning it thoroughly and drying it.",
      ),
      pt.h2("Depth and mesh"),
      pt.p(
        "Two to four centimetres is enough for most containers. A shallow moss dish may need only one to two centimetres, because root depth matters more than reservoir volume. A deep paludarium bank may need a false bottom and a siphon point instead of a simple stone layer.",
      ),
      pt.p(
        "The mesh is not optional. Cut it slightly wider than the container so it climbs the walls, and overlap the corners. If substrate can wash into the aggregate, the layer will clog from the top down and you will not see it until water stops moving.",
      ),
      pt.h2("Washing dust without soap"),
      pt.p(
        "Rinse the aggregate in a bucket until the runoff is clear. Akadama and lava rock produce a lot of dust; pumice less so. Swirl the material with your hand, pour off the cloudy water and repeat. Do not use soap or disinfectant; the pores hold residue.",
      ),
      pt.p(
        "Wear a mask when handling a large bag of dry pumice or akadama. The dust is fine and unpleasant, and there is no reason to breathe it in a small room.",
      ),
      pt.h2("Common mistakes"),
      pt.ul([
        "Using a thick layer of stone and calling it drainage without a mesh separation.",
        "Putting fine sand at the bottom because it looks like a filter.",
        "Mixing akadama, pumice and lava into one layer without knowing what each is doing.",
        "Reusing broken-down akadama because it is expensive.",
        "Judging the layer by colour instead of by water level and smell.",
      ]),
      pt.h2("Common questions"),
      pt.h3("Can I mix all three?"),
      pt.p(
        "Yes, but keep the jobs separate. A thin pumice or lava drainage layer under a mix that contains akadama is reasonable. Mixing all three into the drainage layer does not create a better reservoir; it just makes the layer harder to inspect.",
      ),
      pt.h3("Is akadama better than pumice?"),
      pt.p(
        "Not for drainage. Akadama holds water and nutrients; pumice holds more air. If the goal is a free-draining base, pumice or lava rock is the more direct choice.",
      ),
      pt.h3("Does the drainage layer need to be 5 cm deep?"),
      pt.p(
        "Usually not. Two to four centimetres is enough in most containers. A deeper layer takes away root space and can become a stagnant reservoir if there is no way to remove water.",
      ),
      pt.h3("Can I use aquarium gravel?"),
      pt.p(
        "Yes, if it is inert and rinsed. Avoid gravel with limestone or shells in a soft-water paludarium; it can raise hardness. Coarse, rounded gravel is easier on roots than sharp lava.",
      ),
      pt.h2("The next useful step"),
      pt.pLinks([
        "Use the ",
        { text: "substrate calculator", href: "/tools/substrate-calculator" },
        " to turn the layer depth into litres, then read the ",
        { text: "drainage guide", href: "/guides/drainage-layer" },
        " for the mesh and false-bottom details.",
      ]),
    ],
  }),
  article({
    id: "activated-charcoal-terrarium",
    title: "Activated Charcoal in a Terrarium: Helpful or Habit?",
    summary:
      "Activated charcoal adsorbs some compounds, but it cannot fix a wet, airless terrarium. What it can do, what it cannot, and how much to use in a terrarium.",
    category: "materials-and-substrates",
    tags: ["substrate", "drainage", "mould"],
    reading: 5,
    difficulty: "beginner",
    status: "published",
    guides: ["drainage-layer", "humidity-without-mould"],
    articles: ["drainage-and-substrate", "preventing-mold"],
    sources: ["abg-vivarium", "wsu-houseplants", "grower-observation"],
    content: [
      pt.p(
        "Charcoal is the most repeated advice in terrarium building and the least examined. A thin black layer appears in almost every tutorial, usually with the vague claim that it keeps the terrarium fresh. Sometimes it helps. Often it is a habit that takes up space and hides a wet substrate.",
      ),
      pt.p(
        "A better question is what you expect the charcoal to do. Odour control, drainage and biological stability are different jobs, and charcoal only does one of them partially.",
      ),
      pt.h2("What activated charcoal does"),
      pt.p(
        "Activated charcoal is carbon with a vast network of tiny pores. Those pores adsorb certain organic compounds and gases from the air and water that pass through them. It is used in filters because a large surface area gives contaminants somewhere to stick.",
      ),
      pt.p(
        "In a terrarium, the amount of air movement through a thin layer is small. The charcoal may adsorb some odorous compounds near it, but it is not a circulating filter. It also does not absorb water like a sponge; the drainage layer does that job.",
      ),
      pt.diagram(
        "charcoal-saturation",
        "Charcoal has a finite capacity",
        "Adsorption is fast at first and then slows as the pore sites fill. Once saturated, the charcoal stops helping and can release what it held.",
      ),
      pt.h2("What it does not do"),
      pt.ul([
        "It does not create air space; coarse stone does that.",
        "It does not remove standing water from the drainage layer.",
        "It does not oxygenate a compacted substrate.",
        "It does not prevent mould if the surface stays wet.",
        "It does not last forever.",
      ]),
      pt.p(
        "This matters because charcoal is often used as a substitute for drainage discipline. A jar with a thick charcoal layer and a saturated base still smells. The charcoal may mask the smell for a week, which is worse than no charcoal at all.",
      ),
      pt.h2("Saturation"),
      pt.p(
        "Every pore site can fill. Once the charcoal is saturated, it stops adsorbing and can release compounds back into the system, especially if the substrate turns sour or the temperature rises. In a closed container with no flow, that point can arrive sooner than people expect.",
      ),
      pt.p(
        "There is no useful service life you can read from the outside. If the charcoal has been in a wet, organic system for a year, treat it as exhausted rather than permanent.",
      ),
      pt.h2("How thick a layer"),
      pt.p(
        "If you use it, keep it thin: a few millimetres to one centimetre, above the mesh and below the substrate. It should not replace any part of the drainage aggregate. A thin band is enough to do the small job it can do without stealing root space.",
      ),
      pt.p(
        "Do not bury a thick block of charcoal at the bottom of a sealed jar. It reduces the volume available for drainage and makes the layer harder to inspect.",
      ),
      pt.h2("Charcoal vs drainage stone"),
      pt.table("Different jobs", [
        ["Material", "Main job", "Failure mode"],
        ["Charcoal", "Adsorbs some compounds", "Saturates; can release them"],
        ["Pumice", "Creates air space", "Fines wash in and block pores"],
        ["Lava rock", "Creates air space and grip", "Rough edges; heavy"],
        ["Gravel", "Creates air space", "Weight; limestone can raise pH"],
      ]),
      pt.h2("When it is worth using"),
      pt.p(
        "A thin charcoal layer can be reasonable in a new build with a rich organic mix, where the first few weeks produce odours while the system settles. It can also be used in a small display where a little odour control matters and the drainage layer is already working.",
      ),
      pt.p(
        "It is not worth using as a rescue for a sour substrate, as a replacement for mesh, or as an excuse to water more. In those cases, the charcoal is treating the symptom while the cause continues.",
      ),
      pt.h2("When it hides a problem"),
      pt.p(
        "If the terrarium smells sour, the charcoal is not the fix. A sour smell means the lower substrate has lost oxygen. Adding charcoal and closing the lid may reduce the smell for a few days while the roots continue to suffer.",
      ),
      pt.p(
        "The same applies to a wet drainage layer. Charcoal cannot remove water. If the reservoir is full, the system needs drainage, a siphon point or a rebuild.",
      ),
      pt.h2("How to add it without making it a layer"),
      pt.p(
        "If you use charcoal, put a thin band above the mesh and below the substrate. Half a centimetre to one centimetre is enough. Do not mix it through the whole substrate; it is not a structural component and it does not need to be everywhere.",
      ),
      pt.p(
        "Keep it optional. A build without charcoal, with a working drainage layer and a free-draining mix, is not missing a critical ingredient. A build with charcoal but a saturated base still has a problem.",
      ),
      pt.h2("Charcoal in a bioactive system"),
      pt.p(
        "In a bioactive terrarium, the microfauna and the substrate do the long-term processing. Charcoal does not feed springtails or isopods, and it does not replace leaf litter. It may adsorb some odorous compounds, but the living system is what keeps the substrate functioning.",
      ),
      pt.p(
        "Do not add charcoal to “sterilise” a bioactive mix. The aim is a stable community, not a sterile one. If the substrate smells sour, the answer is oxygen and drainage, not more carbon.",
      ),
      pt.h2("A simple test for whether you need it"),
      pt.ol([
        "Open the container and smell the air. Earthy and fresh means the system is working.",
        "Check the drainage layer. If water is visible above the stone, fix that first.",
        "Feel the substrate at depth. If it is soggy, charcoal will not help.",
        "If the only issue is a faint odour in a new, rich build, a thin charcoal band may be reasonable.",
      ]),
      pt.p(
        "If the smell is strong or returns within days, skip the charcoal and investigate the substrate. Masking a sour smell is not the same as fixing it.",
      ),
      pt.h2("Common mistakes"),
      pt.ul([
        "Using a thick block of charcoal as a drainage layer.",
        "Using barbecue briquettes with binders and additives.",
        "Adding charcoal to a waterlogged jar and closing the lid.",
        "Assuming charcoal never needs replacing.",
        "Using charcoal instead of a mesh separation.",
      ]),
      pt.h2("A note on water movement"),
      pt.p(
        "Charcoal is not a water filter. Water that passes through a thin band has very little contact time, and the flow in a sealed terrarium is close to zero. If the water section of a paludarium is cloudy, use a filter and partial water changes, not a charcoal layer under the bank.",
      ),
      pt.h2("Common questions"),
      pt.h3("Is charcoal required in a terrarium?"),
      pt.p(
        "No. A working drainage layer, a free-draining mix and sensible watering matter far more. Charcoal is optional.",
      ),
      pt.h3("Does charcoal go bad?"),
      pt.p(
        "It saturates. In a wet, organic system, replace it when you rebuild rather than treating it as a permanent component.",
      ),
      pt.h3("Can I use barbecue charcoal?"),
      pt.p(
        "No. Briquettes contain binders and additives, and lumpwood charcoal is not activated. Use activated carbon sold for filters or terrariums, and rinse it before use.",
      ),
      pt.h3("Will charcoal stop mould?"),
      pt.p(
        "It may adsorb some odorous compounds, but it does not remove the moisture or organic matter that mould needs. Ventilation and surface drying do that.",
      ),
      pt.h2("The next useful step"),
      pt.pLinks([
        "If the smell is the reason you are considering charcoal, read the ",
        { text: "sour smell guide", href: "/blog/sour-smell-terrarium" },
        " first. If the drainage layer is the problem, the ",
        { text: "drainage guide", href: "/guides/drainage-layer" },
        " is the place to start.",
      ]),
    ],
  }),
  article({
    id: "coco-coir-vs-peat-moss",
    title: "Coco Coir vs Peat Moss in Terrarium Substrate",
    summary:
      "Coco coir and peat moss both hold water, but they compact and age differently. Compare structure, pH, sustainability and how to adjust a terrarium mix.",
    category: "materials-and-substrates",
    tags: ["substrate", "beginner", "closed-terrarium"],
    reading: 5,
    difficulty: "beginner",
    status: "published",
    guides: ["choose-plants", "build-closed-terrarium"],
    articles: ["drainage-and-substrate", "beginner-closed-terrarium"],
    sources: ["sphagnum-sustainability", "abg-vivarium", "grower-observation"],
    content: [
      pt.p(
        "The coco coir versus peat moss argument is usually framed as sustainability versus performance. That is part of the story, but it is not the whole story. The two materials hold water differently, compact differently and change the pH of a small container in different ways.",
      ),
      pt.p(
        "For a terrarium, the practical question is which one keeps structure around roots for the next two years. Both can work. Neither is a complete substrate on its own.",
      ),
      pt.h2("What each material is"),
      pt.p(
        "Coco coir is the fibrous husk of coconut, processed and sold as bricks, blocks or loose fibre. It is a by-product of coconut production, washed and buffered to reduce salts. Peat moss is partially decomposed sphagnum harvested from bogs. It is finer, more uniform and naturally acidic.",
      ),
      pt.diagram(
        "coir-vs-peat",
        "Both hold water; they age differently",
        "Coir keeps long fibres and air gaps. Peat is finer and compacts more as it breaks down, which changes drainage after a year.",
      ),
      pt.h2("Water holding and rewetting"),
      pt.p(
        "Coir holds a lot of water in its fibres and rehydrates fairly evenly. Peat holds water too, but dry peat can become hydrophobic and is harder to rewet. In a terrarium that is allowed to dry between waterings, coir is more forgiving. In a consistently moist closed system, both stay wet enough that the difference is smaller.",
      ),
      pt.p(
        "Neither material should be the only water-holding component. Bark and pumice create the air spaces that keep the mix from turning into a wet block.",
      ),
      pt.h2("Compaction over time"),
      pt.p(
        "Peat breaks down into finer particles as it ages. Those particles fill the gaps between bark and pumice, and the mix drains more slowly in year two than it did in month one. Coir is slower to break down, but it can still compact if it is the dominant component.",
      ),
      pt.p(
        "The fix is the same for both: keep at least a third of the mix as structural material such as bark, pumice or perlite, and plan to refresh the substrate every two to three years.",
      ),
      pt.h2("pH and nutrients"),
      pt.p(
        "Peat is acidic, which suits some bog plants and many tropicals. Coir is closer to neutral, although quality varies with washing. Neither brings much nutrition. If you are growing acid-loving plants, peat has an advantage; for general tropical foliage, coir is easier to balance.",
      ),
      pt.p(
        "Do not add lime to a terrarium mix without a reason. Buffering the pH changes nutrient availability and can affect sensitive moss. Start with a mix that suits the plant group and adjust only if the plants show a clear deficiency.",
      ),
      pt.h2("Sustainability"),
      pt.p(
        "Peat extraction removes a slow-forming carbon store and damages bog habitat. Coir is a by-product, but it is transported long distances and production can involve water use and salts. Neither is a free choice. A realistic position is to use less of both, choose peat-free mixes where they work, and avoid wasting material.",
      ),
      pt.p(
        "If you use peat, use it where it performs a job that coir cannot do, such as an acid-loving bog planting. For a general tropical terrarium, coir plus bark and pumice is usually sufficient.",
      ),
      pt.h2("Substitutes in a recipe"),
      pt.table("Starting points by volume", [
        ["Mix", "Base", "Structure", "Drainage"],
        ["General tropical", "2 coir", "2 bark", "1 pumice"],
        ["Acid-loving", "2 peat", "2 bark", "1 perlite"],
        ["Peat-free", "2 coir", "2 bark", "1 pumice"],
        ["Moss dish", "1 coir", "1 fine bark", "1 pumice"],
      ]),
      pt.p(
        "These are starting points, not standards. Sift the bark, rinse the pumice and moisten the coir before mixing. A mix that is dusty or clumped will not settle evenly around roots.",
      ),
      pt.h2("Testing a batch"),
      pt.ol([
        "Squeeze a handful: it should hold its shape and then crumble.",
        "Wet it and check that water moves through instead of pooling.",
        "Smell it: fresh and earthy, not sour.",
        "Fill a small pot, water it and see how long the surface stays wet.",
      ]),
      pt.h2("Telling them apart in the bag"),
      pt.p(
        "Coir is fibrous. You can see individual strands, and a compressed block expands into a loose, reddish-brown material when water is added. Peat is finer and more uniform, dark brown to almost black, and feels spongy rather than stringy. Coir smells faintly woody; peat smells like a wet bog.",
      ),
      pt.p(
        "Both can arrive too dry. Coir rehydrates more evenly, but a cheap block may need several soaks. Peat that has dried completely can resist water at first. Add water slowly and break up the clumps rather than dumping the whole block into a bucket.",
      ),
      pt.h2("Mixing for a closed terrarium"),
      pt.ol([
        "Rehydrate the coir or peat until it is moist but not dripping.",
        "Sift the bark to remove dust and oversized pieces.",
        "Rinse the pumice until the runoff is clear.",
        "Mix two parts base, two parts bark and one part pumice by volume.",
        "Moisten the batch evenly and squeeze a handful to test structure.",
        "Let it rest for an hour before planting so the moisture distributes.",
      ]),
      pt.p(
        "If the mix feels heavy and tight, add more bark. If it falls apart and feels dusty, add a little more base. The point is a mix that holds a planting hole and still crumbles when poked.",
      ),
      pt.h2("What happens after a year"),
      pt.p(
        "The base compacts, the bark breaks down and the surface becomes a mat of roots and moss. In a closed container, the lower layer may stay wet for longer than it did in month one. That is normal aging, not necessarily a failure.",
      ),
      pt.p(
        "Plan a refresh every two to three years, or sooner if the substrate smells sour, the water line stays high or the mix has become a solid block. Topping up the surface does not restore the structure below.",
      ),
      pt.h2("Common mistakes"),
      pt.ul([
        "Using pure coir or pure peat as the whole substrate.",
        "Adding garden compost to a sealed terrarium.",
        "Soaking the mix before planting and then closing the lid.",
        "Judging the mix by colour instead of by squeeze and drainage.",
        "Forgetting that bark and pumice are doing the structural work.",
      ]),
      pt.h2("Common questions"),
      pt.h3("Is coco coir better than peat?"),
      pt.p(
        "Not universally. Coir is easier to rewet and has a more neutral pH; peat is more acidic and still performs well for bog species. The better choice depends on the plant and the structure of the mix.",
      ),
      pt.h3("Can I use garden compost?"),
      pt.p(
        "Not as the main component. It is too rich and compacts in a container. A small amount can be mixed into a peat-free base, but it feeds algae and mould in a sealed terrarium.",
      ),
      pt.h3("Do I need to buffer coir?"),
      pt.p(
        "Good-quality coir is washed and buffered. Cheap blocks can carry salts. Rinse and soak according to the supplier, and avoid coir that smells chemical.",
      ),
      pt.h3("How often should I replace the mix?"),
      pt.p(
        "Every two to three years in a closed container, or sooner if it smells sour or has compacted into a solid layer.",
      ),
      pt.h2("The next useful step"),
      pt.pLinks([
        "Run your recipe through the ",
        { text: "substrate calculator", href: "/tools/substrate-calculator" },
        " before buying a block. A recipe written in parts is easy to scale wrong, and coir expands once it is wet.",
      ]),
    ],
  }),
  article({
    id: "perlite-vermiculite-sand",
    title: "Perlite, Vermiculite and Sand: What They Do in a Terrarium Mix",
    summary:
      "Perlite, vermiculite and sand are not interchangeable. See which one adds air, which holds water, and why fine sand is a poor drainage layer.",
    category: "materials-and-substrates",
    tags: ["substrate", "drainage", "beginner"],
    reading: 5,
    difficulty: "beginner",
    status: "published",
    guides: ["drainage-layer", "planting-terrarium"],
    articles: ["drainage-and-substrate", "how-often-to-water-a-terrarium"],
    sources: ["abg-vivarium", "wsu-houseplants", "grower-observation"],
    content: [
      pt.p(
        "Perlite, vermiculite and sand are often treated as interchangeable “drainage” ingredients. They do opposite things. One adds air, one holds water and the third can fill the pore spaces that make drainage work.",
      ),
      pt.p(
        "Once you know which job each material does, recipe adjustments become obvious. The aim is not a long ingredient list; it is a mix that stays open around roots.",
      ),
      pt.h2("The three jobs"),
      pt.ul([
        "Perlite creates air space and keeps the mix light.",
        "Vermiculite holds water and some nutrients, and can compact.",
        "Sand adds weight and a fine mineral fraction; fine sand reduces air space.",
      ]),
      pt.diagram(
        "particle-functions",
        "Particle shape sets the job",
        "Coarse, porous materials create air space. Fine sand fills the gaps. A drainage layer needs connected pores, not just a hard material.",
      ),
      pt.h2("Perlite"),
      pt.p(
        "Perlite is expanded volcanic glass. It is light, white and full of closed pores. In a mix it creates air space and reduces the density of the substrate. It does not hold much water, and it floats when the mix is flooded.",
      ),
      pt.p(
        "The dust is irritating. Moisten perlite before mixing and wear a mask if you are handling a large batch. Rinse it if the bag is very dusty; the fines are not useful in a terrarium.",
      ),
      pt.h2("Vermiculite"),
      pt.p(
        "Vermiculite is expanded mica. It holds water and nutrients on its surface and is heavier than perlite. It is useful in propagation mixes and in containers that dry quickly, but it can compact into a wet layer in a sealed terrarium.",
      ),
      pt.p(
        "For a closed tropical build, a small amount of vermiculite can help a mix that drains too fast. For an arid display or a moss dish, it is usually the wrong choice.",
      ),
      pt.h2("Sand"),
      pt.p(
        "Sand is not one material. Coarse grit or aquarium sand has visible grains and can be used as a top dressing or a small part of a mineral mix. Fine builder’s sand fills the gaps between larger particles and reduces drainage.",
      ),
      pt.p(
        "A layer of fine sand at the bottom of a jar is a classic mistake. It looks like drainage, but it holds water and blocks the pores. If you want a mineral layer, use coarse grit or pumice, not fine sand.",
      ),
      pt.h2("Particle size and compaction"),
      pt.table("What each does in a mix", [
        ["Material", "Air space", "Water held", "Compaction risk", "Best use"],
        ["Perlite", "High", "Low", "Low", "Tropical, propagation"],
        ["Vermiculite", "Low–moderate", "High", "Moderate–high", "Propagation, fast-drying mixes"],
        ["Coarse grit", "Moderate–high", "Low", "Low", "Top dressing, mineral mix"],
        ["Fine sand", "Very low", "Moderate", "High", "Avoid as drainage"],
      ]),
      pt.h2("Dust and safety"),
      pt.p(
        "Perlite and vermiculite dust is not something to breathe. Work outside or in a ventilated room, moisten the bag before scooping and wear a mask for large batches. Do not dry-sift perlite in a kitchen.",
      ),
      pt.p(
        "Sand dust is also a respiratory irritant. Rinse coarse grit before use and keep the bag sealed.",
      ),
      pt.h2("Recipe adjustments"),
      pt.table("A small change goes a long way", [
        ["Problem", "Adjustment", "Why"],
        ["Mix stays wet", "Add perlite or pumice", "More air space"],
        ["Mix dries too fast", "Add a little vermiculite or coir", "More water holding"],
        ["Surface crusts", "Remove fine sand; add bark", "Better structure"],
        ["Mix is too light and floats", "Add coarse grit or pumice", "Weight and stability"],
      ]),
      pt.h2("When to leave them out"),
      pt.p(
        "A bog mix for carnivorous plants does not need perlite or vermiculite in the same way; it needs consistent moisture and low nutrients. An epiphyte mount needs a small pocket of sphagnum, not a mineral mix. A moss dish may need only a thin, fine layer.",
      ),
      pt.p(
        "The ingredient list should follow the plant group, not a generic recipe. Adding every amendment to every mix is how substrates become complicated and poorly draining.",
      ),
      pt.h2("A simple air-space test"),
      pt.p(
        "Fill a clear jar with your mix, water it slowly and watch how fast the water moves. If it sits on the surface, the mix has too many fines. If it runs straight through and the mix feels loose and dry a day later, it may be too open. Compare two batches side by side; the difference is easier to see than to describe.",
      ),
      pt.p(
        "You can also squeeze a handful and open your hand. A mix that stays in a tight ball is holding too much water. A mix that falls apart immediately is too loose to hold a planting hole. The middle ground is what you want.",
      ),
      pt.h2("Adjusting an existing mix"),
      pt.p(
        "If a batch stays wet, add perlite, pumice or bark. Do not add sand; it will make the problem worse. If a batch dries too fast, add a little coir or vermiculite, but keep the structural material above half the volume.",
      ),
      pt.p(
        "Make adjustments in small batches. A handful of perlite changes a small terrarium mix quickly, and it is easier to add more than to remove an excess.",
      ),
      pt.h2("Top dressing and grit"),
      pt.p(
        "A thin layer of coarse grit can keep the surface tidy, weigh down light moss and reduce splash. Use a coarse grade with visible particles, not fine sand. The top dressing should allow water through, not seal the surface.",
      ),
      pt.p(
        "Do not use coloured aquarium gravel as a deep substrate layer. It is inert and stable, but it provides no water holding and can look artificial. A thin decorative layer is fine; a deep layer is wasted space.",
      ),
      pt.h2("Common mistakes"),
      pt.ul([
        "Putting fine sand at the bottom and calling it drainage.",
        "Using vermiculite in an arid mix that needs to dry quickly.",
        "Handling dry perlite without a mask in a closed room.",
        "Adding every amendment to every mix.",
        "Using a decorative gravel layer instead of a proper substrate.",
      ]),
      pt.h2("What to buy"),
      pt.p(
        "Look for coarse perlite with visible white granules, not a bag of dust. Horticultural grade is fine; avoid perlite that has been mixed with fertiliser or wetting agents unless you know what they are. Rinse it once and let it drain before mixing.",
      ),
      pt.p(
        "Vermiculite comes in several grades. Medium grade is easier to mix; fine grade compacts more. For a terrarium, a small bag lasts a long time, so buy the grade that suits the job rather than the largest bag.",
      ),
      pt.p(
        "Keep perlite and vermiculite in sealed bags. They absorb moisture from the air and dust settles into the mix. A damp bag of vermiculite can grow mould on the surface; dry it before use if it has been open for months.",
      ),
      pt.h2("Common questions"),
      pt.h3("Can I use perlite instead of pumice?"),
      pt.p(
        "In a substrate mix, often yes. In a drainage layer, pumice is more stable and less likely to float. Perlite is better mixed through the substrate than poured into the bottom of a jar.",
      ),
      pt.h3("Is vermiculite bad for terrariums?"),
      pt.p(
        "Not bad, just easy to overuse. It holds water and can compact. Use it in small amounts where a mix needs more moisture, not as a default drainage ingredient.",
      ),
      pt.h3("Can I use play sand?"),
      pt.p(
        "Fine play sand is a poor drainage layer. It can be a small part of a mineral mix, but it fills pore spaces and makes the mix heavier. Coarse grit is a better choice.",
      ),
      pt.h3("Do I need to sterilise these materials?"),
      pt.p(
        "Rinsing is usually enough. Baking or boiling perlite and sand is unnecessary and can create dust. If you are reusing material from an old build, rinse it and inspect for roots and algae.",
      ),
      pt.h2("The next useful step"),
      pt.pLinks([
        "Use the ",
        { text: "substrate calculator", href: "/tools/substrate-calculator" },
        " to scale a recipe, then read the ",
        { text: "drainage guide", href: "/guides/drainage-layer" },
        " before adding a separate mineral layer.",
      ]),
    ],
  }),
  article({
    id: "abg-mix-recipe",
    title: "Building an ABG-Style Tropical Mix That Doesn't Collapse",
    summary:
      "ABG-style mixes work because of structure, not a magic ratio. Build a durable tropical substrate, test it, and know when it needs replacing.",
    category: "materials-and-substrates",
    tags: ["substrate", "closed-terrarium", "bioactive"],
    reading: 5,
    difficulty: "intermediate",
    status: "published",
    plants: ["ficus-pumila", "peperomia-caperata"],
    guides: ["build-closed-terrarium", "planting-terrarium"],
    articles: ["beginner-closed-terrarium", "drainage-and-substrate"],
    sources: ["abg-vivarium", "wsu-houseplants", "grower-observation"],
    content: [
      pt.p(
        "ABG is a shorthand, not a brand and not a fixed recipe. It refers to the layered, free-draining substrates used in planted display terrariums and popularised by public gardens. The useful part is the structure: a mix that holds moisture without collapsing into a wet block.",
      ),
      pt.p(
        "Most failed ABG-style mixes fail for the same reason: too much fine organic material and not enough structural material. The recipe looks right on paper, then compacts after six months.",
      ),
      pt.h2("What ABG means"),
      pt.p(
        "An ABG-style mix is built from bark, a water-holding organic base, sphagnum and a coarse mineral component. It is not sterilised soil, and it is not a potting compost with a handful of perlite added. The ingredients are chosen for structure and air space as much as for water.",
      ),
      pt.diagram(
        "abg-layers",
        "ABG is a structure, not a magic ratio",
        "Bark creates air space, coir holds water, sphagnum keeps the surface humid and pumice keeps the mix open. The ratio changes with the batch, not the principle.",
      ),
      pt.h2("The jobs of each component"),
      pt.table("Four jobs", [
        ["Component", "Job", "Too much"],
        ["Bark", "Air space and structure", "Dries out; difficult to plant"],
        ["Coir or peat-free base", "Water holding", "Compacts; stays wet"],
        ["Sphagnum", "Surface moisture and root pockets", "Soggy surface; mould"],
        ["Pumice or perlite", "Drainage and weight control", "Very free-draining; little water held"],
      ]),
      pt.p(
        "Charcoal is optional and does not replace any of these jobs. A thin band can adsorb some odours; it cannot create structure or drainage.",
      ),
      pt.h2("A base recipe by volume"),
      pt.p(
        "A workable starting point for a tropical terrarium is three parts bark, two parts coir, one part sphagnum and two parts pumice. That is eight parts total, which is easy to scale. For a wetter build, increase the coir slightly; for a drier one, increase the pumice.",
      ),
      pt.table("Starting recipe", [
        ["Part", "Component", "Notes"],
        ["3", "Orchiata or pine bark", "Sift out dust; 5–15 mm pieces"],
        ["2", "Coco coir", "Moisten and break up clumps"],
        ["1", "Sphagnum", "Chop long strands; mix evenly"],
        ["2", "Pumice", "Rinse; 3–8 mm grade"],
      ]),
      pt.p(
        "These are volumes, not weights. A litre of bark and a litre of pumice do not weigh the same, and the mix is easier to judge by eye and hand than by the scale.",
      ),
      pt.h2("Substitutes that work"),
      pt.ul([
        "Peat-free compost can replace part of the coir if it is coarse and not rich.",
        "Perlite can replace pumice, but it floats and is less stable in a drainage layer.",
        "Leaf litter can replace a little sphagnum in a bioactive mix, but keep it sparse.",
        "Akadama can add water and nutrient holding in a bonsai-style mix, but it breaks down.",
      ]),
      pt.h2("Substitutes that fail"),
      pt.ul([
        "Garden soil: compacts, brings pests and weeds, and clouds water.",
        "Fine sand: fills the air spaces and makes a heavy, dense mix.",
        "Pure compost: too rich and too fine; it turns into a wet block.",
        "Fresh manure or fertiliser: feeds algae and mould in a sealed container.",
      ]),
      pt.h2("Mixing and moistening"),
      pt.p(
        "Mix the dry components first, breaking up clumps of coir and chopping long sphagnum strands. Add water slowly while mixing until the whole batch feels like a wrung-out sponge. It should hold together when squeezed and crumble when poked.",
      ),
      pt.p(
        "Do not soak the mix. A wet mix compacts before it goes into the container and is difficult to dry back in a sealed jar. Moist, not dripping, is the target.",
      ),
      pt.h2("The squeeze and drainage test"),
      pt.ol([
        "Squeeze a handful: it holds shape, then crumbles.",
        "Open your hand: no free water runs out.",
        "Put a handful in a sieve and water it: water passes through, not around.",
        "Smell it: earthy and fresh, not sour.",
      ]),
      pt.p(
        "If water pools on the surface, the mix has too much fine material. Add bark or pumice and retest before planting.",
      ),
      pt.h2("Lifespan and replacement"),
      pt.p(
        "A tropical ABG-style mix can last two to three years in a closed container. The bark breaks down slowly, the coir compacts and the sphagnum disappears. A sour smell, a permanently wet base or a substrate line that has dropped are signs to rebuild.",
      ),
      pt.p(
        "Do not top up an old mix with fresh material and call it a refresh. The structure below is what failed; replacing the top layer does not restore it.",
      ),
      pt.h2("Scaling the recipe"),
      pt.p(
        "The eight-part recipe is easy to scale: divide the target volume by eight, then multiply each part by that number. For a six-litre batch, one part is 0.75 litres, so you need 2.25 litres of bark, 1.5 litres of coir, 0.75 litres of sphagnum and 1.5 litres of pumice.",
      ),
      pt.p(
        "Add a waste allowance of about ten per cent. Some mix stays in the bucket, some is lost to the bench and some is used to fill gaps around the hardscape. The substrate calculator does this arithmetic and can print a shopping list.",
      ),
      pt.h2("Layering in the container"),
      pt.ol([
        "Add two to four centimetres of rinsed drainage aggregate.",
        "Cover it with mesh that reaches the walls.",
        "Add the ABG-style mix in two passes, firming gently.",
        "Leave two to three centimetres below the rim for planting and watering.",
        "Plant, then add a thin surface layer of moss or litter.",
      ]),
      pt.p(
        "Do not compact the mix with your fist. You want it settled around the hardscape, not pressed into a brick. Water lightly after planting and let the substrate settle on its own.",
      ),
      pt.h2("The first two weeks"),
      pt.p(
        "Expect the mix to settle and the surface to darken. Water lightly at the edges, vent the container and watch for mould on exposed organic matter. A little surface bloom is normal in a rich new mix; a spreading mat is a sign that the surface is too wet.",
      ),
      pt.p(
        "Do not top up the substrate in the first week. Wait until the mix has settled, then add a thin layer if the roots are exposed. Topping up too early buries the crown and makes the surface stay wet.",
      ),
      pt.h2("Common mistakes"),
      pt.ul([
        "Using garden soil because it looks like the mix in the photograph.",
        "Adding fine sand to make the mix heavier.",
        "Soaking the batch before planting.",
        "Making the substrate so deep that the roots sit below the water line.",
        "Skipping the mesh and letting the mix wash into the drainage layer.",
      ]),
      pt.p(
        "A bag sold as ABG or tropical mix is a starting point, not a guarantee. Open the bag, look at the particle sizes and squeeze a handful. If it is mostly fine compost, add bark and pumice before using it in a sealed container.",
      ),
      pt.h2("Common questions"),
      pt.h3("Is ABG a brand?"),
      pt.p(
        "No. It is a style of mix associated with public-garden vivarium practice. Suppliers use the name loosely, so judge a bag by its components and structure, not the label.",
      ),
      pt.h3("Can I use it for a bioactive tank?"),
      pt.p(
        "Yes, provided the mix is deep enough for microfauna and the drainage layer works. Add leaf litter and a cleanup crew only after the substrate has settled.",
      ),
      pt.h3("Do I need charcoal in the mix?"),
      pt.p(
        "No. A thin optional layer can adsorb some odours, but it is not a structural component and it saturates.",
      ),
      pt.h3("Why does my mix stay wet?"),
      pt.p(
        "Usually too much coir or compost and too little bark or pumice. The fix is a batch with more structure, not more drainage stone underneath.",
      ),
      pt.h2("The next useful step"),
      pt.pLinks([
        "Scale the recipe with the ",
        { text: "substrate calculator", href: "/tools/substrate-calculator" },
        " and read the ",
        { text: "build guide", href: "/guides/build-closed-terrarium" },
        " for the layering order and mesh details.",
      ]),
    ],
  }),

  article({
    id: "fittonia-terrarium-care",
    title: "Fittonia in a Terrarium: Why It Melts and How to Keep It Compact",
    summary:
      "Fittonia collapses fast when moisture swings. Learn why it melts, how to tell thirst from root rot, and how to pinch it back into a compact carpet.",
    category: "plant-care",
    tags: ["houseplants", "humidity", "closed-terrarium"],
    reading: 5,
    difficulty: "beginner",
    status: "published",
    plants: ["fittonia-albivenis", "peperomia-caperata"],
    guides: ["choose-plants", "planting-terrarium", "humidity-without-mould"],
    articles: ["beginner-closed-terrarium", "root-rot-vs-underwatering", "how-often-to-water-a-terrarium"],
    sources: ["wsu-houseplants", "rhs-plant-selector", "grower-observation"],
    content: [
      pt.p(
        "Fittonia is the plant that tells you it is unhappy by collapsing. One day the leaves are flat and bright; the next they hang over the edge of the substrate like a wet cloth. New growers often panic and water immediately. Sometimes that is right. Sometimes it finishes the plant off.",
      ),
      pt.p(
        "The dramatic wilt is a survival mechanism, not a diagnosis. Fittonia has thin leaves and a shallow root system, so it reacts faster to moisture changes than most terrarium plants. The useful skill is reading the substrate and the stem before you reach for the spray bottle.",
      ),
      pt.p(
        "It is also one of the best carpet plants for a closed tropical terrarium if you keep it in scale. The same vigour that makes it collapse also makes it spread. Pinching is not optional.",
      ),
      pt.h2("Why Fittonia is dramatic"),
      pt.p(
        "Fittonia albivenis comes from the understory of South American forests, where humidity is high and the soil stays consistently moist but not flooded. Its leaves are thin and its roots are fine. When the root zone dries, the plant loses turgor quickly; when the root zone stays wet, the roots suffocate and the same wilt appears.",
      ),
      pt.p(
        "The plant also responds to disturbance. Repotting, a sudden drop in humidity or a move to brighter light can cause a collapse that looks worse than the actual damage. If the substrate is right, it often recovers within a day.",
      ),
      pt.h2("Thirst vs root rot"),
      pt.table("Reading the same wilt", [
        ["Signal", "Too dry", "Too wet"],
        ["Leaves", "Crisp, curling, dull", "Soft, limp, maybe yellow"],
        ["Substrate", "Dry at 2 cm, pulls from glass", "Wet at depth, compacted"],
        ["Stem base", "Firm", "Soft or dark"],
        ["Smell", "Earthy", "Sour or musty"],
        ["Recovery", "Water at the edge", "Vent, dry back, inspect roots"],
      ]),
      pt.p(
        "If the substrate is dry and the stem is firm, water slowly at the edge and wait an hour. If the substrate is wet and the stem is soft, do not water. Open the lid, check the drainage layer and lift the plant if the collapse continues.",
      ),
      pt.h2("Light and colour"),
      pt.p(
        "Fittonia is sold as a low-light plant, but low light usually means slower growth and a leggy, pale carpet. Bright, diffuse light keeps the leaves compact and the vein colour strong. Direct sun through glass can bleach or scorch the leaves, especially in a sealed container.",
      ),
      pt.p(
        "If the new growth is small and the stems are stretching toward the glass, the plant needs more light. If the leaves are washed out and the surface is hot, it needs less direct sun. Move the container or adjust the lamp rather than changing the watering.",
      ),
      pt.h2("Planting position"),
      pt.p(
        "Plant Fittonia at the front or middle of the scape, where it can spill over an edge without covering the whole floor. Keep the crown above the substrate line and leave 2–3 cm between the leaves and the glass. The plant grows toward the light and the open space; if it touches the glass, condensation collects on the leaves and the edges rot.",
      ),
      pt.p(
        "Do not bury a leggy stem to make it look fuller. The buried section often rots. Cut the stem back instead and let the plant branch.",
      ),
      pt.h2("Pinching and propagation"),
      pt.p(
        "Pinch the growing tips every few weeks to keep the carpet dense and low. Cut just above a pair of leaves; the plant will push side shoots from the nodes below. A long runner with bare stem between leaves is a sign that the plant is stretching, not that it needs more water.",
      ),
      pt.diagram(
        "pruning-cut",
        "Cut above a node, not through bare stem",
        "A clean cut just above a leaf node leaves a bud that can break. A long stub dies back and invites rot.",
      ),
      pt.p(
        "The cuttings root easily in water or in damp substrate. Remove the lowest leaves, place the stem in a small container and keep it humid. Roots usually appear in one to two weeks. Do not root a cutting in the terrarium if the parent plant had root rot; use fresh mix.",
      ),
      pt.h2("Humidity and airflow"),
      pt.p(
        "Fittonia likes high humidity but still needs air exchange. A sealed jar with wet leaves and no vent is a recipe for fungal spots and rot. Open the lid for a few minutes a day, or use a vented lid. Keep the leaves dry overnight if you mist.",
      ),
      pt.p(
        "In a semi-open container, group Fittonia with other humidity-loving plants so the local air stays moist. In a dry room, a closed or semi-open build is easier than an open bowl.",
      ),
      pt.h2("A 30-day recovery plan"),
      pt.ol([
        "Day 1: check the substrate at depth and smell it.",
        "Day 2: if dry, water at the edge; if wet, vent and do not water.",
        "Day 3: inspect the stem base for soft tissue.",
        "Day 4–7: keep the light diffuse and the lid vented.",
        "Week 2: remove dead leaves and any mushy stems.",
        "Week 3: pinch the healthy tips to encourage branching.",
        "Week 4: judge the plant by new growth, not by the old wilted leaves.",
      ]),
      pt.h2("Common mistakes"),
      pt.ul([
        "Watering every time the leaves droop.",
        "Burying a leggy stem to hide bare nodes.",
        "Sealing a wet container to raise humidity.",
        "Placing the plant in direct sun to bring out colour.",
        "Letting it cover the front glass and the other plants.",
        "Rooting cuttings from a plant with stem rot.",
      ]),
      pt.h2("Choosing a cultivar"),
      pt.p(
        "The white-veined, pink-veined and red-veined forms are the same species and need the same conditions. The difference is mostly colour and vigour. Green-leaved cultivars can be slightly more tolerant of lower light, while the highly variegated forms are slower and quicker to bleach under strong sun.",
      ),
      pt.p(
        "Choose a plant with several stems and healthy lower leaves, not a single long runner. A dense division establishes faster and gives you something to pinch within a month.",
      ),
      pt.h2("Common questions"),
      pt.h3("Why does Fittonia collapse and then recover in an hour?"),
      pt.p(
        "It is responding to a short moisture or humidity swing. If the substrate is moist and the stem is firm, the collapse is usually temporary. Do not water again until you have checked the root zone.",
      ),
      pt.h3("Can Fittonia live in an open terrarium?"),
      pt.p(
        "It can, but it needs a humid room and frequent checking. A semi-open or closed container is more forgiving. In an open bowl, the leaves dry faster and the plant may wilt every afternoon.",
      ),
      pt.h3("How do I keep it from taking over?"),
      pt.p(
        "Pinch the runners and remove sections that cross the front glass. Fittonia roots along the stem, so a trimmed piece can become a new plant or be discarded.",
      ),
      pt.h3("Is Fittonia safe for pets?"),
      pt.p(
        "Check the current ASPCA listing for the exact species and cultivar before assuming it is safe. A plant not listed as toxic is not automatically proven safe, and a terrarium should be kept out of reach if pets chew plants.",
      ),
      pt.h2("The next useful step"),
      pt.pLinks([
        "If you are choosing companions, run the list through the ",
        { text: "compatibility checker", href: "/tools/plant-compatibility" },
        ". If the plant keeps collapsing in wet substrate, read the ",
        { text: "root rot guide", href: "/blog/root-rot-vs-underwatering" },
        ".",
      ]),
    ],
  }),
  article({
    id: "peperomia-terrarium-care",
    title: "Peperomia in a Closed Terrarium: Watering, Light and Stem Rot",
    summary:
      "Peperomia rots at the stem long before it looks thirsty. Learn the mix, planting height and watering rhythm that keep it firm in a closed jar.",
    category: "plant-care",
    tags: ["houseplants", "humidity", "closed-terrarium"],
    reading: 5,
    difficulty: "beginner",
    status: "published",
    plants: ["peperomia-caperata", "fittonia-albivenis"],
    guides: ["choose-plants", "planting-terrarium", "drainage-layer"],
    articles: ["how-often-to-water-a-terrarium", "root-rot-vs-underwatering", "beginner-closed-terrarium"],
    sources: ["wsu-houseplants", "rhs-plant-selector", "grower-observation"],
    content: [
      pt.p(
        "Peperomia is sold as an easy houseplant, and in a pot with drainage it often is. In a closed terrarium, the same plant can rot at the stem while the leaves still look firm. The problem is rarely the species; it is the planting depth, the mix and the watering rhythm.",
      ),
      pt.p(
        "Many Peperomia species are semi-epiphytic. They grow on bark or in loose leaf litter rather than in dense soil, and they keep their stems and crowns above the wettest layer. A terrarium can mimic that, but only if the mix is chunky and the plant is set high.",
      ),
      pt.h2("How Peperomia grows in habitat"),
      pt.p(
        "Peperomia caperata and its relatives come from tropical understory and epiphytic niches. They have thick, water-storing leaves and fine roots that expect air around them. A mix that stays saturated compacts those roots and opens the stem to rot.",
      ),
      pt.p(
        "The plant also stores water in its leaves, so it can survive a short dry spell better than a long wet one. That asymmetry should shape every watering decision.",
      ),
      pt.h2("Substrate that breathes"),
      pt.p(
        "Use a mix with bark, pumice and a small amount of coir or peat-free base. An epiphyte-style mix works well: two parts fine bark, one part pumice, one part coir, with a little sphagnum around the roots. Avoid dense compost and fine sand.",
      ),
      pt.p(
        "The substrate should hold a planting hole but crumble when poked. If it forms a wet ball, add bark or pumice before planting.",
      ),
      pt.h2("Planting height"),
      pt.p(
        "Set the crown slightly above the substrate line. The stem base should be visible, not buried. If the plant is wobbly, support it with a small piece of wood or a stone rather than pushing it deeper.",
      ),
      pt.diagram(
        "root-health",
        "Roots tell you which problem you have",
        "Healthy roots are firm and pale in a crumbly mix. Rotted roots are brown, soft and sitting in a dark, wet layer with little air.",
      ),
      pt.p(
        "A plant that sits too low in a closed jar stays wet around the crown even when the surface looks dry. That is why planting height matters more than the watering schedule.",
      ),
      pt.h2("Watering by weight"),
      pt.p(
        "Pick up the container or feel the substrate at depth. A dry Peperomia pot feels light and the leaves lose a little firmness. A wet one feels heavy and the stem base may darken. Water at the edge, let it soak in and wait a day before adding more.",
      ),
      pt.p(
        "Do not mist the crown. In a closed container, water sitting between the stems is the start of stem rot. If you mist, mist the glass or the surrounding substrate, not the plant.",
      ),
      pt.h2("Light and leaf colour"),
      pt.p(
        "Bright, diffuse light keeps the leaves compact and the colour strong. Direct sun through glass can scorch the leaves; deep shade produces pale, stretched growth. A small LED for 8–10 hours is enough for most indoor setups.",
      ),
      pt.p(
        "If the leaves are small and the stems are long, the plant needs more light. If the leaf edges are brown and the surface is hot, it needs less direct sun.",
      ),
      pt.h2("Stem rot rescue"),
      pt.ol([
        "Lift the plant and inspect the stem base.",
        "Cut away soft, dark tissue with clean scissors.",
        "Discard the old mix if it smells sour or is compacted.",
        "Repot into fresh, chunky mix with the crown high.",
        "Keep the plant barely damp and in diffuse light.",
        "Take a cutting from healthy stem tissue as insurance.",
      ]),
      pt.p(
        "If the stem is soft all the way to the crown, the plant is unlikely to recover. A healthy leaf or stem cutting is a better investment than a rescue attempt.",
      ),
      pt.h2("Propagation"),
      pt.p(
        "Peperomia propagates from stem cuttings or leaf cuttings, depending on the species. A stem with two or three leaves roots readily in damp mix. Keep it humid but not wet, and do not bury the stem.",
      ),
      pt.h2("Suitable companions"),
      pt.p(
        "Fittonia, small ferns and moss work well because they share the humidity but do not crowd the Peperomia crown. Avoid fast vines that will cover it and succulents that need a dry root zone.",
      ),
      pt.h2("A ten-minute monthly check"),
      pt.ol([
        "Lift the container or feel its weight: a wet jar is noticeably heavier.",
        "Look at the stem base where it meets the substrate.",
        "Turn a few leaves over and check for pests or soft spots.",
        "Smell the substrate when you open the lid.",
        "Check the drainage layer for standing water.",
        "Look at the newest leaves: small and pale means more light is needed.",
      ]),
      pt.p(
        "Write down one observation each month. A Peperomia decline is slow, and a note about when the stem first darkened is more useful than trying to remember.",
      ),
      pt.h2("If the leaves drop"),
      pt.p(
        "Sudden leaf drop is usually stress: a cold draught, a wet root ball, a dry root ball or a sudden change in light. Check the substrate and the position before assuming disease. Do not fertilise a dropping plant; it has no root capacity to use the nutrients.",
      ),
      pt.p(
        "If the stem base is still firm and the roots are pale, the plant can recover. Keep it in diffuse light, water sparingly and wait for new growth. If the stem is soft, take a cutting and start again.",
      ),
      pt.h2("A note on leaf shine"),
      pt.p(
        "Do not use leaf-shine products or oils on a Peperomia in a terrarium. The coating traps dust, blocks gas exchange and can burn the leaf under bright light. Wipe the leaves with a soft, dry cloth if they are dusty, and fix the airflow rather than polishing the plant.",
      ),
      pt.p(
        "Dust is a sign that the container is open to the room or that the air is not moving. A closed terrarium should not accumulate visible dust on the leaves.",
      ),
      pt.h2("Common questions"),
      pt.h3("Why is the stem black at the base?"),
      pt.p(
        "That is rot, usually from a buried crown or a mix that stays wet. Cut above the rot and repot higher in fresh mix.",
      ),
      pt.h3("Can Peperomia live in a sealed jar?"),
      pt.p(
        "It can, but a vented or semi-open container is safer. A sealed jar with a wet crown is the fastest route to stem rot.",
      ),
      pt.h3("Should I let it dry out?"),
      pt.p(
        "Allow the surface to dry slightly between waterings, but do not leave the root ball bone dry. The leaves store water, so a short dry spell is less dangerous than a long wet one.",
      ),
      pt.h3("Is Peperomia safe for pets?"),
      pt.p(
        "Check the ASPCA listing for the exact species. Some Peperomia are listed as non-toxic, but absence from a list is not proof of safety, and a closed terrarium should still be kept out of reach.",
      ),
      pt.h2("The next useful step"),
      pt.pLinks([
        "If the stem base is already soft, read the ",
        { text: "root rot guide", href: "/blog/root-rot-vs-underwatering" },
        ". If you are still choosing a container, the ",
        { text: "container guide", href: "/guides/choose-container" },
        " explains why a vented lid is easier than a sealed one.",
      ]),
    ],
  }),
  article({
    id: "ficus-pumila-terrarium",
    title: "Ficus pumila in a Terrarium: Training, Pruning and Scale",
    summary:
      "Creeping fig is a structural plant, not a carpet. Learn how it climbs, where to cut, and how to keep Ficus pumila in scale inside a terrarium.",
    category: "plant-care",
    tags: ["houseplants", "hardscape", "closed-terrarium"],
    reading: 5,
    difficulty: "intermediate",
    status: "published",
    plants: ["ficus-pumila", "fittonia-albivenis"],
    guides: ["choose-plants", "mount-epiphytes", "maintain-terrarium"],
    articles: ["plants-for-miniature-forest", "moss-growth-and-care", "open-vs-closed"],
    sources: ["rhs-plant-selector", "wsu-houseplants", "grower-observation"],
    content: [
      pt.p(
        "Creeping fig is the plant that eats the terrarium. It starts as a neat little vine with heart-shaped leaves, then sends runners across the glass, up the wood and over the other plants. By the time it looks impressive, it is usually blocking the light and hiding the scape.",
      ),
      pt.p(
        "Ficus pumila is still one of the best structural plants for a miniature forest, but only if you treat it as a vine to train rather than a carpet to plant. The difference is pruning, position and light.",
      ),
      pt.h2("Juvenile vs adult growth"),
      pt.p(
        "The small leaves sold in terrarium pots are juvenile growth. This form creeps and climbs tightly against surfaces. If the plant finds enough light and vertical space, it can produce larger adult leaves and a more shrubby habit. In a small container, the juvenile form is the one you want.",
      ),
      pt.p(
        "Do not expect the adult form to appear in a sealed jar. If it does, the plant is telling you it has more light and space than you thought.",
      ),
      pt.h2("What it climbs"),
      pt.p(
        "Ficus pumila climbs by aerial roots that grip rough surfaces. Cork, driftwood and stone work well; smooth glass is harder. A piece of vertical wood gives the plant a place to attach and gives the scape a trunk line.",
      ),
      pt.p(
        "The plant can also run along the substrate. Those runners are useful for filling a corner, but they root where they touch and become difficult to remove without damaging the carpet.",
      ),
      pt.h2("Planting position"),
      pt.p(
        "Put the plant at the back or side, near the vertical element you want it to cover. Keep the root ball in the substrate and the crown above it. Leave a clear gap between the plant and the front glass; if it touches the glass, condensation and algae follow.",
      ),
      pt.p(
        "A single small division is enough. Planting three turns a controlled vine into a thicket within a month.",
      ),
      pt.h2("Training on wood"),
      pt.p(
        "Tie the vine loosely to the wood with dark thread or fishing line, or tuck it into a crack. Do not glue the stem. As the aerial roots grip, you can remove the tie. Train the growth upward and to one side rather than letting it fan in every direction.",
      ),
      pt.h2("Pruning for scale"),
      pt.p(
        "Cut just above a leaf node, not in the middle of a bare stem. Remove runners that cross the front glass, cover other plants or leave the intended silhouette. Keep the oldest leaves near the base and let the newer growth extend the line.",
      ),
      pt.diagram(
        "pruning-cut",
        "Cut above a node, not through bare stem",
        "A clean cut just above a leaf node leaves a bud that can break. A long stub dies back and invites rot.",
      ),
      pt.p(
        "Prune little and often. A hard cut once a year leaves a visible gap and a tangle of regrowth. A monthly pinch keeps the plant in scale and makes the scape look intentional.",
      ),
      pt.h2("Light and leaf size"),
      pt.p(
        "Bright, diffuse light keeps the leaves small and the internodes short. Deep shade produces longer stems and a looser habit. Direct sun through glass can scorch the leaves, especially in a sealed jar.",
      ),
      pt.p(
        "If the plant is stretching across the glass with long gaps between leaves, it needs more light or a harder prune. If the leaves are pale and the newest growth is small, the plant may be running out of nutrients or root space.",
      ),
      pt.h2("Water and root run"),
      pt.p(
        "Ficus pumila tolerates a moist mix but not a saturated one. Keep the substrate evenly moist and let the surface dry slightly between waterings. A plant in a closed jar needs less water than the same plant in a pot, because the water cycles inside the container.",
      ),
      pt.p(
        "If the leaves drop suddenly, check the root zone. Ficus is more likely to drop leaves from a wet root ball or a cold draught than from a missed watering.",
      ),
      pt.h2("When to remove it"),
      pt.p(
        "Remove or replace the plant when it covers more than a third of the glass, when it shades the moss floor, or when it has rooted into the substrate and hardscape so densely that pruning damages the scape. A younger cutting will restore the scale faster than a hard renovation.",
      ),
      pt.h2("A planting plan for a 30 cm cube"),
      pt.p(
        "Place one small division at the back-left, next to a vertical piece of cork or wood. Let the vine grow upward and to the right rather than across the front. Keep at least 5 cm between the leaves and the front glass, and prune any runner that crosses that line.",
      ),
      pt.p(
        "Pair it with a low carpet and one contrasting mid-size plant. The fig provides the vertical line; the carpet keeps the floor readable. Three vines in the same cube will fight for the same space and turn the scape into a hedge.",
      ),
      pt.h2("Aerial roots and glass"),
      pt.p(
        "Aerial roots grip rough surfaces and leave marks on glass. If the vine climbs the front pane, you will see the roots, the condensation they trap and the algae that follows. Train it away from the viewing side or accept that the glass will need regular cleaning.",
      ),
      pt.p(
        "Do not cut every aerial root. The plant uses them to anchor. Remove only the roots that are lifting the stem away from the wood or growing into the substrate where you do not want a new plant.",
      ),
      pt.h2("Fallen leaves are a signal"),
      pt.p(
        "Ficus pumila drops older leaves when it is stressed. A few yellow leaves after a move or a hard prune are normal. A shower of green leaves is not. Check the root zone, the temperature and the light before changing the watering.",
      ),
      pt.p(
        "Remove fallen leaves from the substrate. In a closed container they become a wet mat and feed mould. A clean surface also makes it easier to see whether the plant is still actively growing.",
      ),
      pt.h2("Common questions"),
      pt.h3("Does Ficus pumila need a trellis?"),
      pt.p(
        "It needs a rough vertical surface to grip. A piece of cork or driftwood is enough. It can climb glass, but the aerial roots leave marks and are harder to control.",
      ),
      pt.h3("Why are the leaves turning yellow and dropping?"),
      pt.p(
        "Usually wet roots, cold glass or a sudden change in light. Check the substrate and move the container away from a cold window before changing the watering schedule.",
      ),
      pt.h3("Can I keep it as a small carpet?"),
      pt.p(
        "You can, but it wants to climb. Regular pruning keeps it low; a piece of wood gives it a controlled place to go.",
      ),
      pt.h3("Is creeping fig safe for pets?"),
      pt.p(
        "Check the current ASPCA listing for Ficus pumila. Ficus species can be irritating if chewed, and a terrarium should be kept out of reach when pets or children have access.",
      ),
      pt.h2("The next useful step"),
      pt.pLinks([
        "If you are planning a miniature forest, read the ",
        { text: "planting guide", href: "/guides/planting-terrarium" },
        " and the ",
        { text: "miniature forest essay", href: "/blog/plants-for-miniature-forest" },
        " before you choose the vertical element.",
      ]),
    ],
  }),
  article({
    id: "begonia-rex-terrarium",
    title: "Begonia Rex in a Terrarium: Humidity Without Melting the Leaves",
    summary:
      "Rex begonias want humidity, not a wet crown. Learn how to place, water and ventilate Begonia rex so the leaves stay hard and the mildew stays away.",
    category: "plant-care",
    tags: ["houseplants", "humidity", "mould"],
    reading: 5,
    difficulty: "intermediate",
    status: "published",
    plants: ["begonia-rex", "fittonia-albivenis"],
    guides: ["humidity-without-mould", "choose-plants", "troubleshoot-terrarium"],
    articles: ["preventing-mold", "ferns-for-humid-spaces", "how-often-to-water-a-terrarium"],
    sources: ["rhs-plant-selector", "wsu-houseplants", "grower-observation"],
    content: [
      pt.p(
        "Rex begonias are sold for their leaves, and those leaves are the first thing to fail in a terrarium. The plant collapses at the crown, the edges go brown, or a white powder appears on the surface. The cause is usually the same: water sitting where it cannot dry.",
      ),
      pt.p(
        "Begonia rex likes high humidity, but it does not like wet foliage, a buried crown or still air. Once those three conditions are separated, it becomes a striking foliage plant rather than a short-lived purchase.",
      ),
      pt.h2("Why the leaves melt"),
      pt.p(
        "The leaves are thin and the stem is soft. Water that sits in the crown or on the leaf surface encourages bacterial soft rot and powdery mildew. Cold water on a warm leaf, or a closed lid with condensation dripping back onto the plant, makes it worse.",
      ),
      pt.p(
        "The plant also resents a wet root ball. A begonia in dense, saturated mix can lose its roots while the leaves still look turgid, then collapse suddenly when the stem gives way.",
      ),
      pt.h2("Humidity vs wet foliage"),
      pt.p(
        "Aim for humid air and a dry leaf surface. That sounds contradictory, but it is the same principle as a greenhouse: high humidity in the air, good airflow across the leaves, and water delivered to the substrate rather than the foliage.",
      ),
      pt.p(
        "Mist the glass, not the plant. If condensation forms on the leaves, increase ventilation or reduce the amount of water in the substrate. Do not seal a wet container to keep the humidity in.",
      ),
      pt.h2("Planting angle"),
      pt.p(
        "Plant the begonia with the crown above the substrate and the stem slightly angled. The growing point should be visible and exposed to air. If the stem is tall and wobbly, support it with a small stake or a piece of cork rather than burying it deeper.",
      ),
      pt.diagram(
        "begonia-crown",
        "The crown stays above the mix",
        "A buried crown stays wet and rots. Plant the stem high, angle it slightly and water the substrate at the edge, not over the leaves.",
      ),
      pt.p(
        "A shallow planting hole is better than a deep one. Begonia roots are fine and shallow; a deep hole stays wet longer and gives the stem no air.",
      ),
      pt.h2("Watering at the base"),
      pt.p(
        "Water the substrate at the edge of the container, preferably with room-temperature water. Let it soak in and wait before adding more. Do not pour water over the crown to “flush” the plant; that is how the stem base starts to rot.",
      ),
      pt.p(
        "In a closed container, the substrate may stay moist for weeks. Check it at depth before watering. A begonia that looks limp in wet substrate is not thirsty; it is drowning.",
      ),
      pt.h2("Airflow"),
      pt.p(
        "Good airflow is the difference between a humid terrarium and a stagnant one. Open the lid for a few minutes a day, use a vented lid, or place a small fan on the other side of the room. Do not blow air directly onto the plant.",
      ),
      pt.p(
        "If the glass stays fogged all day and the leaves are wet, the airflow is too low or the substrate is too wet. Fix those before adding another plant.",
      ),
      pt.h2("Light and colour"),
      pt.p(
        "Bright, diffuse light keeps the leaf colour strong and the plant compact. Direct sun through glass can scorch the leaves and raise the temperature inside the container. A small LED for 8–10 hours is usually enough.",
      ),
      pt.p(
        "If the new leaves are small and pale, the plant needs more light. If the edges are brown and crispy, it is getting too much direct light or too little humidity.",
      ),
      pt.h2("Mildew signs"),
      pt.p(
        "Powdery mildew looks like white flour on the leaf surface. It spreads in still, humid air and can defoliate a plant quickly. Remove affected leaves, increase airflow, and avoid wetting the foliage.",
      ),
      pt.p(
        "Do not use a household fungicide inside a sealed terrarium. The residue persists and can harm moss and microfauna. Physical removal and environmental correction are safer first steps.",
      ),
      pt.h2("Leaf propagation"),
      pt.p(
        "Begonia rex propagates from leaf cuttings. Cut a healthy leaf into sections with a main vein, lay the sections on damp mix and keep them humid. Small plantlets form at the cuts. This is a useful way to keep a favourite cultivar when the parent plant outgrows the scape.",
      ),
      pt.h2("When to remove it"),
      pt.p(
        "Remove the plant when it outgrows the container, when mildew returns despite airflow, or when the crown is soft and the stem cannot be saved. A young leaf cutting is easier to manage than a large, top-heavy plant.",
      ),
      pt.h2("A simple care calendar"),
      pt.p(
        "Weekly: open the lid, check the crown, remove any fallen leaf and wipe condensation from the glass. Monthly: inspect the stem base, look at the leaf undersides and trim a leaf that is shading the crown. Seasonally: check whether the plant has outgrown its space and whether the substrate has compacted.",
      ),
      pt.p(
        "Do not fertilise on a schedule. A terrarium begonia in a fresh mix has enough nutrients for months. If growth is pale and slow after a year, a very dilute feed once in spring is enough.",
      ),
      pt.h2("After a collapse"),
      pt.p(
        "If the plant collapses, cut the stem back to firm tissue, remove the mushy base and check the roots. If there is healthy stem left, root it in damp mix. If the crown is black and soft, discard the plant and clean the container before replanting.",
      ),
      pt.p(
        "Do not reuse the old substrate for the cutting. The pathogen that caused the collapse is still in the mix. Use fresh, chunky substrate and keep the new plant on the drier side.",
      ),
      pt.h2("Water temperature matters"),
      pt.p(
        "Use room-temperature water. Cold water on a warm crown or root ball can shock the plant and leave spots on the leaves. Let tap water stand overnight if you use it, and avoid water that has been sitting in a cold bucket.",
      ),
      pt.p(
        "Water the substrate, not the leaves, and give the surface time to dry before closing the lid. A Begonia that is watered carefully but kept in still air will still struggle; the two fixes work together.",
      ),
      pt.h2("Common questions"),
      pt.h3("Why are the leaf edges turning brown?"),
      pt.p(
        "Usually dry air, direct sun or water on the leaves. Check the humidity and light before changing the watering.",
      ),
      pt.h3("Can Begonia rex live in a sealed jar?"),
      pt.p(
        "It can, but it is risky. A vented or semi-open container gives better airflow and reduces the chance of crown rot and mildew.",
      ),
      pt.h3("Should I mist the leaves?"),
      pt.p(
        "No. Mist the glass or the substrate surface if you need humidity. Wet leaves in still air are an invitation to mildew.",
      ),
      pt.h3("Is Begonia rex safe for pets?"),
      pt.p(
        "Begonias are generally listed as toxic to cats and dogs. Check the ASPCA listing and keep the terrarium out of reach.",
      ),
      pt.h2("The next useful step"),
      pt.pLinks([
        "If mildew keeps returning, read the ",
        { text: "mould guide", href: "/blog/preventing-mold" },
        " and the ",
        { text: "humidity guide", href: "/guides/humidity-without-mould" },
        ". For a safer companion list, use the ",
        { text: "compatibility checker", href: "/tools/plant-compatibility" },
        ".",
      ]),
    ],
  }),
  article({
    id: "carnivorous-plants-terrarium",
    title: "Carnivorous Plants in a Terrarium: Which Ones Work and Which Don't",
    summary:
      "Not every carnivorous plant belongs in a terrarium. Compare bog and tropical species, water quality, dormancy and the setups that actually work.",
    category: "plant-care",
    tags: ["carnivorous", "high-humidity", "substrate"],
    reading: 5,
    difficulty: "advanced",
    status: "published",
    plants: ["dionaea-muscipula", "drosera-capensis"],
    guides: ["choose-plants", "build-closed-terrarium", "drainage-layer"],
    articles: ["root-rot-vs-underwatering", "preventing-mold", "drainage-and-substrate"],
    sources: ["carnivorous-plants-icps", "grower-observation"],
    content: [
      pt.p(
        "Carnivorous plants are not a single care group. A Venus flytrap and a tropical pitcher plant come from different habitats, need different water and light, and have different relationships with dormancy. Treating them as one category is why so many die in terrariums.",
      ),
      pt.p(
        "The first decision is not which terrarium to build. It is which plant you can actually provide for. Some carnivorous plants are outdoor bog plants; others are tropical epiphytes. Only a few fit a sealed indoor container.",
      ),
      pt.h2("The two groups"),
      pt.table("Two very different habits", [
        ["Group", "Examples", "Water", "Light", "Dormancy"],
        ["Temperate bog", "Venus flytrap, Cape sundew, Sarracenia", "Saturated, low-mineral", "Strong", "Often yes"],
        ["Tropical", "Nepenthes, some Drosera, Heliamphora", "Humid, free-draining", "Bright, diffuse", "Usually no"],
      ]),
      pt.p(
        "The bog group wants wet feet and a seasonal rest. The tropical group wants humid air, a well-drained root zone and steady warmth. Mixing them in one closed jar gives both the wrong conditions.",
      ),
      pt.h2("Water quality"),
      pt.p(
        "Carnivorous plants are sensitive to minerals. Tap water leaves salts in the substrate and can burn the roots over time. Use distilled water, rainwater or reverse-osmosis water. If you use tap water, know its hardness and do not rely on it for a long-term bog.",
      ),
      pt.p(
        "This is not a preference; it is a requirement for the bog species. A Venus flytrap in hard tap water may look fine for a month and then decline without an obvious cause.",
      ),
      pt.h2("Light"),
      pt.p(
        "Bog species want strong light. A windowsill may be enough in summer, but a sealed terrarium under a weak lamp usually is not. Tropical species want bright, diffuse light and can scorch under direct sun through glass.",
      ),
      pt.p(
        "If the traps are small and pale, or the sundew lacks dew, light is the first thing to check. The second is water quality.",
      ),
      pt.h2("Dormancy"),
      pt.p(
        "Venus flytraps and many temperate sundews need a cooler, slower season. In a warm indoor terrarium that stays the same all year, the plant may exhaust itself. A cold windowsill in winter can help, but a sealed jar in a heated room is the wrong environment for dormancy.",
      ),
      pt.p(
        "Tropical species do not need a cold rest, but they do need stable warmth and humidity. Do not assume that because a plant is carnivorous, it wants the same winter treatment.",
      ),
      pt.h2("Venus flytrap in a terrarium"),
      pt.p(
        "A Venus flytrap can survive in a large, well-lit, open bog tray, but it is a poor choice for a small sealed jar. The roots want to be wet and airy, the leaves want strong light, and the plant wants a winter rest. A closed container gives it warm, still, humid air and often too little light.",
      ),
      pt.p(
        "If you already have one, treat it as an outdoor or windowsill bog plant. Keep the substrate wet with distilled water, give it direct light and let it rest in winter. Do not feed it terrarium fertilizer.",
      ),
      pt.h2("Cape sundew"),
      pt.p(
        "Drosera capensis is more forgiving than a Venus flytrap. It grows in wet, low-nutrient substrate and can tolerate a bright windowsill. It still wants distilled water and strong light, and it can become leggy if the light is too weak.",
      ),
      pt.p(
        "In a terrarium, a Cape sundew can work in an open or semi-open bog tray with a waterline below the crown. In a sealed jar, the leaves stay wet and the plant is prone to mould.",
      ),
      pt.h2("Tropical species"),
      pt.p(
        "Tropical pitcher plants and Heliamphora need more specialised conditions than a general terrarium. They want bright light, high humidity, moving air and a free-draining root zone. Some are better grown mounted or in a dedicated orchid-style setup than in a closed jar with wet substrate.",
      ),
      pt.p(
        "If you are new to carnivorous plants, start with a Cape sundew or a temperate bog tray outdoors. Add tropical species only when you can control light, water and airflow separately.",
      ),
      pt.h2("Bog tray design"),
      pt.p(
        "A bog tray is a shallow container with a water reservoir, a low-nutrient substrate and a crown that sits above the waterline. Use a mix of sphagnum and coarse sand or perlite; avoid compost and fertilizer.",
      ),
      pt.diagram(
        "bog-water-level",
        "Bog plants want the waterline below the crown",
        "A bog tray keeps the substrate saturated, but the growing crown stays above the water. Distilled or rainwater only; minerals and fertiliser accumulate.",
      ),
      pt.p(
        "Keep the tray in strong light and top up with distilled water. In winter, reduce watering but do not let the substrate dry completely for temperate species.",
      ),
      pt.h2("Feeding"),
      pt.p(
        "Carnivorous plants catch their own food outdoors. Indoors, you can feed a trap occasionally with a small insect, but do not overfeed and never use fertilizer. A closed trap that cannot digest its meal can rot.",
      ),
      pt.p(
        "Do not feed a weak plant. Fix light and water first; a struggling plant cannot use the nutrients.",
      ),
      pt.h2("Common failures"),
      pt.ul([
        "Tap water and mineral buildup.",
        "A sealed jar with wet leaves and no airflow.",
        "Too little light for a bog species.",
        "No dormancy for a temperate plant.",
        "Fertiliser or rich compost.",
        "Feeding traps that are already dying.",
      ]),
      pt.h2("Choosing your first plant"),
      pt.p(
        "If you have a bright windowsill and can use distilled water, start with a Cape sundew in an open bog tray. If you have a cool, bright outdoor spot, a Venus flytrap is a better choice than any indoor jar. If you want a tropical display, research the species before buying; many need more light and airflow than a sealed terrarium provides.",
      ),
      pt.p(
        "Do not buy a carnivorous plant as a decoration for a closed tropical scape. The conditions that suit ferns and moss are usually wrong for a bog species, and the plant will decline slowly enough that the mistake is hard to see.",
      ),
      pt.h2("A winter check"),
      pt.p(
        "For temperate species, reduce watering in winter but do not let the substrate dry completely. Keep the plant in the brightest available light and remove dead leaves. For tropical species, keep the temperature stable and the airflow moving; do not copy the temperate winter routine.",
      ),
      pt.h2("A note on humidity"),
      pt.p(
        "High humidity is not the same as a sealed jar. Bog species want wet roots and moving air; tropical species want humid air and a free-draining root zone. In both cases, stagnant air encourages mould and weak growth. Vent the container, keep the crown above the water and do not confuse a wet substrate with a healthy one.",
      ),
      pt.h2("Common questions"),
      pt.h3("Can I keep a Venus flytrap in a closed terrarium?"),
      pt.p(
        "It is not a good fit. The plant wants strong light, wet airy roots and a winter rest. A sealed warm jar usually provides none of those.",
      ),
      pt.h3("Do carnivorous plants need distilled water?"),
      pt.p(
        "Bog species do. Tap water minerals accumulate in the substrate and damage the roots. Rainwater, distilled or reverse-osmosis water is safer.",
      ),
      pt.h3("Can I mix sundews and tropical plants?"),
      pt.p(
        "Usually not. They disagree on water, light and dormancy. Build separate displays rather than compromising both.",
      ),
      pt.h3("Why is my sundew losing its dew?"),
      pt.p(
        "Low light, dry air or mineral buildup. Check the light first, then the water quality.",
      ),
      pt.h2("The next useful step"),
      pt.pLinks([
        "Read the ",
        { text: "bog tray ecosystem page", href: "/terrarium-types/bog" },
        " and the ",
        { text: "carnivorous substrate recipe", href: "/substrates/carnivorous-mix" },
        " before buying a plant. If you are choosing a first terrarium, start with the ",
        { text: "closed terrarium guide", href: "/guides/build-closed-terrarium" },
        ".",
      ]),
    ],
  }),

  article({
    id: "mossarium-build",
    title: "How to Build a Mossarium That Lasts More Than a Season",
    summary:
      "A mossarium lives or dies by surface contact, light and air exchange. Build a shallow moss container that stays green beyond the first month.",
    category: "design-and-inspiration",
    tags: ["moss", "closed-terrarium", "high-humidity"],
    reading: 5,
    difficulty: "beginner",
    status: "published",
    plants: ["hypnum-cupressiforme", "leucobryum-glaucum", "dicranum-scoparium"],
    guides: ["moss-carpet", "choose-container", "humidity-without-mould"],
    articles: ["moss-growth-and-care", "beginner-closed-terrarium", "preventing-mold"],
    sources: ["abg-vivarium", "grower-observation"],
    content: [
      pt.p(
        "Most mossarium guides are mood boards: a glass jar, a layer of stones, a bag of moss and a promise that it will look like a forest floor. The first month usually does. The second month is where the brown patches start.",
      ),
      pt.p(
        "A mossarium is not a miniature terrarium with the plants left out. Moss has no roots and no vascular system. It takes water and nutrients through its surface, so contact with the substrate, humidity and light matter more than the depth of the base.",
      ),
      pt.p(
        "Build for those three things and a mossarium can last for years. Build for the photograph and it becomes a weekly cleaning project.",
      ),
      pt.h2("What makes a mossarium different"),
      pt.p(
        "A mossarium is a shallow, moss-first container. It may include a few small ferns or a cutting, but the moss is the main surface. The design is read from above as much as from the side, so the container should be wide and open rather than tall and narrow.",
      ),
      pt.p(
        "Because moss has no roots, a deep substrate is not doing the job you think it is. A thin base that stays in contact with the moss is more useful than 10 cm of soil with a dry cushion sitting on top.",
      ),
      pt.diagram(
        "mossarium-section",
        "A mossarium is shallow by design",
        "Moss takes water through its surface, so contact and air exchange matter more than a deep reservoir. A shallow base keeps the moss close to the water film and easy to inspect.",
      ),
      pt.h2("Choosing the container"),
      pt.p(
        "A wide glass bowl, a shallow jar or a low terrarium with a lid all work. The opening should be wide enough to press moss down with your fingers or a flat tool. A narrow neck makes it almost impossible to maintain contact, which is the one thing the moss needs.",
      ),
      pt.p(
        "A lid is useful for the first two weeks, when the moss is establishing. After that, a vented lid or a daily air exchange is better than a permanent seal. Moss needs humidity, but it also needs air.",
      ),
      pt.h2("Substrate or no substrate"),
      pt.p(
        "A thin layer of free-draining mix, fine bark or a shallow grit base is enough. If the container has no drainage, keep the base shallow and water carefully. A deep reservoir under a thin moss layer is a recipe for a sour, anaerobic base.",
      ),
      pt.p(
        "For a moss-only display, a 1–2 cm base of fine bark and pumice, topped with a thin layer of coir or sphagnum, holds moisture without drowning the moss. For a mossarium with small ferns, give the ferns a deeper pocket and keep the moss on the surrounding surface.",
      ),
      pt.h2("Choosing moss"),
      pt.p(
        "Use moss that matches the position. Creeping species such as Hypnum make a flat carpet. Cushion species such as Leucobryum make mounds. Sphagnum is a bog moss and wants constant moisture; it is better used around the base of a fern than as a dry carpet.",
      ),
      pt.p(
        "Buy cultivated moss where possible. Wild moss often carries pests, weeds and a species that will not adapt to indoor warmth. If you collect from a garden, take small fragments from abundant patches and rinse them before use.",
      ),
      pt.h2("Planting for contact"),
      pt.ol([
        "Dampen the base until it is moist but not dripping.",
        "Break the moss into pieces 2–5 cm across.",
        "Press each piece down so it sits flush with the surface.",
        "Use smaller pieces to fill the gaps rather than layering whole sheets.",
        "Mist lightly and cover the container for the first two weeks.",
      ]),
      pt.p(
        "The first sign of success is not a flush of green. It is a surface that stays turgid between mistings and tips that brighten at the edges. After a week, a piece that lifts under a light touch never made contact.",
      ),
      pt.h2("Light and temperature"),
      pt.p(
        "Most mosses want bright, diffuse light and cool conditions. Warm, sealed and brightly lit is the combination that browns temperate moss and greens the glass. If the room is warm, choose tropical mosses and keep the light moderate.",
      ),
      pt.p(
        "A small LED for 6–8 hours is enough for many temperate species. Watch the colour rather than a lux number: pale, tight tips suggest too much light; dark, leggy growth suggests too little.",
      ),
      pt.h2("Ventilation and watering"),
      pt.p(
        "Open the lid for a few minutes a day in the first month. After that, a vented lid or a short daily opening keeps the air moving without drying the moss. Mist the surface lightly when it loses its sheen; do not flood the container.",
      ),
      pt.p(
        "If water pools at the base, tilt the container and drain it. A mossarium that stays saturated smells sour and the moss base turns black. If the surface dries too quickly, add a thin layer of sphagnum or reduce the ventilation.",
      ),
      pt.h2("Browning and recovery"),
      pt.p(
        "Trim brown patches away with scissors. Check whether the surface dried, the light was too strong or the base stayed wet. Replacing the moss without changing the condition repeats the result.",
      ),
      pt.p(
        "A mossarium can recover from a dry spell faster than from a waterlogged base. If the base smells sour, rebuild it; the moss on top may still be green while the bottom is dead.",
      ),
      pt.h2("Maintenance that takes five minutes"),
      pt.ul([
        "Remove fallen leaves and debris from the surface.",
        "Trim moss away from the glass if it is blocking the view.",
        "Check the base for standing water.",
        "Wipe condensation from the lid.",
        "Rotate the container for even light.",
      ]),
      pt.h2("A simple two-week start"),
      pt.p(
        "Cover the container for the first two weeks and mist lightly every few days. Open the lid for a few minutes every second day so the air does not go stale. Keep the container out of direct sun and away from a radiator.",
      ),
      pt.p(
        "At the end of two weeks, judge the moss by its tips and its contact. If the pieces are still loose, press them down again. If the edges are browning, check the light and the water. Do not add fertiliser to fix a colour problem.",
      ),
      pt.h2("Common questions"),
      pt.h3("Do I need a drainage layer in a mossarium?"),
      pt.p(
        "Not always. A shallow mossarium with a thin base and careful watering can work without one. If the container is deep or you tend to overwater, a thin drainage layer and mesh are safer.",
      ),
      pt.h3("Why does the moss turn brown in the middle?"),
      pt.p(
        "The centre usually stays wet while the edges dry, or the moss is sitting on an airless layer. Lift a corner and smell the base before adding more water.",
      ),
      pt.h3("Can I keep a mossarium sealed?"),
      pt.p(
        "You can, but it is harder. A sealed container holds humidity and still air; moss needs both moisture and exchange. A vented lid is more forgiving.",
      ),
      pt.h3("Does moss need fertiliser?"),
      pt.p(
        "No. Added nutrients feed algae and mould more than moss. Fix light, contact and humidity first.",
      ),
      pt.h2("The next useful step"),
      pt.pLinks([
        "Read the ",
        { text: "moss carpet guide", href: "/guides/moss-carpet" },
        " for the establishment method, then use the ",
        { text: "lighting planner", href: "/tools/lighting-planner" },
        " to choose a photoperiod for the room.",
      ]),
    ],
  }),
  article({
    id: "bottle-garden-design",
    title: "Bottle Garden Design: Planning a Terrarium in a Narrow Neck",
    summary:
      "A narrow-neck bottle garden is an access problem before it is a plant problem. Plan the tools, planting order and cleaning routine before you start.",
    category: "design-and-inspiration",
    tags: ["closed-terrarium", "beginner", "hardscape"],
    reading: 5,
    difficulty: "beginner",
    status: "published",
    plants: ["ficus-pumila", "fittonia-albivenis", "peperomia-caperata"],
    guides: ["choose-container", "planting-terrarium", "build-closed-terrarium"],
    articles: ["beginner-closed-terrarium", "drainage-and-substrate", "plants-for-miniature-forest"],
    sources: ["abg-vivarium", "wsu-houseplants", "grower-observation"],
    content: [
      pt.p(
        "A bottle garden looks effortless in photographs. In practice, the narrow neck turns every task into a small engineering problem: delivering substrate, placing plants, pressing moss, wiping glass and removing a dead leaf.",
      ),
      pt.p(
        "The volume is not the hard part. A tall bottle can hold more substrate and plants than a wide jar. The difficulty is access, and that constraint should shape the design before you buy anything.",
      ),
      pt.h2("Why bottle gardens fail"),
      pt.p(
        "The common failures are not mysterious. Substrate gets dumped into a pile, plants are crammed through the neck, the glass is scratched by tools, water is poured in too fast and the base stays wet. Each is an access problem, not a plant problem.",
      ),
      pt.p(
        "A bottle garden that is planned around tools and order is surprisingly stable. One that is improvised usually becomes a green column you cannot reach into.",
      ),
      pt.diagram(
        "bottle-tools",
        "A narrow neck is an access problem",
        "Long tweezers, a paper funnel, a wire hook and a fine mister do most of the work. Plant the back first and keep the glass clear as you go.",
      ),
      pt.h2("Choosing the bottle"),
      pt.p(
        "Look for a wide body and a neck you can still reach through with long tweezers. A demijohn or a large glass jar with a 6–8 cm opening is far easier than a decorative bottle with a 3 cm neck. The glass should be clear, not tinted, and free of chips.",
      ),
      pt.p(
        "Check the base: a round bottle needs a stand, and a tall bottle needs a stable surface. A full bottle garden is heavy. Decide where it will live before you fill it.",
      ),
      pt.h2("Tools you can make"),
      pt.ul([
        "Long tweezers, or skewers with tape-wrapped tips.",
        "A paper funnel or a rolled plastic sheet for substrate.",
        "A wire hook for pulling out leaves and repositioning moss.",
        "A fine mister with a long nozzle.",
        "A soft cloth wrapped around a stick for cleaning the glass.",
      ]),
      pt.p(
        "Do not use sharp metal tools against the glass. A scratched bottle is permanent, and a chipped neck can crack under pressure.",
      ),
      pt.h2("Delivering substrate"),
      pt.p(
        "Add the drainage layer through the funnel in small batches. Tilt the bottle and tap it to spread the aggregate. Add the mesh with tweezers, then deliver the substrate in the same way, keeping the layers level.",
      ),
      pt.p(
        "A paper funnel is easier to control than a spoon and cheaper than a dedicated tool. Make a new one for each batch; wet paper collapses.",
      ),
      pt.h2("Planting order"),
      pt.ol([
        "Plant the tallest structural plant at the back first.",
        "Add mid-size plants around it.",
        "Place the front groundcover last.",
        "Press moss into the remaining surface.",
        "Clean the glass before the plants settle.",
      ]),
      pt.p(
        "Working back to front means you never reach over a finished carpet. It also keeps the tallest foliage from blocking the neck while you work.",
      ),
      pt.h2("Watering without a flood"),
      pt.p(
        "Use a mister or a long-nozzle bottle to deliver water slowly at the glass, not over the plants. Let it run down the side and soak in. A funnel can also direct water to the substrate if the bottle is deep.",
      ),
      pt.p(
        "Do not fill the bottle like an aquarium. A bottle garden needs a moist substrate, not standing water. If water pools at the base, tilt the bottle and drain it through the neck with a paper wick.",
      ),
      pt.h2("Condensation control"),
      pt.p(
        "A closed bottle should fog overnight and clear during the day. If it stays fogged all day, the substrate is too wet or the air is too still. Open the stopper for a few hours and stop watering.",
      ),
      pt.p(
        "If the glass never fogs and the substrate pulls away, the bottle is drying. Add a small amount of water and close it for a day.",
      ),
      pt.h2("Cleaning the glass"),
      pt.p(
        "Wrap a soft cloth around a bendable wire or a wooden stick. Work from the top down and rinse the cloth in clean water. Avoid abrasive pads and household cleaner. A little algae is easier to manage than a scratched bottle.",
      ),
      pt.h2("Suitable plants"),
      pt.p(
        "Choose small, humidity-tolerant plants that tolerate pruning: Ficus pumila, Fittonia, Peperomia, small ferns and moss. Avoid succulents, large ferns and fast vines that will block the neck.",
      ),
      pt.p(
        "Plant fewer than you think. A bottle garden looks sparse for a month and full by month three. The neck limits how much you can remove later.",
      ),
      pt.h2("A planting plan for a five-litre bottle"),
      pt.p(
        "A five-litre bottle can hold one small structural plant, two mid-size plants and a moss carpet. Plant the structural plant at the back, the mid-size plants at the sides and the moss at the front. Leave the centre open so the neck stays usable.",
      ),
      pt.p(
        "Choose plants that tolerate pruning and low airflow: Ficus pumila, Fittonia, Peperomia and small ferns. Avoid plants that need a dry surface or strong light. A bottle garden is a humid, dim environment, not a windowsill.",
      ),
      pt.h2("Common mistakes"),
      pt.ul([
        "Pouring substrate through the neck without a funnel.",
        "Planting the front before the back.",
        "Using a bottle with a neck too narrow for tweezers.",
        "Filling the base with water and sealing it.",
        "Putting the bottle in direct sun to improve growth.",
      ]),
      pt.h2("Cleaning and leaf removal"),
      pt.p(
        "A bottle garden collects condensation marks, algae and dead leaves. Wipe the glass with a soft cloth wrapped around a bendable wire, working from the top down. Remove leaves with tweezers before they rot against the substrate.",
      ),
      pt.p(
        "If algae appears on the glass, reduce the light and clean the surface rather than adding a cleaner. Household products leave residue in a closed bottle and are difficult to rinse out.",
      ),
      pt.h2("Working with height"),
      pt.p(
        "A tall bottle gives vertical room but not much floor. Plant the tallest species low and let it grow upward rather than placing it on a mound. If the plant already touches the shoulder of the bottle on day one, it will be pressed against the glass within a month.",
      ),
      pt.h2("Common questions"),
      pt.h3("Can I plant a bottle garden without tools?"),
      pt.p(
        "Small plants can be dropped through the neck, but you cannot press moss or clean the glass. Long tweezers are the minimum.",
      ),
      pt.h3("How do I get a dead leaf out?"),
      pt.p(
        "Use a wire hook or long tweezers. If the leaf is stuck, gently roll it against the glass and lift it toward the neck. Do not shake the bottle; you will disturb the substrate.",
      ),
      pt.h3("Does a bottle garden need a lid?"),
      pt.p(
        "A stopper or lid helps hold humidity, but it must be removable for air exchange. A permanently sealed bottle is harder to manage.",
      ),
      pt.h3("Can I use a plastic bottle?"),
      pt.p(
        "For a temporary propagation project, yes. For a display, glass is clearer and does not cloud. Plastic also scratches easily.",
      ),
      pt.h2("The next useful step"),
      pt.pLinks([
        "Use the ",
        { text: "size calculator", href: "/tools/terrarium-size-calculator" },
        " to work out usable volume, then read the ",
        { text: "container guide", href: "/guides/choose-container" },
        " before choosing a bottle.",
      ]),
    ],
  }),
  article({
    id: "desert-terrarium-design",
    title: "Desert Terrarium Design: Beyond a Shelf of Succulents",
    summary:
      "A desert terrarium needs composition, not more succulents. Use mounding, hardscape and negative space to build an arid display that reads as a landscape.",
    category: "design-and-inspiration",
    tags: ["open-terrarium", "hardscape", "beginner"],
    reading: 5,
    difficulty: "beginner",
    status: "published",
    plants: ["haworthia-cooperi"],
    guides: ["choose-container", "planting-terrarium", "maintain-terrarium"],
    articles: ["open-vs-closed", "plants-for-miniature-forest", "drainage-and-substrate"],
    sources: ["wsu-houseplants", "rhs-plant-selector", "grower-observation"],
    content: [
      pt.p(
        "Most desert terrariums look like a shelf of succulents in a bowl. The plants are healthy, the gravel is white and the composition is flat. It reads as a collection, not a landscape.",
      ),
      pt.p(
        "What changes the reading is not more species or more decoration. It is mounding, one dominant hardscape, a clear foreground and a top dressing that follows the slope. Those four decisions do most of the work.",
      ),
      pt.h2("Why most succulent bowls look flat"),
      pt.p(
        "A flat layer of substrate with plants spaced evenly gives the eye no depth. Every plant sits at the same height and the same distance from the viewer. The result is a display, not a place.",
      ),
      pt.p(
        "A desert landscape has a foreground, a slope and a skyline. In a small container, you create those with substrate height, rock placement and negative space.",
      ),
      pt.diagram(
        "desert-mounding",
        "Mound the substrate, leave the front open",
        "A desert display reads as a landscape when the substrate rises toward the back and falls away at the front. The open foreground gives the eye a resting place.",
      ),
      pt.h2("One dominant hardscape"),
      pt.p(
        "Choose one stone or piece of wood as the anchor. Place it off-centre, roughly at a third of the width, and let the substrate rise toward it. Smaller stones can repeat the angle, but they should not compete with the main piece.",
      ),
      pt.p(
        "Avoid a row of similar stones. A single strong shape with two supporting pieces looks deliberate; five equal stones look like a pile.",
      ),
      pt.h2("Mounding and drainage"),
      pt.p(
        "Build the drainage layer first, then shape the substrate into a slope. Keep the front edge low so the viewer can see into the display, and raise the back to give the plants a skyline. A slope of 10–15 degrees is enough in a shallow bowl.",
      ),
      pt.p(
        "The mound should be stable. If the substrate slides, add a little more coarse material or a small rock to hold it. Do not compact it into a brick.",
      ),
      pt.h2("Top dressing"),
      pt.p(
        "Use a coarse grit or sand that matches the hardscape. Apply it in a thin layer that follows the slope, not a thick blanket that hides the substrate. A contrast between the planting pockets and the open ground makes the composition readable.",
      ),
      pt.p(
        "Avoid bright white aquarium gravel unless the stone is also pale. It flattens the image and makes every plant look like it is sitting on plastic.",
      ),
      pt.h2("Plant scale"),
      pt.p(
        "Use small plants with distinct silhouettes: a rosette, a low clump and one trailing or upright accent. Keep the tallest plant at the back or beside the main stone. A single large succulent in the centre will dominate everything else.",
      ),
      pt.p(
        "Haworthia, small Echeveria and compact Crassula work well. Avoid fast-growing succulents that lose their shape in a few months.",
      ),
      pt.h2("Negative space"),
      pt.p(
        "Leave an open area of grit at the front. It gives the eye somewhere to rest and makes the planted areas look intentional. A bowl that is full to the edges has no foreground and no depth.",
      ),
      pt.h2("Open top and airflow"),
      pt.p(
        "A desert terrarium should be open or have a very large vent. Succulents need moving air and a dry surface. A sealed container holds humidity and rots the plants, even if the substrate is gritty.",
      ),
      pt.p(
        "Place the display in bright light, but avoid direct sun through glass in summer. A hot bowl can overheat the roots and bleach the leaves.",
      ),
      pt.h2("Watering an arid display"),
      pt.p(
        "Water the substrate at the edge, let it soak in and allow the mix to dry before watering again. In a shallow open bowl, that may mean every one to two weeks in summer and much less in winter.",
      ),
      pt.p(
        "Do not mist succulents. Surface moisture encourages rot and does not reach the roots. If the leaves look wrinkled, check the substrate at depth before adding water.",
      ),
      pt.h2("Maintenance"),
      pt.ul([
        "Remove fallen leaves before they trap moisture.",
        "Check that the mound has not slumped.",
        "Refresh the top dressing if it has mixed into the substrate.",
        "Rotate the bowl for even light.",
        "Prune or replace plants that outgrow their silhouette.",
      ]),
      pt.h2("A planting plan for a 30 cm bowl"),
      pt.p(
        "Place the main stone at the back-left, build the mound toward it and keep the front-right open. Put the tallest plant beside the stone, a low rosette in the middle and a trailing accent at the edge. Three plants are enough.",
      ),
      pt.p(
        "Use a top dressing that matches the stone. If the stone is dark, use a grey or brown grit; if it is pale, use a warmer sand. The planting pockets should be visible, not buried under a uniform layer.",
      ),
      pt.h2("Choosing stones"),
      pt.p(
        "Look for one stone with a strong angle or a natural hole. A piece with a flat base is easier to place; a piece with a sharp point gives the skyline. Avoid stones that look like they were chosen from a pile of identical pieces.",
      ),
      pt.h2("Common mistakes"),
      pt.ul([
        "Filling the bowl with succulents of the same size.",
        "Using white gravel with dark stone and no planting pockets.",
        "Watering on a schedule instead of checking the substrate.",
        "Sealing the container to keep humidity in.",
        "Letting the mound collapse into the front edge.",
      ]),
      pt.h2("Light and heat"),
      pt.p(
        "An open glass bowl on a sunny sill can overheat within an hour. Succulents like bright light, but the roots and the glass can get much hotter than the room. Use a sheer curtain or move the bowl back from the window in summer.",
      ),
      pt.p(
        "If the plants stretch toward the light, add a small LED rather than moving the bowl into direct sun. If the leaves bleach or the surface feels hot, reduce the light and increase airflow.",
      ),
      pt.h2("Watering pockets, not the whole bowl"),
      pt.p(
        "In a mounded display, water the planting pockets rather than the open grit. The pockets hold the roots and the grit is a surface. Watering the whole bowl wets the top dressing and keeps the front edge damp, which is where rot starts.",
      ),
      pt.h2("Common questions"),
      pt.h3("Can I use a closed jar for succulents?"),
      pt.p(
        "No. Succulents need airflow and a dry surface. A closed jar holds humidity and usually leads to rot.",
      ),
      pt.h3("Do I need a drainage layer?"),
      pt.p(
        "Yes, especially in a bowl without holes. A coarse layer and a free-draining mix give excess water somewhere to go.",
      ),
      pt.h3("How often should I water?"),
      pt.p(
        "Water when the substrate is dry at depth, not on a fixed schedule. In a shallow open bowl, that is usually less often than people expect.",
      ),
      pt.h3("Why are the leaves turning yellow?"),
      pt.p(
        "Usually too much water or too little light. Check the substrate and the position before changing anything else.",
      ),
      pt.h2("The next useful step"),
      pt.pLinks([
        "Plan the layout in the ",
        { text: "scape planner", href: "/scapes/planner" },
        " and read the ",
        { text: "open vs closed guide", href: "/blog/open-vs-closed" },
        " before choosing a container.",
      ]),
    ],
  }),
  article({
    id: "epiphyte-wall-design",
    title: "Epiphyte Wall Design: Building a Vertical Terrarium That Breathes",
    summary:
      "A vertical terrarium fails at the wall, not the plants. Plan the backing, mount angle, moss pockets and airflow so the epiphytes can breathe.",
    category: "design-and-inspiration",
    tags: ["epiphytes", "hardscape", "high-humidity"],
    reading: 5,
    difficulty: "advanced",
    status: "published",
    plants: ["davallia-tyermannii", "platycerium-bifurcatum", "neoregelia-fireball"],
    guides: ["mount-epiphytes", "humidity-without-mould", "planting-terrarium"],
    articles: ["ferns-for-humid-spaces", "moss-growth-and-care", "open-vs-closed"],
    sources: ["abg-vivarium", "rhs-plant-selector", "grower-observation"],
    content: [
      pt.p(
        "An epiphyte wall looks like the most natural way to grow ferns and bromeliads. It is also the fastest way to rot them. The plants are mounted on a vertical surface, water runs down instead of draining away, and the back of the wall is the hardest place to inspect.",
      ),
      pt.p(
        "A wall that works is built around three things: a backing that does not stay soaked, pockets that hold moisture around the roots, and air moving across the plants. The planting is the last step, not the first.",
      ),
      pt.h2("Why vertical builds rot"),
      pt.p(
        "Gravity pulls water down the wall and into the base. If the backing is absorbent and the drainage is poor, the lower section stays wet while the top dries. The plants near the bottom rot first, and the cause is easy to miss because the leaves still look green.",
      ),
      pt.p(
        "The second problem is airflow. A dense wall blocks the air behind it. Without a gap or a vent, the back becomes a still, humid pocket where mould and algae thrive.",
      ),
      pt.diagram(
        "epiphyte-wall",
        "A wall needs pockets, air and a drain path",
        "Mount plants at an angle, keep moss around the roots and leave an air gap behind the backing. Water should move down the wall, not sit behind it.",
      ),
      pt.h2("Backing options"),
      pt.p(
        "Cork bark is forgiving: light, rot-resistant and easy to pin. Tree fern fibre is traditional but expensive and not always sustainably sourced. A rigid plastic or glass panel with coco fibre or moss tied to it is cheaper, but it needs more frequent inspection.",
      ),
      pt.p(
        "Avoid MDF, plywood and untreated timber. They swell, grow mould and can release adhesives into the terrarium. If you use wood, choose a rot-resistant species and keep it off the wet base.",
      ),
      pt.h2("Weight and fixing"),
      pt.p(
        "A planted wall is heavy when wet. Fix the backing to the container, not just to the glass with suction cups. Use aquarium-safe silicone or mechanical brackets, and check the load before adding saturated moss.",
      ),
      pt.p(
        "Leave a gap behind the wall for air and water. A fully sealed backing traps moisture and makes the lower section impossible to dry.",
      ),
      pt.h2("Mount angle"),
      pt.p(
        "Mount ferns and bromeliads at a slight upward angle so water runs away from the crown. A plant pressed flat against the wall holds water in the leaf axils and the growing point.",
      ),
      pt.p(
        "For Davallia, keep the creeping rhizome on top of the mount, not buried. For Platycerium, keep the shield fronds clear of the wet pocket. For Neoregelia, keep the cup upright so it can drain.",
      ),
      pt.h2("Moss pockets"),
      pt.p(
        "Use a small pinch of sphagnum around the roots, not around the whole plant. The moss should stay damp but not dripping, and the crown should remain exposed. Tie or pin the pocket until the roots grip.",
      ),
      pt.p(
        "Do not pack moss behind the backing. It holds water against the panel and creates a rot pocket. Moss belongs around the roots, not in the wall cavity.",
      ),
      pt.h2("Planting order"),
      pt.ol([
        "Fix the backing and check the drain path.",
        "Place the largest epiphyte first, near the top or middle.",
        "Add smaller ferns and bromeliads around it.",
        "Fill the gaps with moss pockets, not loose moss.",
        "Water the wall and watch where the water collects.",
        "Adjust the angle or add a drain channel before it settles.",
      ]),
      pt.h2("Irrigation"),
      pt.p(
        "Hand misting is enough for a small wall, but it is easy to wet the top and miss the bottom. A simple drip line or a spray bar can deliver water evenly, but it adds plumbing and failure points. If you use one, make it accessible and test it before planting.",
      ),
      pt.p(
        "The wall should dry slightly between waterings. A permanently wet wall grows algae and mould; a wall that dries too fast kills the moss pockets.",
      ),
      pt.h2("Airflow"),
      pt.p(
        "A small fan on the other side of the room, or a vented lid, keeps air moving across the wall. Do not blow directly on the plants; you will dry the moss pockets and stress the leaves. The aim is exchange, not wind.",
      ),
      pt.h2("Inspection and pruning"),
      pt.p(
        "Check the lower third of the wall first. That is where water collects and rot starts. Remove dead leaves, trim runners away from the glass and look behind the backing if you can reach it.",
      ),
      pt.p(
        "If a plant is declining, remove it rather than treating the whole wall. A single rotten pocket can spread to the moss and the neighbouring roots.",
      ),
      pt.h2("Suitable species"),
      pt.ul([
        "Davallia and small ferns for shaded pockets.",
        "Platycerium for a large, architectural mount.",
        "Neoregelia and small bromeliads for the upper section.",
        "Mosses that tolerate vertical surfaces and constant humidity.",
        "Avoid heavy soil-rooted plants that need a deep root run.",
      ]),
      pt.h2("A planting plan for a 45 cm wall"),
      pt.p(
        "Put the largest fern or staghorn at the top-left, a bromeliad at the middle-right and moss pockets in the gaps. Leave the lower third for a trailing fern or bare cork so water can be seen moving down the wall.",
      ),
      pt.p(
        "Do not fill every pocket on day one. Leave space for growth and for the plants you will add after the first month. A wall that is full immediately has no room for the roots to establish.",
      ),
      pt.h2("Common mistakes"),
      pt.ul([
        "Packing moss behind the backing and sealing it in.",
        "Mounting every plant flat against the wall.",
        "Using an absorbent backing that never dries.",
        "Burying the rhizome or crown in the moss pocket.",
        "Adding a pump without an accessible filter.",
      ]),
      pt.h2("A note on bromeliad cups"),
      pt.p(
        "Bromeliads hold water in their central cup, and that is normal. The cup should be flushed occasionally so it does not stagnate, but the plant should not sit in a wet pocket at the base. Mount the bromeliad upright, keep the cup above the moss and let it drain after watering.",
      ),
      pt.h2("Common questions"),
      pt.h3("Can I build an epiphyte wall in a jar?"),
      pt.p(
        "A small wall can work in a wide jar, but access and airflow are limited. A front-opening tank is easier to plant, inspect and ventilate.",
      ),
      pt.h3("How often should I mist a wall?"),
      pt.p(
        "More often than a pot, less often than a mossarium. Check the moss pockets and the weight of the wall; dry pockets need water, a wet base needs air.",
      ),
      pt.h3("Why is the moss turning black?"),
      pt.p(
        "It is staying wet against the backing or under the plants. Improve the drain path and airflow, and remove the affected moss before it spreads.",
      ),
      pt.h3("Do I need a pump?"),
      pt.p(
        "Not for a small wall. A pump helps in a large tank, but it adds plumbing and a failure point. Hand misting is simpler if you can reach the whole wall.",
      ),
      pt.h2("The next useful step"),
      pt.pLinks([
        "Read the ",
        { text: "epiphyte mounting guide", href: "/guides/mount-epiphytes" },
        " for the knot and pocket method, then check the ",
        { text: "humidity guide", href: "/guides/humidity-without-mould" },
        " before sealing the container.",
      ]),
    ],
  }),
  article({
    id: "paludarium-waterline-design",
    title: "How to Design a Paludarium Waterline That Looks Natural",
    summary:
      "The waterline is where a paludarium succeeds or fails. Plan the bank slope, sight line, filter access and marginal planting before the hardscape is fixed.",
    category: "design-and-inspiration",
    tags: ["paludarium", "hardscape", "drainage"],
    reading: 5,
    difficulty: "advanced",
    status: "published",
    plants: ["anubias-barteri-nana", "taxiphyllum-barbieri", "nephrolepis-exaltata"],
    guides: ["paludarium-land-area", "choose-plants", "drainage-layer"],
    articles: ["plan-naturalistic-paludarium", "drainage-and-substrate", "how-often-to-water-a-terrarium"],
    sources: ["abg-vivarium", "wsu-houseplants", "grower-observation"],
    content: [
      pt.p(
        "The waterline is the most photographed line in a paludarium and the easiest one to get wrong. Set it too high and the bank looks like a flooded pot. Set it too low and the water disappears into a gap. Hide the filter badly and the whole composition reads as plumbing.",
      ),
      pt.p(
        "A natural waterline is a design decision and an engineering decision at the same time. It has to look intentional, leave room for marginal plants and give you access to the water.",
      ),
      pt.h2("The waterline as a design line"),
      pt.p(
        "Decide where the water meets the bank before you place a single stone. The line should cross the container at an angle, not run parallel to the front. A diagonal waterline gives the eye a foreground, a middle ground and a background.",
      ),
      pt.p(
        "Keep a clear stretch of water free of stone and wood. That negative space makes the bank look taller and the water look deeper. A waterline filled with stones has no rhythm.",
      ),
      pt.diagram(
        "waterline-section",
        "The waterline is a design and engineering line",
        "Set the water level first, slope the bank back from it and hide the filter without sealing it in. Marginal plants soften the transition; the foreground stays open.",
      ),
      pt.h2("Bank angle"),
      pt.p(
        "A bank that rises too steeply sheds its cap into the water. A bank that is too shallow leaves no room for planting. Aim for roughly 30–45 degrees, with a small shelf near the waterline for marginal plants and a steeper section above it for ferns.",
      ),
      pt.p(
        "Build the shelf first. It gives you a stable place to plant and a natural break between water and land. Without a shelf, the bank becomes a single slope that looks like a pile of soil.",
      ),
      pt.h2("Sight line and foreground"),
      pt.p(
        "The viewer should see water, then bank, then canopy. If the bank fills the front glass, the water becomes a strip at the bottom. Keep the foreground low and put the tallest hardscape at the back or side.",
      ),
      pt.p(
        "A piece of wood that crosses the waterline can connect the two zones, but it should not block the view of the water. Place it at an angle, not flat across the front.",
      ),
      pt.h2("Hiding the filter"),
      pt.p(
        "A filter intake can be hidden behind the bank, but it still needs access for cleaning and flow. Leave a removable stone or a gap in the hardscape. Do not bury the intake in soil or mesh bags.",
      ),
      pt.p(
        "If the filter is visible, make it part of the composition: a dark box behind a stone is less distracting than a bright plastic intake in the foreground.",
      ),
      pt.h2("Marginal planting"),
      pt.p(
        "Plant marginal species at the shelf, with the crown above the waterline. Anubias, Java moss and small ferns work well. Keep the crowns clear and the roots damp, not submerged unless the species tolerates it.",
      ),
      pt.p(
        "A few emergent leaves crossing the waterline make the transition look natural. A solid row of plants along the line looks planted, not grown.",
      ),
      pt.h2("Erosion control"),
      pt.p(
        "New banks shed soil into the water. Cap the bank with a coarse mix, press moss into the slope and keep the cap thin near the waterline. Add a gravel margin between soil and water to break the impact of splashing.",
      ),
      pt.p(
        "If the water clouds after filling, rinse the filter floss and top up the cap rather than adding more soil. A bank that keeps eroding needs a steeper fix, not more material.",
      ),
      pt.h2("Water level and evaporation"),
      pt.p(
        "Mark the intended level on the glass. A paludarium loses water to evaporation, especially in a warm room. The waterline should sit below the bank cap and above the filter intake, with enough volume that a week of evaporation does not expose the pump.",
      ),
      pt.p(
        "Top up with dechlorinated water at a similar temperature. A sudden cold top-up can stress fish and plants; a large change in water chemistry can undo the cycle.",
      ),
      pt.h2("Algae at the line"),
      pt.p(
        "The waterline receives the most light and the most nutrients, so it is where algae appears first. Keep the line clear of dead leaves, control the photoperiod and maintain flow. A cleanup crew can help, but it does not replace water changes.",
      ),
      pt.h2("First-month checks"),
      pt.table("What to watch", [
        ["Week", "Check", "Action"],
        ["1", "Bank erosion and cloudiness", "Top up cap, rinse filter floss"],
        ["2", "Water level and flow", "Adjust top-up, clear the intake"],
        ["3", "Marginal plant establishment", "Replace failures, adjust light"],
        ["4", "Algae at the line", "Reduce light, increase flow"],
      ]),
      pt.h2("A waterline checklist"),
      pt.ol([
        "Mark the water level on the glass before building the bank.",
        "Leave a shelf for marginal plants just above the line.",
        "Keep the bank cap above the water and the filter intake below it.",
        "Leave one open stretch of water with no hardscape.",
        "Check that the filter can be removed without dismantling the bank.",
        "Plan a siphon point at the lowest part of the water section.",
      ]),
      pt.p(
        "If any of those items cannot be answered, the hardscape is not ready. Moving a stone after the bank is planted is much harder than deciding the waterline first.",
      ),
      pt.h2("Common mistakes"),
      pt.ul([
        "Building the bank before deciding the water level.",
        "Burying the filter intake in soil or mesh.",
        "Making the bank so steep that the cap slides into the water.",
        "Planting a solid row of marginals along the line.",
        "Filling the water section without a siphon point.",
      ]),
      pt.h2("Water clarity"),
      pt.p(
        "First-week cloudiness is usually bank fines, not a water-quality failure. Clean the floss, change part of the water and let the tank settle. A green tint is an algae bloom: cut the light and check nutrients. Do not fix clarity by adding more charcoal to the bank.",
      ),
      pt.h2("Top-up water"),
      pt.p(
        "Keep a jug of dechlorinated water at room temperature for top-ups. Add it slowly at the waterline, not over the bank. A sudden cold or chlorinated top-up stresses plants and animals, and pouring over the bank washes soil into the water.",
      ),
      pt.p(
        "The waterline will move. Evaporation, top-ups and the filter flow all change the level by a few millimetres a week. Mark a minimum level on the glass and top up before the pump starts to draw air. A line that is allowed to swing widely is harder to keep looking natural.",
      ),
      pt.h2("Common questions"),
      pt.h3("How high should the waterline be?"),
      pt.p(
        "High enough to cover the filter intake and give the water volume stability, low enough to leave the bank cap above water. Mark it before the hardscape is fixed.",
      ),
      pt.h3("Can I hide the filter completely?"),
      pt.p(
        "You can hide it visually, but not functionally. Leave access for cleaning and make sure flow is not blocked by the bank.",
      ),
      pt.h3("Why does the bank keep collapsing?"),
      pt.p(
        "Usually because it is built from soil alone or the slope is too steep. Use a rock core in mesh bags, a coarse cap and a gentler angle.",
      ),
      pt.h3("Do I need a lid?"),
      pt.p(
        "A partial lid reduces evaporation and helps humidity, but it also reduces airflow. Use a vented lid and watch the condensation, not just the water level.",
      ),
      pt.h2("The next useful step"),
      pt.pLinks([
        "Read the ",
        { text: "paludarium land-area guide", href: "/guides/paludarium-land-area" },
        " for the bank core, then plan the layout in the ",
        { text: "scape planner", href: "/scapes/planner" },
        " before you fix the hardscape.",
      ]),
    ],
  }),

  article({
    id: "low-light-terrarium-plants",
    title: "Low-Light Terrariums: What Grows Without a Grow Light",
    summary:
      "Low-light terrariums have limits. Measure the light you actually have, choose plants that tolerate it, and know when a small lamp is the honest answer.",
    category: "indoor-greenery",
    tags: ["low-light", "houseplants", "indoor-greenery"],
    reading: 5,
    difficulty: "beginner",
    status: "published",
    plants: ["asplenium-nidus", "hypnum-cupressiforme", "nephrolepis-exaltata"],
    guides: ["choose-plants", "maintain-terrarium", "humidity-without-mould"],
    articles: ["ferns-for-humid-spaces", "moss-growth-and-care", "how-often-to-water-a-terrarium"],
    sources: ["wsu-houseplants", "rhs-plant-selector", "grower-observation"],
    content: [
      pt.p(
        "Low light is the most abused phrase in houseplant retail. A label that says low light often means “tolerates a few weeks in a dim shop”, not “will grow in a dark apartment”. A terrarium adds glass, a lid and a shelf, which can make the real light even lower than it looks.",
      ),
      pt.p(
        "A practical approach is to measure the light you have, choose plants that can live with it and accept that some designs need a small lamp. A terrarium that is set up for the light it actually receives is easier than one that is constantly moved around looking for a brighter spot.",
      ),
      pt.h2("What low light really means"),
      pt.p(
        "Light is not a yes-or-no condition. A north-facing window, a shelf two metres from a window and a bright bathroom are different habitats. A plant that survives in one may stall in another, even though both are called low light.",
      ),
      pt.p(
        "The useful distinction is between bright indirect light, medium indirect light and deep shade. Most terrarium plants want the first or second. Very few grow well in the third, and moss is not a magic exception.",
      ),
      pt.diagram(
        "light-falloff",
        "Light falls away fast with distance",
        "A plant one metre from a window receives a fraction of the light at the glass. The back of a shelf is a different habitat from the front.",
      ),
      pt.h2("Measuring with a phone"),
      pt.p(
        "A phone light-meter app is not a laboratory instrument, but it is better than guessing. Use a diffuser or a piece of white paper over the sensor and compare the same spot at the same time of day. What matters is the relative difference between the window, the shelf and the back of the room.",
      ),
      pt.p(
        "Take a reading at plant height, not at the ceiling. Glass, blinds and the container itself reduce light. A terrarium on a shelf may receive half the light of the spot next to it.",
      ),
      pt.h2("Window direction and distance"),
      pt.p(
        "In the northern hemisphere, a south-facing window gives the most light, north the least, and east/west somewhere in between. The difference between a windowsill and two metres into the room can be larger than the difference between one window and another.",
      ),
      pt.p(
        "A white wall or a mirror can bounce light into a dim corner, but it will not turn deep shade into a rainforest. If the corner is genuinely dark, a lamp is the reliable answer.",
      ),
      pt.h2("Plants that actually tolerate shade"),
      pt.p(
        "Bird's nest fern, small Asplenium species, many mosses and some hardy ferns are the safest low-light group. They grow slowly, which suits a small container, but they still need enough light to photosynthesise. Slow growth is not the same as no growth.",
      ),
      pt.p(
        "Fittonia, Peperomia and Ficus pumila can survive lower light, but they often become leggy or pale. Use them as accents rather than the main plant in a dark room.",
      ),
      pt.h2("Plants that will not"),
      pt.ul([
        "Succulents and most cacti: they need strong light and dry air.",
        "Carnivorous bog plants: they need strong light and mineral-free water.",
        "Fast tropical vines: they stretch and shade the scape.",
        "Highly variegated plants: white tissue has little chlorophyll and burns out in shade.",
        "Moss that needs cool, moving air: a warm dark jar is not a substitute.",
      ]),
      pt.h2("Photoperiod and lamp choice"),
      pt.p(
        "If you add a lamp, a small full-spectrum LED for 8–10 hours is enough for most low-light terrariums. A lamp that is too weak forces the plant to stretch; a lamp that is too close can scorch the leaves. Start at a moderate distance and watch the new growth.",
      ),
      pt.p(
        "Do not leave the light on all day to compensate for a dark room. Plants need a dark period, and algae use the extra light too. A consistent photoperiod is more useful than a bright burst.",
      ),
      pt.h2("A realistic plant list"),
      pt.table("Low-light starting points", [
        ["Plant", "Light", "Watch for"],
        ["Bird's nest fern", "Medium indirect", "Water in the crown"],
        ["Small Asplenium", "Medium indirect", "Dry air, scale"],
        ["Sheet moss", "Medium indirect", "Browning, loose contact"],
        ["Peperomia", "Medium indirect", "Leggy growth, stem rot"],
        ["Fittonia", "Medium indirect", "Pale leaves, stretching"],
      ]),
      pt.h2("Maintenance in low light"),
      pt.p(
        "Plants grow more slowly in low light, so they use less water. Do not water on the same schedule as a bright terrarium. Check the substrate at depth and look at the glass; a dim container can stay wet for weeks.",
      ),
      pt.p(
        "Prune more conservatively. A plant that grows slowly takes longer to recover from a hard cut. Remove only what is blocking the view or crossing another plant.",
      ),
      pt.h2("A room-by-room check"),
      pt.p(
        "A north-facing room is not uniformly dark. A spot near the window can still be medium light, while the back of the same room is deep shade. Walk the room at midday and at dusk, and compare the spot where the terrarium will sit with the brightest corner.",
      ),
      pt.p(
        "Bathrooms and kitchens are often brighter than they look because of pale surfaces and reflective tiles. Hallways and alcoves are usually darker. Do not assume a room label; check the actual spot.",
      ),
      pt.h2("What to do in winter"),
      pt.p(
        "Winter light is weaker and the day is shorter. A terrarium that grew well in summer may stall in December. Reduce watering, keep the container clean and consider a small lamp rather than moving it into direct sun.",
      ),
      pt.h2("Common mistakes"),
      pt.ul([
        "Trusting a “low light” label without measuring the spot.",
        "Putting a shade-tolerant plant in deep shade and expecting growth.",
        "Leaving a lamp on all day to compensate for a dark room.",
        "Watering on the same schedule as a bright tank.",
        "Moving the container every week to find better light.",
      ]),
      pt.h2("Reflective surfaces help, but they are not a lamp"),
      pt.p(
        "A white wall, a pale desk or a mirror can bounce some light into a dim corner. That can lift a medium spot, but it will not turn deep shade into a growing space. Use reflection as a small improvement, not as a substitute for a window or a lamp.",
      ),
      pt.h2("Common questions"),
      pt.h3("Can I grow a terrarium in a windowless room?"),
      pt.p(
        "Only with a lamp. A windowless room has no daylight, and even shade-tolerant plants need some light. A small LED on a timer is the minimum.",
      ),
      pt.h3("Is moss a low-light plant?"),
      pt.p(
        "Many mosses tolerate shade, but they still need light to grow. In deep shade they slowly thin out or turn brown. Bright, diffuse light is better than a dark shelf.",
      ),
      pt.h3("Why is my plant stretching?"),
      pt.p(
        "It is reaching for light. Move it closer to the window or add a lamp, then prune the stretched growth once the new growth is compact.",
      ),
      pt.h3("Can I use a normal desk lamp?"),
      pt.p(
        "A warm white LED can work if it is bright enough and close enough, but a full-spectrum grow light is more efficient. Avoid halogen or incandescent lamps; they produce too much heat.",
      ),
      pt.h2("The next useful step"),
      pt.pLinks([
        "Use the ",
        { text: "lighting planner", href: "/tools/lighting-planner" },
        " to match a photoperiod to the plant group, then read the ",
        { text: "fern guide", href: "/blog/ferns-for-humid-spaces" },
        " for the species that tolerate shade best.",
      ]),
    ],
  }),
  article({
    id: "desk-terrarium-setup",
    title: "Desk Terrarium Setup: Light, Weight and Humidity in an Office",
    summary:
      "An office terrarium has to survive dry air, steady warmth and weekends. Choose the container, light and maintenance routine that fit a real desk.",
    category: "indoor-greenery",
    tags: ["indoor-greenery", "beginner", "closed-terrarium"],
    reading: 5,
    difficulty: "beginner",
    status: "published",
    plants: ["fittonia-albivenis", "peperomia-caperata", "ficus-pumila"],
    guides: ["choose-container", "maintain-terrarium", "choose-plants"],
    articles: ["beginner-closed-terrarium", "how-often-to-water-a-terrarium", "plants-for-miniature-forest"],
    sources: ["wsu-houseplants", "abg-vivarium", "grower-observation"],
    content: [
      pt.p(
        "A desk terrarium looks like a small object until you fill it with wet substrate and glass. Then it becomes a weight, a humidity source and a maintenance task in a room that was not designed for plants.",
      ),
      pt.p(
        "Offices have their own climate: dry air from heating or air conditioning, steady warmth, fluorescent light, screen glow and long weekends with nobody around. A setup that works at home may fail on a desk.",
      ),
      pt.h2("The office microclimate"),
      pt.p(
        "Air conditioning removes moisture. Heating does the same in winter. The result is a room that feels comfortable to people but dry to plants. A closed or semi-open terrarium holds humidity better than an open bowl, but it also traps heat if it sits near a window.",
      ),
      pt.p(
        "Check the temperature where the terrarium will sit, not the thermostat on the wall. A spot beside a monitor, a printer or a window can be several degrees warmer than the rest of the room.",
      ),
      pt.h2("Container size and weight"),
      pt.p(
        "A 20–25 cm cube is a practical desk size. It is heavy enough to be stable but not so heavy that the desk or shelf complains. A larger tank can weigh more than 15 kg when filled; check the furniture before you commit.",
      ),
      pt.p(
        "Choose a container with a flat base and a lid you can open easily. A round bottle looks elegant but rolls, and a narrow neck makes maintenance impossible during a lunch break.",
      ),
      pt.h2("Closed or open"),
      pt.p(
        "A closed or semi-open container is easier in an office because it holds humidity and needs less watering. An open bowl dries out under air conditioning and needs attention every few days. If you travel between sites or forget weekends, a closed build is more forgiving.",
      ),
      pt.diagram(
        "desk-light",
        "A monitor is not a grow light",
        "Office light is a mix of window light, ceiling light and screen glow. Only the first two contribute useful plant light, and both fall off quickly.",
      ),
      pt.h2("Light from a window, lamp or monitor"),
      pt.p(
        "A monitor contributes almost nothing to plant growth. Ceiling light is usually too weak at desk height. A window is the best source, but the desk may be too far from it. If the spot is more than two metres from a window, add a small LED.",
      ),
      pt.p(
        "A clip-on LED or a small desk lamp with a full-spectrum bulb is enough for a 20 cm cube. Put it on a timer so the plants get a consistent photoperiod and the light is off at night.",
      ),
      pt.h2("Suitable plants"),
      pt.p(
        "Fittonia, Peperomia, small ferns, moss and Ficus pumila are the reliable office group. They tolerate indoor humidity and moderate light. Avoid succulents, carnivorous plants and anything that needs strong direct sun.",
      ),
      pt.p(
        "Choose plants that stay small. A fern that outgrows the cube in a month will be pruned constantly and never look natural. Ask for compact cultivars or use young divisions.",
      ),
      pt.h2("Watering on a work schedule"),
      pt.p(
        "Water on a day you are in the office, not on a rigid calendar. Check the substrate at depth and the condensation on the glass. A closed desk terrarium may need water every two to four weeks; an open one may need it twice a week.",
      ),
      pt.p(
        "Keep a small spray bottle and a paper towel in a drawer. A quick wipe of the glass and a check for dead leaves is enough for most weeks.",
      ),
      pt.h2("Weekends and holidays"),
      pt.p(
        "A closed terrarium can usually survive a normal weekend without attention. Longer holidays are riskier: the office may be warm, the air dry and the lights off. Move the terrarium away from a window that gets hot, water lightly before you leave and ask a colleague to check it once.",
      ),
      pt.p(
        "Do not leave an open bowl under an air-conditioning vent. It will dry out faster than you expect.",
      ),
      pt.h2("Cleaning"),
      pt.p(
        "Wipe the glass with a soft cloth and water. Avoid household cleaners, especially near the lid and the substrate. Dust on the outside is harmless; dust on the inside is a sign that the lid is open too often.",
      ),
      pt.h2("A desk setup checklist"),
      pt.ol([
        "Measure the desk depth and the weight the surface can take.",
        "Check the distance to the nearest window.",
        "Decide whether a small lamp is needed.",
        "Choose a container with a lid and a stable base.",
        "Keep a tray underneath to protect the desk.",
        "Put the light on a timer.",
      ]),
      pt.p(
        "If the desk is shared or cleaned regularly, label the terrarium and ask cleaners not to move it. A container that is moved every week never settles.",
      ),
      pt.h2("Before a holiday"),
      pt.p(
        "Water lightly, drain any standing water and move the container away from a hot window. Leave the lamp on its normal timer. A closed desk terrarium usually handles a week without attention; a longer trip needs a colleague or a wick.",
      ),
      pt.h2("Common mistakes"),
      pt.ul([
        "Relying on monitor light for plant growth.",
        "Using a heavy tank on a thin desk shelf.",
        "Leaving an open bowl under an air-conditioning vent.",
        "Overwatering before a weekend.",
        "Putting the terrarium next to a printer or a radiator.",
      ]),
      pt.h2("Shared desks and cleaning staff"),
      pt.p(
        "An office terrarium is often moved by someone else. Label the container with a small note asking cleaners not to move it, and keep the light timer where it cannot be switched off by accident. If the desk is shared, choose a container that can be moved without dismantling the scape.",
      ),
      pt.h2("A note on timers"),
      pt.p(
        "Use a timer rather than remembering to switch the lamp on. A consistent 8–10 hour photoperiod is more useful than a bright burst when someone happens to be at the desk. Set the timer once, check it after a power cut and leave it alone.",
      ),
      pt.h2("Common questions"),
      pt.h3("Can I keep a terrarium on a desk with no window?"),
      pt.p(
        "Yes, if you add a small LED. Without a lamp, the plants will stretch and decline, even if the ceiling light looks bright to you.",
      ),
      pt.h3("Will the office air conditioning kill it?"),
      pt.p(
        "Not if the container holds humidity and the plant is suited to the light. An open bowl is more vulnerable; a closed or semi-open build is safer.",
      ),
      pt.h3("How do I move it between desks?"),
      pt.p(
        "Drain any standing water, brace the hardscape, carry it upright and keep it out of direct sun during the move. A tray underneath protects the desk.",
      ),
      pt.h3("Can I use tap water?"),
      pt.p(
        "If your tap water is soft, yes. If it leaves white marks, switch to filtered or rainwater for misting. Hard water deposits are difficult to remove from glass.",
      ),
      pt.h2("The next useful step"),
      pt.pLinks([
        "Use the ",
        { text: "room planner", href: "/indoor-green-spaces/planner" },
        " to check the desk light and surface, then read the ",
        { text: "container guide", href: "/guides/choose-container" },
        " before buying a tank.",
      ]),
    ],
  }),
  article({
    id: "terrarium-vacation-care",
    title: "Going on Holiday: How to Leave a Terrarium for Two Weeks",
    summary:
      "Before a trip, the safest terrarium is usually a slightly drier one. Prepare closed and open builds differently and avoid the holiday overwatering trap.",
    category: "plant-care",
    tags: ["closed-terrarium", "humidity", "beginner"],
    reading: 5,
    difficulty: "beginner",
    status: "published",
    plants: ["hypnum-cupressiforme", "fittonia-albivenis", "ficus-pumila"],
    guides: ["maintain-terrarium", "humidity-without-mould", "troubleshoot-terrarium"],
    articles: ["how-often-to-water-a-terrarium", "preventing-mold", "beginner-closed-terrarium"],
    sources: ["wsu-houseplants", "abg-vivarium", "grower-observation"],
    content: [
      pt.p(
        "The instinct before a holiday is to water everything generously. For a terrarium, that is usually the wrong move. A closed container that is slightly dry will recover; one that is saturated for two weeks may come back sour, mouldy or full of fungus gnats.",
      ),
      pt.p(
        "The right preparation depends on the enclosure. A sealed jar, a vented tank and an open bowl lose water at different rates, and each needs a different plan.",
      ),
      pt.h2("Closed vs open"),
      pt.p(
        "A closed terrarium recycles water. If it is balanced before you leave, it can often go two weeks without attention. An open bowl loses water to the room every day and may need a wick or a slower-drying setup.",
      ),
      pt.p(
        "Do not seal an open bowl to “keep the humidity in” unless the plants are suited to a closed system. Adding a lid to a succulent bowl traps moisture and rots the plants.",
      ),
      pt.h2("Water before you leave?"),
      pt.p(
        "Check the substrate at depth. If it is moist, do not water. If it is dry, water lightly at the edges and let it soak in. The point is a substrate that is moist but not dripping, not a flooded reservoir.",
      ),
      pt.p(
        "For a closed terrarium, a small amount of water can last for weeks. For an open one, water thoroughly a day before you leave, then let the surface drain. Do not leave standing water in the saucer.",
      ),
      pt.diagram(
        "wicking",
        "A wick moves water slowly, not a flood",
        "A cotton wick can lift water from a reservoir into the substrate over days. It is a buffer for a short trip, not a permanent watering system.",
      ),
      pt.h2("Wicking setups"),
      pt.p(
        "A cotton wick can connect a small water reservoir to the substrate. It works best in an open or semi-open container, where the substrate is losing water to the room. In a closed jar, a wick can overwater the mix because there is nowhere for the excess to go.",
      ),
      pt.p(
        "Test the wick for a few days before the trip. If the substrate becomes soggy, shorten the wick or remove it. A wick is a buffer, not a automatic watering system.",
      ),
      pt.h2("Temperature and light"),
      pt.p(
        "Move the terrarium away from a window that gets hot in the afternoon. A closed glass container in direct sun can overheat within an hour, even in winter. Keep it in bright, diffuse light and away from radiators.",
      ),
      pt.p(
        "If you use a lamp, put it on a timer. Leaving it on continuously for two weeks wastes energy and encourages algae; leaving it off for two weeks starves the plants.",
      ),
      pt.h2("Pests while away"),
      pt.p(
        "Fungus gnats and spider mites can build up while nobody is checking. Inspect the leaf undersides and the substrate surface before you leave. A sticky trap is a useful early warning, but it is not a treatment.",
      ),
      pt.p(
        "Remove dead leaves and any fruit flies or food waste near the container. A clean surface gives pests less to work with.",
      ),
      pt.h2("What not to do"),
      pt.ul([
        "Do not flood the container to “last longer”.",
        "Do not seal an open succulent bowl.",
        "Do not put the terrarium in direct sun for extra light.",
        "Do not leave a lamp on 24 hours a day.",
        "Do not add fertiliser before a trip.",
        "Do not leave standing water in a saucer.",
      ]),
      pt.h2("A pre-trip checklist"),
      pt.ol([
        "Check the substrate at depth and water only if dry.",
        "Drain any standing water from the reservoir or saucer.",
        "Remove dead leaves and visible mould.",
        "Move the container away from direct sun and heat.",
        "Set the lamp timer to the normal photoperiod.",
        "Ask someone to check it once if the trip is longer than two weeks.",
      ]),
      pt.h2("Returning home"),
      pt.p(
        "Open the lid and smell the air before watering. A sour smell means the base went anaerobic; a musty smell may be surface mould. Check the glass and the substrate, then water only if the mix is dry.",
      ),
      pt.p(
        "Remove any dead leaves and trim browned growth. Do not fertilise a stressed plant; wait until it shows new growth.",
      ),
      pt.h2("A two-week plan for a closed jar"),
      pt.p(
        "Check the substrate a week before you leave. If it is moist, do nothing. If it is dry, water lightly at the edges and let it settle. Move the jar away from direct sun, set the lamp timer and leave the lid as it is. A balanced closed jar usually needs no intervention.",
      ),
      pt.h2("A two-week plan for an open bowl"),
      pt.p(
        "Water thoroughly the day before you leave and let the surface drain. Add a wick from a small reservoir if the room is dry, and test it for a few days first. Move the bowl away from heating and air conditioning. An open bowl is more vulnerable, so a shorter trip is safer.",
      ),
      pt.h2("Common mistakes"),
      pt.ul([
        "Flooding the container so it “lasts longer”.",
        "Sealing an open succulent bowl.",
        "Leaving the lamp on continuously.",
        "Placing the container in direct sun for extra light.",
        "Forgetting to drain the saucer.",
      ]),
      pt.h2("A note on humidity"),
      pt.p(
        "A closed terrarium can hold too much humidity as well as too little. If the glass is running with water before you leave, vent it and reduce the substrate moisture. A container that is already saturated will not improve while you are away.",
      ),
      pt.h2("A note on plant choice"),
      pt.p(
        "Some plants travel better than others. Moss, ferns and Ficus pumila tolerate a closed container for two weeks; Fittonia and Peperomia are less forgiving if the substrate swings. If you are planning a trip, choose the plants before the holiday, not after the first collapse.",
      ),
      pt.h2("Returning to a dry jar"),
      pt.p(
        "If the substrate is dry and the moss is crisp, water slowly at the edges and close the lid for a day. Do not flood the container to catch up. A dry terrarium recovers gradually; a flooded one may not recover at all.",
      ),
      pt.h2("Common questions"),
      pt.h3("Can a terrarium survive two weeks without water?"),
      pt.p(
        "A closed, balanced terrarium often can. An open bowl may not, depending on the room. Check the enclosure and the plant group before assuming.",
      ),
      pt.h3("Should I move it to a darker room?"),
      pt.p(
        "A darker room slows water loss but also slows growth. Move it away from direct sun and heat, but keep the normal light if possible.",
      ),
      pt.h3("Can I use a house-sitter?"),
      pt.p(
        "Yes, but leave written instructions. Overwatering by a helpful friend is a common cause of post-holiday rot.",
      ),
      pt.h3("Why does it smell when I come back?"),
      pt.p(
        "The substrate may have stayed wet with no air exchange. Open the lid, drain the reservoir and inspect the lower layer before watering again.",
      ),
      pt.h2("The next useful step"),
      pt.pLinks([
        "If the container is wet when you return, read the ",
        { text: "sour smell guide", href: "/blog/sour-smell-terrarium" },
        ". For a normal routine, use the ",
        { text: "maintenance planner", href: "/tools/maintenance-planner" },
        ".",
      ]),
    ],
  }),
  article({
    id: "moving-terrarium",
    title: "Moving House With a Terrarium: Packing and Recovery",
    summary:
      "Moving a terrarium is a weight and water problem. Drain, brace, transport upright and give the plants two weeks to recover before you judge the damage.",
    category: "plant-care",
    tags: ["closed-terrarium", "drainage", "beginner"],
    reading: 5,
    difficulty: "beginner",
    status: "published",
    plants: ["ficus-pumila", "fittonia-albivenis", "peperomia-caperata"],
    guides: ["maintain-terrarium", "drainage-layer", "troubleshoot-terrarium"],
    articles: ["drainage-and-substrate", "how-often-to-water-a-terrarium", "beginner-closed-terrarium"],
    sources: ["abg-vivarium", "grower-observation"],
    content: [
      pt.p(
        "A terrarium is one of the worst things to move. It is heavy, fragile, full of water and full of loose parts. A scape that looks stable on a shelf can collapse in the car before the first corner.",
      ),
      pt.p(
        "The good news is that most moves fail for predictable reasons: too much water, no bracing, the wrong orientation and a rushed unpacking. Fix those and the plants have a good chance.",
      ),
      pt.h2("Before the move"),
      pt.p(
        "Stop watering a week before the move. Let the substrate dry slightly so the mix is less likely to slosh. Remove dead leaves and any loose moss; they will end up in the wrong place otherwise.",
      ),
      pt.p(
        "Take a photograph of the scape before you touch it. You will want the reference when you unpack, and it helps you see whether a plant or stone has shifted.",
      ),
      pt.diagram(
        "packing",
        "Drain, brace, keep upright",
        "A full terrarium is heavy and top-heavy. Drain the reservoir, brace the hardscape, pack the gaps and keep the box upright in the car.",
      ),
      pt.h2("Draining and bagging"),
      pt.p(
        "Drain the reservoir if there is an access point. If not, tilt the container carefully and use a paper towel wick to pull water out. Bag the container in a clean plastic bag or wrap the top with cling film to keep the substrate from spilling.",
      ),
      pt.p(
        "Do not seal a wet container completely for days. A short move is fine; a long trip in a sealed bag can encourage mould. Leave a small vent or open the bag at the other end.",
      ),
      pt.h2("Bracing hardscape"),
      pt.p(
        "Wedges of foam, cardboard or bubble wrap can hold stones and wood in place. Pack them against the glass, not against the plants. The goal is to stop movement, not to compress the scape.",
      ),
      pt.p(
        "For a tall piece of wood, tie it to the container or brace it from two sides. A single wedge can rotate and push the plant into the glass.",
      ),
      pt.h2("Boxing and orientation"),
      pt.p(
        "Use a sturdy box with 5 cm of padding on every side. Put the container upright in the box and fill the gaps with paper or foam. Mark the top with arrows and write “this side up” on two sides.",
      ),
      pt.p(
        "Do not lay the terrarium on its side, even for a short trip. Water moves into the substrate, the scape shifts and the glass gets scratched.",
      ),
      pt.h2("Car transport"),
      pt.p(
        "Put the box on the floor behind a seat or in the boot, wedged so it cannot slide. Avoid the passenger seat, where a sudden stop can throw it forward. Keep the car cool and out of direct sun.",
      ),
      pt.p(
        "If the trip is long, check the box at stops. A container that has shifted can be re-centred before it tips.",
      ),
      pt.h2("Unpacking"),
      pt.p(
        "Unpack at the destination before you unpack anything else. Put the terrarium in its final position, remove the bracing and check the glass for cracks. Look at the photograph and compare the scape.",
      ),
      pt.p(
        "Do not water immediately. The substrate may still be wet from the move. Check it at depth and wait a day before deciding.",
      ),
      pt.h2("Two-week recovery"),
      pt.p(
        "Expect some leaf loss and a little wilting. The plants have been shaken, moved and exposed to different light. Keep the container in bright, diffuse light, vent it and avoid fertiliser.",
      ),
      pt.p(
        "New growth is the sign that the roots are working. If the plants continue to decline after two weeks, check the substrate and the drainage layer. A move can expose a problem that was already there.",
      ),
      pt.h2("When to rebuild"),
      pt.p(
        "Rebuild if the hardscape has collapsed, the substrate is sour or the glass is cracked. A move is a good time to replace an old mix, but only after the plants have settled. Do not rebuild a healthy scape just because one stone moved.",
      ),
      pt.h2("A packing list"),
      pt.ul([
        "A sturdy box with 5 cm of padding.",
        "Bubble wrap or foam wedges for the hardscape.",
        "Cling film or a clean bag for the top.",
        "Tape and a marker for “this side up”.",
        "A tray or towel for the car seat or boot.",
        "A photograph of the scape before you start.",
      ]),
      pt.h2("What to do with a large tank"),
      pt.p(
        "A large tank may need two people and a furniture dolly. Drain as much water as possible, remove loose hardscape, and brace the remaining structure. Do not lift a full tank by the rim; support the base.",
      ),
      pt.p(
        "If the tank is too heavy to move safely, consider rebuilding it at the destination. The plants and hardscape can travel in damp bags, and the glass can be moved separately.",
      ),
      pt.h2("Common mistakes"),
      pt.ul([
        "Moving a full reservoir.",
        "Laying the terrarium on its side.",
        "Skipping the hardscape bracing.",
        "Putting the box on a passenger seat.",
        "Unpacking the plants before the container is stable.",
      ]),
      pt.h2("A note on glass"),
      pt.p(
        "Inspect the glass before and after the move. A chipped rim can crack once the container is full of wet substrate. If the container is chipped, move the plants and hardscape separately and replace the glass rather than risking a break in the car.",
      ),
      pt.h2("A note on timing"),
      pt.p(
        "Move the terrarium early in the day, not at the end of a long packing session. You will be tired, the car will be full and the container will be the last thing you want to handle. Put it in the car before the furniture, and unpack it before the boxes.",
      ),
      pt.h2("Label the box"),
      pt.p(
        "Write “living plants — keep upright” on two sides of the box, not just the top. Removal companies and helpers stack boxes by the label they can see. A clear label is more useful than a fragile sticker.",
      ),
      pt.h2("Common questions"),
      pt.h3("Can I move a terrarium full of water?"),
      pt.p(
        "It is possible for a short trip, but it is risky. Drain what you can, wrap the top and keep it upright. A full reservoir is heavy and can slosh into the substrate.",
      ),
      pt.h3("How do I stop the substrate from spilling?"),
      pt.p(
        "Wrap the top with cling film or a clean bag and secure it with tape. Leave a small vent if the trip is long.",
      ),
      pt.h3("Will the plants die from the move?"),
      pt.p(
        "Most survive if the root ball stays intact and the container stays upright. Leaf loss is common; new growth usually appears within a month.",
      ),
      pt.h3("Should I repot after moving?"),
      pt.p(
        "Not unless the substrate is sour or the pot is broken. Repotting adds stress on top of the move. Wait until the plants have settled.",
      ),
      pt.h2("The next useful step"),
      pt.pLinks([
        "If the scape collapses, read the ",
        { text: "drainage guide", href: "/guides/drainage-layer" },
        " before rebuilding. For a normal maintenance routine after the move, use the ",
        { text: "maintenance planner", href: "/tools/maintenance-planner" },
        ".",
      ]),
    ],
  }),
  article({
    id: "pet-safe-terrarium-plants",
    title: "Pet-Safe Terrariums: Choosing Plants When Cats and Dogs Live Indoors",
    summary:
      "No plant list replaces a vet. Build a pet-safe terrarium by checking species, controlling access and choosing enclosed or raised displays that cats ignore.",
    category: "indoor-greenery",
    tags: ["houseplants", "indoor-greenery", "beginner"],
    reading: 5,
    difficulty: "beginner",
    status: "published",
    plants: ["fittonia-albivenis", "peperomia-caperata", "nephrolepis-exaltata"],
    guides: ["choose-plants", "humidity-without-mould", "troubleshoot-terrarium"],
    articles: ["preventing-mold", "root-rot-vs-underwatering", "ferns-for-humid-spaces"],
    sources: ["aspca-toxic-plants", "wsu-houseplants", "grower-observation"],
    content: [
      pt.p(
        "“Pet-safe” is a promise no plant list can fully keep. Toxicity depends on the species, the cultivar, the part eaten, the amount and the animal. A plant that is safe for a rabbit may not be safe for a cat, and a plant that is not on a toxic list is not automatically proven safe.",
      ),
      pt.p(
        "The practical goal is risk reduction, not a guarantee. Choose species with better evidence, control access and design the display so a pet cannot treat it as a salad bar.",
      ),
      pt.h2("What pet-safe can and cannot mean"),
      pt.p(
        "A plant can be mechanically safe (no sharp edges, no spines) and chemically safe (not known to be toxic) at the same time. A terrarium adds glass, a lid and a substrate, which changes the risk: a cat can knock it over, a dog can eat the plants, and a pet can drink the water.",
      ),
      pt.p(
        "Use a reliable source such as the ASPCA toxic and non-toxic plant database for the exact species. Absence from the list is not proof of safety; it may mean the plant has not been evaluated.",
      ),
      pt.h2("Risk by access, not just species"),
      pt.p(
        "A toxic plant on a high shelf is lower risk than a safe plant in a bowl on the floor. The first question is not “is this plant safe?” but “can the pet reach it?”.",
      ),
      pt.p(
        "Cats can jump to surprising heights and squeeze through gaps. Dogs can knock over a table. A closed, heavy container on a stable surface is safer than an open bowl at nose height.",
      ),
      pt.h2("Closed vs open"),
      pt.p(
        "A closed terrarium with a secure lid keeps pets out of the plants and the substrate. An open bowl invites investigation, digging and drinking. If you have a persistent cat, a closed display is the practical choice.",
      ),
      pt.p(
        "A lid also reduces the chance of a pet eating fallen leaves or drinking water from the drainage layer. It does not make the plants safe if the pet can open the lid, so choose a container with a latch or a heavy cover.",
      ),
      pt.diagram(
        "pet-barrier",
        "Access is the real safety feature",
        "A high shelf, a secure lid and no trailing leaves do more than a list of “safe” plants. Cats can reach more than the label suggests.",
      ),
      pt.h2("Barrier and placement"),
      pt.p(
        "Put the terrarium on a shelf that is stable and high enough to be out of reach, but not so high that it is difficult to maintain. Keep trailing plants trimmed so they do not dangle within paw reach. Avoid placing it next to a chair or a counter that a cat can use as a step.",
      ),
      pt.p(
        "For dogs, a closed cabinet or a raised shelf is safer than a floor display. For cats, a lid and a stable base matter more than height alone.",
      ),
      pt.h2("A shortlist with sources"),
      pt.p(
        "The following plants are commonly grown in terrariums and are often listed as non-toxic, but verify each species and cultivar against a current source before relying on it:",
      ),
      pt.ul([
        "Fittonia albivenis: often listed as non-toxic; check the current ASPCA entry.",
        "Peperomia caperata: some Peperomia are listed as non-toxic; verify the species.",
        "Nephrolepis exaltata: Boston fern is often listed as non-toxic to cats and dogs.",
        "Most true ferns: species varies; check before using.",
        "Moss: mechanically safe, but not a food; keep it out of reach.",
      ]),
      pt.p(
        "Avoid plants with known toxicity for the household pet, such as many Begonia, Ficus and Philodendron species, unless the display is completely inaccessible. A closed lid is not a guarantee if the pet can knock the container over.",
      ),
      pt.h2("What to do if chewed"),
      pt.p(
        "Remove the plant from reach, rinse the mouth if safe to do so and note what was eaten. Call a vet or a pet poison helpline if the animal shows vomiting, drooling, tremors, lethargy or breathing difficulty. Do not wait for symptoms if a known toxic plant was eaten.",
      ),
      pt.p(
        "Keep the plant label or a photo of the plant. Identification helps the vet decide what to do.",
      ),
      pt.h2("A vet-first policy"),
      pt.p(
        "This article is not veterinary advice. Toxicity data changes, cultivars vary and individual animals react differently. If you are unsure, ask a vet before bringing a plant into a home with pets.",
      ),
      pt.h2("A room-by-room risk check"),
      pt.p(
        "Walk the room from the pet's point of view. Can a cat reach the shelf from a chair? Can a dog knock the table? Is there a trailing leaf within paw reach? Is the lid heavy enough to stay on if the container is nudged?",
      ),
      pt.p(
        "A high shelf is not automatically safe if there is a route to it. A closed cabinet is safer than an open shelf, but it still needs ventilation for the plants. Balance access control with the light and airflow the terrarium needs.",
      ),
      pt.h2("Common mistakes"),
      pt.ul([
        "Assuming a plant is safe because it is not on a toxic list.",
        "Putting an open bowl at floor level.",
        "Leaving trailing plants within reach.",
        "Using a loose lid that a cat can lift.",
        "Keeping fertiliser or charcoal in an open bag.",
      ]),
      pt.h2("A note on substrate and water"),
      pt.p(
        "Pets are often more interested in the substrate and the water than the leaves. A cat may dig in the mix, and a dog may drink from the drainage layer. A closed lid and a stable container reduce both risks; an open bowl does not.",
      ),
      pt.h2("Closed vs open for dogs"),
      pt.p(
        "A closed lid protects the plants from a curious dog, but a large dog can still knock the container off a table. Put the terrarium on a stable surface that is too high to reach and too heavy to tip. For a dog that chews, a closed cabinet is safer than an open shelf.",
      ),
      pt.h2("Common questions"),
      pt.h3("Are closed terrariums safe around cats?"),
      pt.p(
        "Safer than open bowls, but not risk-free. A cat can knock a container over or open a loose lid. Use a stable, heavy container and keep it out of reach.",
      ),
      pt.h3("Is moss safe for pets?"),
      pt.p(
        "Moss is not known to be toxic, but it is not food. A pet that eats a large amount may vomit or have digestive upset. Keep the display closed.",
      ),
      pt.h3("What about fertilizer or charcoal?"),
      pt.p(
        "Both can be harmful if eaten. Keep the substrate and any amendments out of reach, and do not leave open bags where a pet can get into them.",
      ),
      pt.h3("Can I use a pet-safe plant list from social media?"),
      pt.p(
        "Treat it as a starting point, not a source. Verify each species with a veterinary or botanical reference, and remember that a list cannot cover every animal.",
      ),
      pt.h2("The next useful step"),
      pt.pLinks([
        "Check the ",
        { text: "editorial policy", href: "/editorial-policy" },
        " for how plant records are sourced, then use the ",
        { text: "plant compatibility checker", href: "/tools/plant-compatibility" },
        " to build a list before you buy.",
      ]),
    ],
  }),

  article({
    id: "springtails-vs-isopods",
    title: "Springtails vs Isopods: Which Cleanup Crew Does What?",
    summary:
      "Springtails and isopods do different jobs. Compare diet, moisture needs, space and population balance before adding a cleanup crew to a terrarium.",
    category: "ecology-and-science",
    tags: ["bioactive", "pests", "substrate"],
    reading: 5,
    difficulty: "intermediate",
    status: "published",
    guides: ["cleanup-crew", "humidity-without-mould", "troubleshoot-terrarium"],
    articles: ["preventing-mold", "drainage-and-substrate", "bioactive-vs-sterile-terrarium"],
    sources: ["abg-vivarium", "grower-observation"],
    content: [
      pt.p(
        "A cleanup crew is not a self-cleaning button. Springtails and isopods process different kinds of waste, need different amounts of space and fail in different ways. Treating them as interchangeable is why some bioactive terrariums end up with a population boom and others with nothing visible after a month.",
      ),
      pt.h2("What each group eats"),
      pt.p(
        "Springtails are small, wingless arthropods that graze fine mould, algae, fungal hyphae and detritus. They are the cleanup crew for the surface and the top centimetre of substrate. Isopods are larger crustaceans that process leaf litter, wood and bigger pieces of dead plant material. They are the shredders, not the micro-cleaners.",
      ),
      pt.diagram(
        "food-web",
        "Different jobs, same direction",
        "Springtails work on fine mould and detritus. Isopods process larger leaf litter. Neither replaces the conditions that keep the substrate aerobic.",
      ),
      pt.p(
        "Microfauna — bacteria, fungi and tiny nematodes — do the part you cannot see. A healthy substrate is a community, not a bag of bugs. Adding a crew to a sterile, waterlogged mix does not create that community.",
      ),
      pt.h2("Moisture and space"),
      pt.p(
        "Springtails need constant moisture. They can survive in a closed terrarium, but they die quickly if the substrate dries. Isopods need a damp retreat and some airflow; a sealed, saturated jar is not a good home. Most isopods also need more floor space than a small bottle provides.",
      ),
      pt.p(
        "A 30 cm cube can support a small colony of a dwarf isopod species. A narrow bottle cannot. If the container is small, springtails are the more realistic addition; if it is large and well ventilated, both can work.",
      ),
      pt.h2("Starting a culture"),
      pt.p(
        "Add springtails first and give them two weeks to establish. Place the culture near the dampest part of the substrate, not on dry moss. Do not add a large culture to a new, rich mix; the population may boom and then crash.",
      ),
      pt.p(
        "Add isopods only after leaf litter is breaking down and the substrate has settled. Start with a small group and provide a damp retreat under a piece of cork or wood. A population that is visible in daylight is often hungry or overcrowded.",
      ),
      pt.h2("Population balance"),
      pt.p(
        "A healthy crew is visible but not overwhelming. Springtails appear when you mist or lift a leaf; isopods hide under litter and come out at night. If isopods swarm the surface in daylight, they need food, space or drier conditions.",
      ),
      pt.p(
        "Population booms are usually a sign of excess organic matter. A crash is usually a sign of dryness, heat or a sour substrate. Check the conditions before adding more animals.",
      ),
      pt.h2("Mould blooms after introduction"),
      pt.p(
        "A new cleanup crew often arrives with a flush of mould. The animals disturb the substrate, the organic matter is fresh and the humidity is high. A small bloom is normal; a spreading mat means the substrate is too wet or the crew is too small for the load.",
      ),
      pt.p(
        "Remove the visible mould, vent the container and reduce the organic matter. Do not add more animals to a wet, airless base; they will not fix it.",
      ),
      pt.h2("What a crew cannot fix"),
      pt.ul([
        "A waterlogged, sour substrate.",
        "A blocked drainage layer.",
        "A sealed container with no air exchange.",
        "A mix that is mostly fine compost.",
        "A mould bloom caused by overfeeding.",
      ]),
      pt.h2("Isopods that suit terrariums"),
      pt.p(
        "Dwarf species are the safest choice for a planted terrarium. Larger species can browse soft stems when leaf litter runs out. Avoid isopods that need a dry surface or a lot of space, and do not mix species without knowing their requirements.",
      ),
      pt.p(
        "If you keep isopods, provide a damp retreat, a dry retreat and a supply of leaf litter. A single damp corner is not enough for a colony.",
      ),
      pt.h2("When to skip the crew"),
      pt.p(
        "Skip the crew if the container is small, the substrate is new and wet, or the plants are already stressed. Fix the environment first. A cleanup crew is a support for a functioning system, not a rescue team.",
      ),
      pt.h2("A simple introduction plan"),
      pt.p(
        "Add springtails first and wait two weeks. Add a small group near the dampest part of the substrate, not on dry moss. Keep the lid vented and do not feed for the first week. If the population is visible and active after two weeks, the conditions are close.",
      ),
      pt.p(
        "Add isopods only when leaf litter is breaking down. Provide a damp retreat under cork or wood and a dry retreat nearby. Start with a small group; a large release in a new tank often crashes.",
      ),
      pt.h2("Population crashes"),
      pt.p(
        "A crash is usually a moisture or temperature problem. Springtails disappear when the substrate dries; isopods disappear when the retreat dries or the substrate goes sour. Check the base before restocking.",
      ),
      pt.p(
        "Do not add more animals to a crashing culture. Fix the moisture, airflow and organic matter first, then reintroduce a small group.",
      ),
      pt.h2("Common mistakes"),
      pt.ul([
        "Adding a crew to a waterlogged or sour substrate.",
        "Releasing a large culture into a new, rich mix.",
        "Keeping isopods in a small sealed jar.",
        "Feeding vegetables that mould before they are eaten.",
        "Expecting the crew to replace drainage and watering discipline.",
      ]),
      pt.h2("A note on springtail species"),
      pt.p(
        "Most temperate springtails sold for terrariums are small and white or grey. Tropical species can be more colourful but need warmer, more stable conditions. Start with a temperate culture unless the container is consistently warm.",
      ),
      pt.h2("A note on feeding"),
      pt.p(
        "A new colony does not need feeding. The substrate and leaf litter are the food. If you add a piece of vegetable, remove what is left after two days. Uneaten food moulds and attracts fungus gnats, which is the opposite of what a cleanup crew is for.",
      ),
      pt.h2("Common questions"),
      pt.h3("Will springtails eat mould?"),
      pt.p(
        "They graze surface mould and fine detritus, but they do not fix the moisture or organic load that produced it. A large bloom needs a change in conditions, not more animals.",
      ),
      pt.h3("Can I keep isopods and springtails together?"),
      pt.p(
        "Yes, and they do different jobs. Start with springtails, then add a small isopod colony once leaf litter is established.",
      ),
      pt.h3("How often should I feed them?"),
      pt.p(
        "Rarely, if at all. Leaf litter and dead plant material are the diet. A small piece of vegetable matter once a week is plenty in a new colony; remove anything uneaten.",
      ),
      pt.h3("Do I need a cleanup crew in a closed terrarium?"),
      pt.p(
        "Not necessarily. A small, stable closed terrarium can be maintained by hand. A crew helps in a larger bioactive build with leaf litter and a deep substrate.",
      ),
      pt.h2("The next useful step"),
      pt.pLinks([
        "Read the ",
        { text: "cleanup crew guide", href: "/guides/cleanup-crew" },
        " for introduction and feeding, then compare the two systems in the ",
        { text: "bioactive vs sterile article", href: "/blog/bioactive-vs-sterile-terrarium" },
        ".",
      ]),
    ],
  }),
  article({
    id: "bioactive-vs-sterile-terrarium",
    title: "Bioactive vs Sterile Terrariums: The Real Trade-Offs",
    summary:
      "Bioactive terrariums are not automatically better. Compare stability, pests, smell and maintenance against a clean sterile build before you commit.",
    category: "ecology-and-science",
    tags: ["bioactive", "substrate", "mould"],
    reading: 5,
    difficulty: "intermediate",
    status: "published",
    guides: ["cleanup-crew", "humidity-without-mould", "maintain-terrarium"],
    articles: ["preventing-mold", "springtails-vs-isopods", "drainage-and-substrate"],
    sources: ["abg-vivarium", "grower-observation"],
    content: [
      pt.p(
        "Bioactive is a design philosophy, not a quality label. It means the terrarium contains a living substrate, microfauna and a cycle of waste processing. A sterile terrarium is cleaned by hand and has fewer moving parts. Both can work; they fail in different ways.",
      ),
      pt.p(
        "The useful question is not which is more natural. It is which one you can maintain in your container, with your light, humidity and free time.",
      ),
      pt.h2("What bioactive means"),
      pt.p(
        "A bioactive terrarium has a substrate that supports bacteria, fungi and microfauna, plus leaf litter and a cleanup crew. The animals process waste, the plants use the nutrients and the substrate is meant to mature rather than be replaced every few months.",
      ),
      pt.p(
        "It is not a no-maintenance system. You still remove dead leaves, check drainage, prune plants and monitor the population. What separates them is that the waste is processed inside the container rather than removed by you.",
      ),
      pt.diagram(
        "bioactive-vs-sterile",
        "Bioactive is not automatically better",
        "A living substrate can process waste and support a cleanup crew. A sterile build is easier to inspect and has fewer pests. The right choice depends on the container and the keeper.",
      ),
      pt.h2("The living substrate"),
      pt.p(
        "A bioactive mix needs structure: bark, pumice, coir, sphagnum and leaf litter. It also needs depth, because the microfauna and roots both use the lower layer. A shallow dish with a thin layer of compost is not a bioactive system.",
      ),
      pt.p(
        "The substrate should be moist but not saturated. Anaerobic conditions kill the microfauna and produce the sour smell that bioactive builds are supposed to avoid.",
      ),
      pt.h2("Stability and smell"),
      pt.p(
        "A mature bioactive system can be very stable. The microfauna process waste, the plants take up nutrients and the substrate develops a crumb structure. The smell is earthy when it is working and sour when it is not.",
      ),
      pt.p(
        "A sterile system is easier to inspect. You can see the substrate, replace it and know exactly what is in the container. It may need more frequent cleaning, but it is less likely to develop a hidden population problem.",
      ),
      pt.h2("Pest and mould risk"),
      pt.p(
        "Bioactive systems can support fungus gnats, springtails, isopods and other organisms. Some are beneficial; some are pests. A sterile system has fewer places for pests to hide, but it is not immune, especially if new plants are not quarantined.",
      ),
      pt.p(
        "Mould is a moisture and organic-matter issue in both systems. A cleanup crew can slow a bloom, but it cannot fix a wet, airless substrate.",
      ),
      pt.h2("Maintenance"),
      pt.table("Two maintenance profiles", [
        ["Task", "Bioactive", "Sterile"],
        ["Watering", "Check substrate and humidity", "Check substrate more often"],
        ["Cleaning", "Remove excess waste, monitor crew", "Remove dead leaves and clean glass"],
        ["Substrate", "Refresh every few years", "Replace more often if compacted"],
        ["Pests", "Monitor population and mould", "Inspect new plants and surfaces"],
      ]),
      pt.h2("When bioactive is wrong"),
      pt.p(
        "Bioactive is a poor fit for a small sealed jar, a shallow moss dish or a container with no drainage. It is also wrong for a keeper who wants a clean, minimal display and does not want to manage animals.",
      ),
      pt.p(
        "Do not add a cleanup crew to rescue a waterlogged or sour substrate. The animals will die and the problem will get worse.",
      ),
      pt.h2("Converting a sterile build"),
      pt.p(
        "You can convert a sterile terrarium, but do it slowly. Add leaf litter, wait for the fungal community to establish, then add springtails. Keep the drainage layer working and do not seal the container.",
      ),
      pt.p(
        "Do not add isopods until the substrate has settled and there is a reliable food source. A new conversion is not a finished ecosystem.",
      ),
      pt.h2("A decision table"),
      pt.table("Choose by situation", [
        ["Situation", "Better choice", "Why"],
        ["Small sealed jar", "Sterile", "Limited space and airflow"],
        ["Large front-opening tank", "Bioactive", "Room for a crew and leaf litter"],
        ["Low-maintenance display", "Sterile", "Fewer moving parts"],
        ["Long-term planted scape", "Bioactive", "Waste processing and stable substrate"],
        ["First terrarium", "Sterile or simple", "Easier to learn the basics"],
      ]),
      pt.h2("How to start a bioactive build"),
      pt.p(
        "Start with a drainage layer, a mesh separation and a deep, structured substrate. Add leaf litter and a small amount of moss. Wait for the fungal community to establish before adding animals. A new bioactive tank is not a finished ecosystem.",
      ),
      pt.p(
        "Add springtails first, then isopods if the container has space. Keep the lid vented and monitor the moisture. Do not seal a wet, fresh substrate and call it bioactive.",
      ),
      pt.h2("The first three months"),
      pt.p(
        "Expect a flush of mould, a population boom and a period of adjustment. The substrate is settling, the plants are rooting and the microfauna are finding their food. Remove excess waste, vent the container and avoid adding more animals until the system stabilises.",
      ),
      pt.p(
        "By month three, a working bioactive tank should smell earthy, process leaf litter and support visible life without swarming. If it smells sour or the crew is climbing the glass, the substrate is too wet or too rich.",
      ),
      pt.h2("Common mistakes"),
      pt.ul([
        "Using a shallow dish as a bioactive system.",
        "Adding animals before the substrate has settled.",
        "Sealing a wet container to keep humidity in.",
        "Overfeeding the crew with vegetable scraps.",
        "Expecting the crew to fix a blocked drainage layer.",
      ]),
      pt.h2("Bioactive in a small container"),
      pt.p(
        "A small container can support a living substrate, but it cannot support a large cleanup crew. If the jar is under 20 cm, keep the system simple: a structured mix, leaf litter and a small springtail culture. Do not add isopods to a jar that has no floor space.",
      ),
      pt.h2("A note on leaf litter"),
      pt.p(
        "Leaf litter is food and habitat. Use dry, chemical-free leaves from a safe source, and add them in small amounts. A thick wet mat of leaves is not a healthy litter layer; it is a mould factory. Replace litter as it breaks down rather than piling more on top.",
      ),
      pt.h2("Springtails in a sterile build"),
      pt.p(
        "You can add springtails to a simple planted terrarium without turning it into a full bioactive system. They will graze surface mould and detritus, but they will not process large leaf litter. Treat them as a small support, not a complete waste system.",
      ),
      pt.h2("A note on cleaning"),
      pt.p(
        "A bioactive tank still needs cleaning. Remove dead leaves, wipe the glass and check the drainage. The crew processes waste, but it does not remove a fallen leaf from the front glass or unblock a filter. Plan a short maintenance pass every two weeks.",
      ),
      pt.p(
        "A bioactive system is not a sealed terrarium. Even a living substrate needs air exchange; without it, the microfauna and the roots suffocate. Vent the lid, watch the glass and keep the drainage working.",
      ),
      pt.h2("Common questions"),
      pt.h3("Is bioactive more natural?"),
      pt.p(
        "It is closer to a living soil system, but a glass box is still artificial. Natural is not the same as low-maintenance.",
      ),
      pt.h3("Do I need a cleanup crew?"),
      pt.p(
        "Not for every terrarium. A small sterile build can be maintained by hand. A larger bioactive build benefits from one.",
      ),
      pt.h3("Can I make a bioactive terrarium without animals?"),
      pt.p(
        "You can have a living substrate with bacteria and fungi, but the visible cleanup crew is what most people mean by bioactive. Without animals, you are still doing more manual removal.",
      ),
      pt.h3("Why does my bioactive tank smell?"),
      pt.p(
        "The substrate is probably anaerobic. Check drainage, reduce water and increase airflow before adding more animals.",
      ),
      pt.h2("The next useful step"),
      pt.pLinks([
        "Compare the two crews in the ",
        { text: "springtails vs isopods article", href: "/blog/springtails-vs-isopods" },
        ", then read the ",
        { text: "bioactive substrate recipe", href: "/substrates/bioactive-vivarium-mix" },
        " before converting a tank.",
      ]),
    ],
  }),
  article({
    id: "misting-vs-watering-terrarium",
    title: "Misting vs Watering: What Each One Actually Does",
    summary:
      "Misting and watering do different things. Learn when surface humidity helps, when the root zone needs water, and why a spray bottle is not a watering can.",
    category: "plant-care",
    tags: ["humidity", "closed-terrarium", "beginner"],
    reading: 5,
    difficulty: "beginner",
    status: "published",
    plants: ["fittonia-albivenis", "hypnum-cupressiforme", "nephrolepis-exaltata"],
    guides: ["humidity-without-mould", "maintain-terrarium", "choose-plants"],
    articles: ["how-often-to-water-a-terrarium", "preventing-mold", "ferns-for-humid-spaces"],
    sources: ["wsu-houseplants", "abg-vivarium", "grower-observation"],
    content: [
      pt.p(
        "Misting feels like watering. It is not. A spray bottle puts a fine film of water on the leaves and the glass; it does not deliver a meaningful amount to the root zone. If you treat misting as watering, the surface stays wet while the roots dry out.",
      ),
      pt.p(
        "Both actions have a place. The skill is knowing which one the terrarium needs right now.",
      ),
      pt.h2("What misting does"),
      pt.p(
        "Misting raises the humidity around the leaves and the glass. It wets the surface of the substrate, the moss and any exposed roots. It can cool the air slightly and it can clean dust from the leaves. It does not replace a watering can.",
      ),
      pt.diagram(
        "water-paths",
        "Misting wets the surface; watering reaches the roots",
        "A spray bottle changes humidity and leaf surface moisture. Water poured into the substrate reaches the root zone. Using one as the other is a common mistake.",
      ),
      pt.h2("What watering does"),
      pt.p(
        "Watering delivers water to the substrate, where the roots can take it up. A slow pour at the edge soaks the mix and reaches the root ball. In a closed container, the water then cycles through the substrate, the plants and the glass.",
      ),
      pt.p(
        "For a plant with a deep root ball, watering is the only way to rehydrate the root zone. Misting the leaves does not fix a dry root ball.",
      ),
      pt.h2("The root zone vs the surface"),
      pt.p(
        "The surface can be dry while the root zone is moist, or wet while the root zone is dry. A finger or a bamboo skewer at 2 cm tells you more than the look of the surface. Moss and dense groundcover can hide a dry substrate underneath.",
      ),
      pt.p(
        "Check both: the surface for moss and seedlings, the root zone for established plants. Water only when the root zone needs it.",
      ),
      pt.h2("Hard water and stains"),
      pt.p(
        "Misting with hard tap water leaves mineral deposits on the glass and the leaves. Over time, the white film is difficult to remove and can burn moss tips. Low-mineral water — rainwater, distilled or filtered — avoids the white film.",
      ),
      pt.p(
        "Watering with hard water also adds minerals to the substrate. In a closed container, those minerals accumulate. If you see a white crust around the drainage line, switch water sources.",
      ),
      pt.h2("Closed vs open"),
      pt.p(
        "In a closed terrarium, water is recycled. Misting is often unnecessary once the system is balanced; the glass should fog overnight and clear during the day. In an open bowl, the surface dries faster, so misting and watering both play a role.",
      ),
      pt.p(
        "Do not seal an open bowl to keep the humidity in. If the plants need more humidity, choose a different container rather than trapping water.",
      ),
      pt.h2("When to mist"),
      pt.ul([
        "The moss is crisp and the surface is dry.",
        "The glass has not fogged overnight.",
        "The room is very dry and the plant group needs higher humidity.",
        "You are establishing moss or a new cutting.",
        "You are cleaning dust from leaves.",
      ]),
      pt.h2("When to water the substrate"),
      pt.ul([
        "The substrate is dry 2 cm down.",
        "The container feels light.",
        "The leaves are limp and the surface is dry.",
        "The glass no longer clears during the day.",
        "A newly planted root ball is dry after settling.",
      ]),
      pt.h2("A simple routine"),
      pt.p(
        "Check the substrate first. If it is moist, do nothing. If it is dry, water slowly at the edge. Mist only if the surface or the moss is dry, and mist in the morning so the leaves dry before the cooler night.",
      ),
      pt.p(
        "Keep a small spray bottle for misting and a narrow-spout watering can or a funnel for the substrate. Using one tool for both jobs is how people overwater the surface and underwater the roots.",
      ),
      pt.h2("Common mistakes"),
      pt.ul([
        "Misting every day because the glass looks dry.",
        "Pouring water over the leaves instead of the substrate.",
        "Using a spray bottle to revive a dry root ball.",
        "Misting in the evening and leaving the leaves wet overnight.",
        "Using hard tap water and blaming the plant for the stains.",
      ]),
      pt.h2("A week of observation"),
      pt.p(
        "For one week, check the glass and the substrate at the same time each day. Note when the glass fogs, when it clears and whether the surface is dry. You will learn more about the container in a week than from a year of watering on a schedule.",
      ),
      pt.p(
        "If the glass fogs overnight and clears by midday, the cycle is close. If it stays fogged, vent and stop misting. If it never fogs and the substrate is dry, water the root zone.",
      ),
      pt.h2("Tools that make it easier"),
      pt.p(
        "Use a fine mist spray bottle for the surface and a narrow-spout watering can or a funnel for the substrate. Keep a soft cloth for the glass and a bamboo skewer for checking depth. A small hygrometer helps in a larger container, but it does not replace the substrate check.",
      ),
      pt.h2("A note on humidity meters"),
      pt.p(
        "A hygrometer measures the air, not the root zone. A reading of 90% does not mean the substrate is wet, and a reading of 60% does not mean the plant is dry. Use the meter as one signal, not the only one.",
      ),
      pt.h2("What about humidity trays?"),
      pt.p(
        "A tray of wet pebbles beside the container raises the humidity in the room slightly, but it is not a substitute for a lid or a proper substrate check. It can help in a dry room, but it will not rehydrate a dry root ball.",
      ),
      pt.h2("A note on leaf wetness"),
      pt.p(
        "Wet leaves in still air are a mildew risk. If you mist, do it in the morning and give the leaves time to dry before the cooler night. A plant that stays wet for hours is more likely to develop fungal spots than one that dries quickly.",
      ),
      pt.p(
        "A spray bottle is also a poor way to water a large container. The output is small, the surface wets first and the root ball may still be dry. Use a narrow-spout can for the substrate and keep the mister for the surface.",
      ),
      pt.h2("Common questions"),
      pt.h3("Should I mist a closed terrarium?"),
      pt.p(
        "Usually not once it is balanced. A closed terrarium recycles water. Mist only if the moss or surface is genuinely dry.",
      ),
      pt.h3("Can misting replace watering?"),
      pt.p(
        "No. Misting wets the surface; watering reaches the roots. A plant can look damp and still be dry at the root ball.",
      ),
      pt.h3("Why do the leaves have white spots?"),
      pt.p(
        "Hard water deposits. Switch to rainwater or distilled water and wipe the leaves with a soft damp cloth.",
      ),
      pt.h3("Is it better to water from the top or the bottom?"),
      pt.p(
        "For a terrarium, water at the edge of the substrate so it soaks in. Bottom watering is difficult in a decorative container and can keep the base too wet.",
      ),
      pt.h2("The next useful step"),
      pt.pLinks([
        "Read the ",
        { text: "watering article", href: "/blog/how-often-to-water-a-terrarium" },
        " for enclosure-specific intervals, then use the ",
        { text: "humidity planner", href: "/tools/humidity-planner" },
        " to check the target range.",
      ]),
    ],
  }),
  article({
    id: "glass-vs-acrylic-terrarium",
    title: "Glass vs Acrylic Terrariums: Clarity, Weight and Longevity",
    summary:
      "Glass and acrylic terrariums age differently. Compare clarity, scratching, weight and repairability before choosing a container for years, not weeks.",
    category: "materials-and-substrates",
    tags: ["beginner", "closed-terrarium", "hardscape"],
    reading: 5,
    difficulty: "beginner",
    status: "published",
    guides: ["choose-container", "build-closed-terrarium", "maintain-terrarium"],
    articles: ["beginner-closed-terrarium", "bottle-garden-design", "open-vs-closed"],
    sources: ["wsu-houseplants", "grower-observation"],
    content: [
      pt.p(
        "The container is the most expensive part of many terrariums and the hardest to replace. Glass and acrylic look similar in a shop and behave very differently after a year of cleaning, planting and condensation.",
      ),
      pt.p(
        "The choice is not about which is “better”. It is about which trade-off you can live with: weight, scratches, clarity, insulation or repairability.",
      ),
      pt.h2("Clarity over time"),
      pt.p(
        "Glass stays clear for decades. It does not yellow under normal indoor light and it resists most cleaning chemicals. Acrylic is clear when new, but it can yellow under strong UV or heat and it develops a fine haze after repeated wiping.",
      ),
      pt.p(
        "For a display you want to look at every day, glass is the safer long-term choice. For a lightweight propagation box or a temporary build, acrylic is fine.",
      ),
      pt.diagram(
        "glass-vs-acrylic",
        "Glass and acrylic age differently",
        "Glass stays clear and resists scratching, but it is heavy and brittle. Acrylic is lighter and warmer, but it scratches and can yellow under strong light.",
      ),
      pt.h2("Scratching"),
      pt.p(
        "Glass is harder than most tools and resists scratches from tweezers, sand and cleaning pads. Acrylic scratches easily; a single grain of sand under a cloth can leave a permanent mark. Once scratched, acrylic catches light and algae in the grooves.",
      ),
      pt.p(
        "If you use acrylic, rinse the inside with plenty of water before wiping and use a soft, clean cloth. Never use a scraper or an abrasive pad.",
      ),
      pt.h2("Weight and safety"),
      pt.p(
        "Glass is heavy. A filled 30 cm cube can weigh more than 15 kg, and a large tank can be much heavier. Check the shelf, the desk and the bracket before you fill it. Acrylic is lighter, which makes it easier to move and safer on thin shelves.",
      ),
      pt.p(
        "Glass is brittle. A chip at the rim can turn into a crack under the weight of wet substrate. Acrylic flexes rather than shattering, but it can crack at a sharp impact.",
      ),
      pt.h2("Insulation and condensation"),
      pt.p(
        "Glass conducts heat more readily than acrylic. A glass container near a cold window can chill the substrate and condense more water on the inside. Acrylic insulates slightly better, but it also scratches more when you wipe the condensation.",
      ),
      pt.h2("Repairability"),
      pt.p(
        "Glass can be cleaned, polished in some cases and replaced pane by pane in a framed tank. Acrylic can be polished with a specialist compound, but deep scratches are difficult to remove and the surface never looks new again.",
      ),
      pt.p(
        "For a decorative container, replacement is often easier than repair. Choose a standard size so a replacement is available.",
      ),
      pt.h2("Cost"),
      pt.p(
        "Glass is usually cheaper for a given size, especially standard jars and aquariums. Acrylic can be more expensive, particularly for thick, clear sheets. The cheapest container may cost more over five years if it scratches or yellows.",
      ),
      pt.h2("Cleaning"),
      pt.p(
        "Glass tolerates a plastic scraper, a soft cloth and a dilute vinegar rinse. Acrylic needs a soft cloth, plenty of water and no abrasives. For both, avoid household cleaners inside the container.",
      ),
      pt.h2("Which suits a beginner"),
      pt.p(
        "A glass jar or a small glass tank is the easiest first container. It is clear, cheap and forgiving of cleaning. Acrylic is better for a lightweight display or a child’s project where weight matters more than longevity.",
      ),
      pt.h2("A decision table"),
      pt.table("Choose by priority", [
        ["Priority", "Better choice", "Why"],
        ["Long-term clarity", "Glass", "Does not yellow or haze"],
        ["Light weight", "Acrylic", "Much lighter for the size"],
        ["Scratch resistance", "Glass", "Harder surface"],
        ["Low cost", "Glass", "Standard sizes are cheaper"],
        ["Child-friendly", "Acrylic", "Lighter and less brittle"],
        ["Repairability", "Glass", "Framed tanks can be repaired"],
      ]),
      pt.h2("How to inspect a used container"),
      pt.p(
        "Check the rim for chips, the base for cracks and the seams for separation. Look through the glass at a low angle; scratches and hazing show up better than in direct light. For acrylic, run a fingernail gently along the surface; if it catches, the scratch is deep.",
      ),
      pt.p(
        "Ask how the container was cleaned. A glass tank cleaned with an abrasive may look fine but have fine scratches. An acrylic tank cleaned with a scraper may be permanently hazy.",
      ),
      pt.h2("A note on framed tanks"),
      pt.p(
        "A framed glass tank is heavier but easier to repair and more rigid. The silicone seams can be resealed if they fail, and the glass panes can be replaced. An unframed acrylic box is lighter but harder to repair once the surface is damaged.",
      ),
      pt.h2("Common mistakes"),
      pt.ul([
        "Using a kitchen scourer on either material.",
        "Cleaning acrylic with a dry cloth and trapping grit.",
        "Putting a heavy glass tank on a thin shelf.",
        "Buying a tinted container for a plant display.",
        "Assuming a used tank is scratch-free without checking.",
      ]),
      pt.h2("A note on silicone and seals"),
      pt.p(
        "A framed glass tank relies on silicone. Inspect the seams for gaps, bubbles or peeling. A reseal is possible but must be done with aquarium-safe silicone and fully cured before planting. Acrylic boxes often rely on solvent welds; a failed weld is difficult to repair.",
      ),
      pt.h2("What to look for in a first tank"),
      pt.p(
        "Choose a standard size with a wide opening, a flat base and a lid you can vent. Avoid tinted glass, deep scratches and decorative frames that trap water. A simple tank is easier to clean, plant and inspect than an ornate one.",
      ),
      pt.h2("A note on shipping"),
      pt.p(
        "Glass is heavy and fragile; acrylic is lighter but scratches in transit. If a container arrives by post, inspect the corners and the rim before filling it. A hairline crack can fail under the weight of wet substrate.",
      ),
      pt.h2("A note on display lighting"),
      pt.p(
        "A glass tank under a bright LED can concentrate heat at the top, while an acrylic tank may yellow under strong UV. Keep the lamp at the recommended distance and use a timer. If the surface feels hot, raise the light or reduce the photoperiod.",
      ),
      pt.h2("A note on weight distribution"),
      pt.p(
        "A filled glass tank carries most of its weight at the base. A thin shelf that flexes under the load can crack the glass even if the tank is not dropped. Use a solid surface, a plywood base or a stand rated for the filled weight.",
      ),
      pt.h2("Common questions"),
      pt.h3("Does acrylic yellow?"),
      pt.p(
        "It can under strong UV or heat. Indoor LED light is less of a problem than direct sun. If the container sits in a bright window, glass is safer.",
      ),
      pt.h3("Can I use glass cleaner on the inside?"),
      pt.p(
        "No. The residue can harm plants and moss. Use water and a soft cloth, and rinse thoroughly if you use vinegar.",
      ),
      pt.h3("Is acrylic safe for a terrarium?"),
      pt.p(
        "Yes, if you accept the scratching and cleaning trade-offs. It is a good choice for lightweight or temporary builds.",
      ),
      pt.h3("Which is better for a paludarium?"),
      pt.p(
        "Glass is usually better for a water section because it resists scratching and is easier to clean. Acrylic can work, but it scratches when you remove algae.",
      ),
      pt.h2("The next useful step"),
      pt.pLinks([
        "Read the ",
        { text: "container guide", href: "/guides/choose-container" },
        " for opening size and ventilation, then use the ",
        { text: "size calculator", href: "/tools/terrarium-size-calculator" },
        " to compare usable volume.",
      ]),
    ],
  }),
  article({
    id: "rebuild-vs-rescue-terrarium",
    title: "When to Rebuild a Terrarium Instead of Rescuing It",
    summary:
      "Some terrariums are worth rescuing; others are a weekend of patching. Use smell, drainage, substrate age and plant survival to decide when to rebuild.",
    category: "troubleshooting",
    tags: ["drainage", "substrate", "mould"],
    reading: 5,
    difficulty: "intermediate",
    status: "published",
    plants: ["ficus-pumila", "fittonia-albivenis", "peperomia-caperata"],
    guides: ["troubleshoot-terrarium", "drainage-layer", "maintain-terrarium"],
    articles: ["root-rot-vs-underwatering", "drainage-and-substrate", "preventing-mold"],
    sources: ["clemson-hgic", "abg-vivarium", "grower-observation"],
    content: [
      pt.p(
        "There is a point where rescuing a terrarium becomes a series of small, expensive patches. The substrate is sour, the drainage layer is full, the plants are declining and every fix buys a few weeks. At that point, a rebuild is the cheaper and kinder option.",
      ),
      pt.p(
        "The hard part is admitting it. Sunk cost, attachment and the fear of losing the scape keep bad builds alive. A short, evidence-based check makes the decision easier.",
      ),
      pt.h2("The rescue trap"),
      pt.p(
        "Rescuing feels productive: you remove mould, add charcoal, change the water and prune the plants. But if the lower substrate is anaerobic or the drainage layer is blocked, those actions treat the surface. The cause stays in the base.",
      ),
      pt.p(
        "A rebuild is not a failure. It is a reset with the structure fixed. The plants and hardscape often survive; the old mix does not.",
      ),
      pt.h2("Smell and drainage"),
      pt.p(
        "Open the lid and smell the air at substrate level. Earthy is fine; sour or sewage-like is not. Check the drainage layer for standing water. If the reservoir stays full after draining, the substrate is wicking water back up or the layer is blocked.",
      ),
      pt.p(
        "A single surface mould patch is not a rebuild signal. A sour smell at depth, or water that will not leave the base, is.",
      ),
      pt.diagram(
        "rebuild-decision",
        "Rescue or rebuild? Follow the evidence",
        "Smell, drainage, substrate age and plant survival decide the answer. If the lower layer is sour and the reservoir stays full, a rebuild is faster than another patch.",
      ),
      pt.h2("Substrate age"),
      pt.p(
        "Organic mixes break down. Bark softens, coir compacts and the air spaces close. In a closed container, two to three years is a realistic lifespan. If the substrate has dropped, feels dense or smells old, it is due for replacement.",
      ),
      pt.p(
        "Adding fresh mix on top will not rebuild the layer that failed. The lower layer is what failed.",
      ),
      pt.h2("Plant survival"),
      pt.p(
        "If most of the plant mass is healthy and the roots are firm, a rebuild can save it. If the roots are brown and soft across the scape, the plants are not worth rescuing. Take cuttings from healthy tips and start again.",
      ),
      pt.p(
        "A plant that has survived a sour substrate may still decline later. Inspect the roots, not just the leaves.",
      ),
      pt.h2("Hardscape collapse"),
      pt.p(
        "A collapsed bank, a leaning stone or a wood piece that has rotted through is a structural problem. Patching it with more substrate usually fails. Rebuild the support and reset the scape.",
      ),
      pt.h2("Cost and time"),
      pt.p(
        "Add up the cost of another bag of charcoal, another plant, another weekend of cleaning. A rebuild takes one focused session and gives you a known starting point. Repeated patching takes longer and rarely solves the cause.",
      ),
      pt.h2("A decision tree"),
      pt.p(
        "Ask four questions: does the base smell sour, does the reservoir stay full, is the substrate old or compacted, and are most roots brown? One clear yes is enough to plan a rebuild. If all four are no, a rescue is reasonable.",
      ),
      pt.h2("Salvage checklist"),
      pt.ul([
        "Lift healthy plants and inspect the roots.",
        "Cut away soft, brown tissue.",
        "Save hardscape, then scrub and soak it.",
        "Discard the old substrate.",
        "Clean the container without soap residue.",
        "Take cuttings from any plant that is uncertain.",
      ]),
      pt.h2("Rebuild sequence"),
      pt.ol([
        "Clean the container and check for cracks.",
        "Add fresh drainage aggregate and mesh.",
        "Mix a fresh, free-draining substrate.",
        "Replant the healthiest divisions at the correct depth.",
        "Add a thin surface layer of moss or litter.",
        "Vent for the first week and water only when the surface dries.",
      ]),
      pt.h2("Aftercare"),
      pt.p(
        "Expect slow growth and some leaf loss. Keep the new build in diffuse light, vent it daily and do not fertilise. The first month is about roots, not new leaves.",
      ),
      pt.h2("What a rebuild costs"),
      pt.p(
        "A rebuild costs a bag of substrate, a bag of drainage aggregate, a few hours and some plant loss. Repeated patching costs charcoal, treatments, replacement plants and weekends. The rebuild is usually cheaper once the base has failed.",
      ),
      pt.p(
        "If the container is large or the hardscape is complex, plan the rebuild over two sessions: one to lift and clean, one to replant. Do not rush the planting after a long day.",
      ),
      pt.h2("A note on timing"),
      pt.p(
        "Rebuild in a cool, shaded spot, not in direct sun. Keep the roots damp in a bowl while you work. If the plants are in active growth, they recover faster; if they are stressed, take cuttings first.",
      ),
      pt.h2("Common mistakes"),
      pt.ul([
        "Reusing the old substrate because it looks fine on top.",
        "Replanting without cleaning the container.",
        "Fertilising a new rebuild.",
        "Keeping the old drainage aggregate without rinsing it.",
        "Trying to rescue a scape that has already collapsed structurally.",
      ]),
      pt.h2("A salvage-only option"),
      pt.p(
        "If the container is structurally sound and the plants are healthy, you can salvage without a full rebuild: lift the plants, replace the substrate and reuse the hardscape. That is still a rebuild of the base, but it preserves the scape.",
      ),
      pt.h2("A note on the old hardscape"),
      pt.p(
        "Wood that has been wet for years may be soft and harbour mould. Scrub it, soak it and inspect the core. If it crumbles or smells sour, replace it. Stone can be reused after scrubbing; cork usually cannot.",
      ),
      pt.h2("Keep a record"),
      pt.p(
        "Write down what failed: the smell, the water level, the substrate age, the plants lost. A rebuild is easier to justify and easier to improve when you know which condition caused the collapse. The next build can avoid the same mistake.",
      ),
      pt.h2("A note on plant selection"),
      pt.p(
        "A rebuild is a chance to choose plants that suit the container, not just the ones that survived. Replace a fast vine that covered the glass with a slower grower. Replace a plant that needed more light with one that matches the room.",
      ),
      pt.p(
        "A rebuild is also a chance to check the container. Look for cracks, chips and failed seals before you fill it again. A leak after a rebuild is a second rebuild.",
      ),
      pt.h2("Common questions"),
      pt.h3("Can I reuse the old substrate?"),
      pt.p(
        "Rarely. It has lost structure and may carry the bacteria that caused the problem. Use fresh mix and compost the old substrate.",
      ),
      pt.h3("Will the plants survive a rebuild?"),
      pt.p(
        "Healthy plants with firm roots usually do. Expect a few weeks of slow growth and some leaf loss.",
      ),
      pt.h3("How often should I rebuild?"),
      pt.p(
        "Every two to three years in a closed container, or sooner if the base smells sour or the drainage fails.",
      ),
      pt.h3("Is rebuilding stressful for the plants?"),
      pt.p(
        "Yes, but less stressful than staying in a sour substrate. Do it in a cool, shaded spot and keep the roots damp during the work.",
      ),
      pt.h2("The next useful step"),
      pt.pLinks([
        "Read the ",
        { text: "drainage guide", href: "/guides/drainage-layer" },
        " before rebuilding, and check the ",
        { text: "root rot guide", href: "/blog/root-rot-vs-underwatering" },
        " if you are unsure whether the plants are salvageable.",
      ]),
    ],
  }),
];
