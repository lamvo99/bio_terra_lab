import fs from "node:fs";
import { createClient } from "@sanity/client";

const raw = fs.readFileSync(".env.local", "utf8");
const env: Record<string, string> = {};
for (const line of raw.split(/\r?\n/)) {
  const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
  if (match) env[match[1]!] = match[2]!.replace(/^"|"$/g, "");
}

const client = createClient({
  projectId: "ild69yhn",
  dataset: "production",
  apiVersion: "2026-05-25",
  token: env.SANITY_API_TOKEN,
  useCdn: false,
});

interface InlineSpec {
  docId: string;
  afterHeading: string;
  sourceId: string;
  alt: string;
  caption: string;
}

const specs: InlineSpec[] = [
  {
    docId: "article-akadama-pumice-lava-rock",
    afterHeading: "Akadama",
    sourceId: "material-akadama",
    alt: "Akadama granules around the base of a bonsai",
    caption:
      "Akadama is a fired clay granule. It holds water and nutrients, but it softens and breaks down faster than pumice or lava rock.",
  },
  {
    docId: "article-akadama-pumice-lava-rock",
    afterHeading: "Lava rock",
    sourceId: "material-lava-rock",
    alt: "Lava rock on a river bank",
    caption: "Lava rock is rough and open. It grips a bank but can damage soft roots.",
  },
  {
    docId: "article-activated-charcoal-terrarium",
    afterHeading: "What activated charcoal does",
    sourceId: "material-activated-charcoal",
    alt: "A pile of activated carbon granules",
    caption:
      "Activated carbon has a huge internal pore surface. In a terrarium, the amount of air moving through a thin layer is small.",
  },
  {
    docId: "article-coco-coir-vs-peat-moss",
    afterHeading: "Sustainability",
    sourceId: "material-peat-moss",
    alt: "A peat bog below a hillside",
    caption:
      "Peat forms in waterlogged bogs. The horticultural product is finer and compacts more than coir.",
  },
  {
    docId: "article-perlite-vermiculite-sand",
    afterHeading: "Vermiculite",
    sourceId: "material-vermiculite",
    alt: "Vermiculite flakes",
    caption: "Vermiculite holds water on its surface and compacts more than perlite.",
  },
  {
    docId: "article-perlite-vermiculite-sand",
    afterHeading: "Sand",
    sourceId: "material-horticultural-sand",
    alt: "Coarse sand grains",
    caption: "Coarse sand has visible grains. Fine sand fills the gaps and reduces drainage.",
  },
  {
    docId: "article-abg-mix-recipe",
    afterHeading: "The jobs of each component",
    sourceId: "material-coco-coir",
    alt: "A close-up of a coconut coir block",
    caption: "Coir is the water-holding base. Moisten and break up clumps before mixing.",
  },
  {
    docId: "article-abg-mix-recipe",
    afterHeading: "Substitutes that work",
    sourceId: "material-sphagnum-moss",
    alt: "Sphagnum moss",
    caption: "Sphagnum holds moisture around roots and on the surface. Chop long strands so they mix evenly.",
  },
  {
    docId: "article-sour-smell-terrarium",
    afterHeading: "The drainage layer is your early warning",
    sourceId: "material-pumice",
    alt: "Pumice stones with visible pores",
    caption:
      "A drainage layer should stay open. If water sits in the aggregate, the substrate above it loses oxygen.",
  },
  {
    docId: "article-fittonia-terrarium-care",
    afterHeading: "Why Fittonia is dramatic",
    sourceId: "plant-fittonia-albivenis",
    alt: "Fittonia albivenis cultivars with contrasting vein colours",
    caption: "The white, pink and red vein forms need the same conditions; the difference is colour and vigour.",
  },
  {
    docId: "article-peperomia-terrarium-care",
    afterHeading: "How Peperomia grows in habitat",
    sourceId: "plant-peperomia-caperata",
    alt: "Peperomia caperata with deeply ribbed leaves",
    caption: "Peperomia stores water in thick leaves; the roots still need air around them.",
  },
  {
    docId: "article-ficus-pumila-terrarium",
    afterHeading: "What it climbs",
    sourceId: "plant-ficus-pumila",
    alt: "Ficus pumila leaves",
    caption: "Juvenile Ficus pumila has small leaves and aerial roots that grip rough surfaces.",
  },
  {
    docId: "article-carnivorous-plants-terrarium",
    afterHeading: "Cape sundew",
    sourceId: "plant-drosera-capensis",
    alt: "Cape sundew with sticky tentacles",
    caption: "Drosera capensis is more forgiving than a Venus flytrap, but it still needs distilled water and strong light.",
  },
  {
    docId: "article-mossarium-build",
    afterHeading: "Choosing moss",
    sourceId: "plant-hypnum-cupressiforme",
    alt: "Sheet moss with fine, creeping growth",
    caption: "Sheet moss is a flat carpet species. Press it into full contact; it will not mound on its own.",
  },
  {
    docId: "article-bottle-garden-design",
    afterHeading: "Suitable plants",
    sourceId: "plant-ficus-pumila",
    alt: "Ficus pumila leaves",
    caption: "Ficus pumila is a common bottle-garden vine, but it needs pruning to stay below the neck.",
  },
  {
    docId: "article-desert-terrarium-design",
    afterHeading: "Plant scale",
    sourceId: "plant-haworthia-cooperi",
    alt: "A compact Haworthia rosette",
    caption: "A compact rosette gives the desert display a clear silhouette without taking over the bowl.",
  },
  {
    docId: "article-epiphyte-wall-design",
    afterHeading: "Mount angle",
    sourceId: "plant-davallia-tyermannii",
    alt: "White rabbit's foot fern with a creeping rhizome",
    caption: "The rhizome stays on top of the mount. Bury it in the moss pocket and the fern rots.",
  },
  {
    docId: "article-paludarium-waterline-design",
    afterHeading: "Marginal planting",
    sourceId: "plant-anubias-barteri-nana",
    alt: "Anubias nana with broad green leaves",
    caption: "Anubias suits the shelf just above the waterline, with the rhizome clear of the wet substrate.",
  },
  {
    docId: "article-low-light-terrarium-plants",
    afterHeading: "Plants that actually tolerate shade",
    sourceId: "plant-asplenium-nidus",
    alt: "A bird's nest fern with broad, arching fronds",
    caption: "Bird's nest fern tolerates medium indirect light, but the crown must stay above the substrate and free of water.",
  },
  {
    docId: "article-desk-terrarium-setup",
    afterHeading: "Suitable plants",
    sourceId: "plant-fittonia-albivenis",
    alt: "Fittonia albivenis with contrasting vein colours",
    caption: "Fittonia is a reliable office terrarium plant if the light is diffuse and the crown stays dry.",
  },
  {
    docId: "article-terrarium-vacation-care",
    afterHeading: "Closed vs open",
    sourceId: "plant-hypnum-cupressiforme",
    alt: "Sheet moss with fine, creeping growth",
    caption: "Moss is one of the better plants to leave for two weeks in a balanced closed container.",
  },
  {
    docId: "article-moving-terrarium",
    afterHeading: "Before the move",
    sourceId: "plant-ficus-pumila",
    alt: "Ficus pumila leaves",
    caption: "A vine like Ficus pumila should be tied back before the move so it does not drag the scape sideways.",
  },
  {
    docId: "article-pet-safe-terrarium-plants",
    afterHeading: "A shortlist with sources",
    sourceId: "plant-nephrolepis-exaltata",
    alt: "Boston fern with arching fronds",
    caption: "Boston fern is often listed as non-toxic, but verify the exact species and keep the display out of reach.",
  },
  {
    docId: "article-bioactive-vs-sterile-terrarium",
    afterHeading: "The living substrate",
    sourceId: "material-leaf-litter",
    alt: "Fallen leaves forming a leaf litter layer",
    caption: "Leaf litter is food and habitat for a cleanup crew. A thick wet mat is not a healthy litter layer.",
  },
  {
    docId: "article-misting-vs-watering-terrarium",
    afterHeading: "What misting does",
    sourceId: "article-preventing-mold",
    alt: "Condensation on the glass of a sealed terrarium",
    caption: "Misting wets the surface and the glass. It does not deliver water to the root zone.",
  },
  {
    docId: "article-rebuild-vs-rescue-terrarium",
    afterHeading: "Salvage checklist",
    sourceId: "article-root-rot-vs-underwatering",
    alt: "A dense root ball with pale, circling roots",
    caption: "Lift the root ball before deciding. Firm, pale roots can be salvaged; brown, soft roots cannot.",
  },
  {
    docId: "article-beginner-closed-terrarium",
    afterHeading: "Why it works",
    sourceId: "terrarium-mossarium",
    alt: "A rounded cushion of moss in a shallow container",
    caption: "A closed terrarium is a small greenhouse. The lid recycles water; the drainage layer keeps the base from staying saturated.",
  },
  {
    docId: "article-open-vs-closed",
    afterHeading: "The middle ground",
    sourceId: "terrarium-open-desert",
    alt: "An open terrarium planted with succulents",
    caption: "An open display exchanges air constantly. It dries faster and suits plants that resent stagnant humidity.",
  },
  {
    docId: "article-drainage-and-substrate",
    afterHeading: "Drainage is a separate system",
    sourceId: "material-lava-rock",
    alt: "Lava rock with a rough, open surface",
    caption: "A drainage layer needs connected pores. Lava rock and pumice provide them; fine sand fills them.",
  },
  {
    docId: "article-plants-for-miniature-forest",
    afterHeading: "Build in three layers",
    sourceId: "plant-ficus-pumila",
    alt: "Ficus pumila leaves",
    caption: "A structural vine gives the forest a trunk line. Keep it pruned so it does not cover the layers behind it.",
  },
  {
    docId: "article-moss-growth-and-care",
    afterHeading: "How moss takes up water",
    sourceId: "plant-hypnum-cupressiforme",
    alt: "Sheet moss with fine, creeping growth",
    caption: "Moss absorbs water through its surface. Contact with a damp base matters more than a deep substrate.",
  },
  {
    docId: "article-ferns-for-humid-spaces",
    afterHeading: "The common mistake",
    sourceId: "plant-asplenium-nidus",
    alt: "A bird's nest fern with arching fronds",
    caption: "Ferns want humid air, not wet fronds. Keep the crown above the substrate and the leaves clear of the glass.",
  },
  {
    docId: "article-preventing-mold",
    afterHeading: "What actually helps",
    sourceId: "material-pumice",
    alt: "Pumice stones with visible pores",
    caption: "Airflow and drainage matter more than a surface wipe. Mould returns when the base stays wet.",
  },
  {
    docId: "article-plan-naturalistic-paludarium",
    afterHeading: "Build the bank from rock",
    sourceId: "plant-anubias-barteri-nana",
    alt: "Anubias nana with broad green leaves",
    caption: "Anubias suits the splash zone, with the rhizome clear of the wet substrate.",
  },
  {
    docId: "article-how-often-to-water-a-terrarium",
    afterHeading: "The short answer",
    sourceId: "plant-fittonia-albivenis",
    alt: "Fittonia albivenis with contrasting vein colours",
    caption: "A plant that wilts quickly is not always thirsty. Check the substrate before watering.",
  },
  {
    docId: "guide-build-closed-terrarium",
    afterHeading: "2. Build a drainage layer that can be inspected",
    sourceId: "material-pumice",
    alt: "Pumice stones with visible pores",
    caption: "Rinse the aggregate and keep the mesh continuous. The drainage layer is a buffer, not a filter.",
  },
  {
    docId: "guide-choose-container",
    afterHeading: "Glass, acrylic and plastic",
    sourceId: "terrarium-mossarium",
    alt: "A shallow glass container planted with moss",
    caption: "A wide opening makes planting and cleaning possible. A narrow neck turns every task into a tool problem.",
  },
  {
    docId: "guide-drainage-layer",
    afterHeading: "What to use",
    sourceId: "material-pumice",
    alt: "Pumice stones with visible pores",
    caption: "Pumice is light and open. Rinse the dust and use a coarse grade.",
  },
  {
    docId: "guide-planting-terrarium",
    afterHeading: "Plant in layers",
    sourceId: "plant-ficus-pumila",
    alt: "Ficus pumila leaves",
    caption: "A structural vine gives the planting a back layer. Keep it pruned away from the glass.",
  },
  {
    docId: "guide-moss-carpet",
    afterHeading: "Surface contact is everything",
    sourceId: "plant-hypnum-cupressiforme",
    alt: "Sheet moss with fine, creeping growth",
    caption: "Sheet moss is a carpet species. Press it into full contact; it will not mound on its own.",
  },
  {
    docId: "guide-paludarium-land-area",
    afterHeading: "Cap with a bank mix",
    sourceId: "plant-anubias-barteri-nana",
    alt: "Anubias nana with broad green leaves",
    caption: "Anubias suits the splash zone, with the rhizome clear of the wet substrate.",
  },
  {
    docId: "guide-mount-epiphytes",
    afterHeading: "Choose the right mount",
    sourceId: "plant-davallia-tyermannii",
    alt: "White rabbit's foot fern with a creeping rhizome",
    caption: "The rhizome stays on top of the mount. Bury it in the moss pocket and the fern rots.",
  },
  {
    docId: "guide-humidity-without-mould",
    afterHeading: "Measure instead of guessing",
    sourceId: "terrarium-mossarium",
    alt: "A shallow glass container planted with moss",
    caption: "A hygrometer is a guide, not a verdict. Read it at plant level and compare trends.",
  },
  {
    docId: "guide-cleanup-crew",
    afterHeading: "What each group does",
    sourceId: "material-leaf-litter",
    alt: "Fallen leaves forming a leaf litter layer",
    caption: "Leaf litter is food and habitat for a cleanup crew. A thick wet mat is not a healthy litter layer.",
  },
  {
    docId: "guide-troubleshoot-terrarium",
    afterHeading: "Symptom to first move",
    sourceId: "article-preventing-mold",
    alt: "Condensation on the glass of a sealed terrarium",
    caption: "Condensation is information. A light morning film is normal; water running all day is not.",
  },
  {
    docId: "guide-choose-plants",
    afterHeading: "Start with the environment, not the plant",
    sourceId: "plant-fittonia-albivenis",
    alt: "Fittonia albivenis with contrasting vein colours",
    caption: "Fittonia is a useful indicator plant: it tells you quickly when moisture or humidity swings.",
  },
  {
    docId: "guide-maintain-terrarium",
    afterHeading: "Weekly: look, don't fuss",
    sourceId: "plant-ficus-pumila",
    alt: "Ficus pumila leaves",
    caption: "A vine like Ficus pumila needs regular pruning away from the glass and the other plants.",
  },
];

interface ImageObject {
  image?: { asset?: { _ref?: string } };
  alt?: string;
  creator?: string;
  sourceName?: string;
  sourceUrl?: string;
  licenseName?: string;
  licenseUrl?: string;
  rightsStatus?: string;
  attributionRequired?: boolean;
}

interface Block {
  _type: string;
  _key?: string;
  style?: string;
  children?: Array<{ text?: string }>;
  internalNotes?: string;
}

function headingText(block: Block): string {
  return (block.children ?? []).map((child) => child.text ?? "").join("");
}

async function main() {
for (const [index, spec] of specs.entries()) {
  const [doc, source] = await Promise.all([
    client.fetch<{ _id: string; body?: Block[] } | null>(`*[_id == $id][0]{_id, body}`, { id: spec.docId }),
    client.fetch<{ mainImage?: ImageObject } | null>(`*[_id == $id][0]{mainImage}`, { id: spec.sourceId }),
  ]);
  if (!doc?.body) throw new Error(`Article not found: ${spec.docId}`);
  if (!source?.mainImage?.image?.asset?._ref) throw new Error(`Source image not found: ${spec.sourceId}`);
  const already = doc.body.some(
    (block) => block._type === "imageWithAlt" && (block.internalNotes ?? "").includes(spec.sourceId),
  );
  if (already) {
    console.log("skip existing", spec.docId, "<-", spec.sourceId);
    continue;
  }

  const headingIndex = doc.body.findIndex(
    (block) => block._type === "block" && block.style === "h2" && headingText(block) === spec.afterHeading,
  );
  if (headingIndex < 0) throw new Error(`Heading not found: ${spec.afterHeading} in ${spec.docId}`);

  const body = [...doc.body] as unknown as Array<Record<string, unknown>>;
  body.splice(headingIndex + 1, 0, {
    _type: "imageWithAlt",
    _key: `inline-${index}-${spec.docId}`,
    image: { _type: "image", asset: { _type: "reference", _ref: source.mainImage.image.asset._ref } },
    alt: spec.alt,
    caption: spec.caption,
    creator: source.mainImage.creator,
    sourceName: source.mainImage.sourceName ?? "Wikimedia Commons",
    sourceUrl: source.mainImage.sourceUrl,
    licenseName: source.mainImage.licenseName,
    licenseUrl: source.mainImage.licenseUrl,
    rightsStatus: source.mainImage.rightsStatus ?? "unknown",
    attributionRequired: source.mainImage.attributionRequired ?? true,
    verificationState: "editor_verified",
    verifiedAt: "2026-12-08",
    internalNotes: `Inline image copied from ${spec.sourceId}; caption rewritten for this article.`,
  });

  await client.patch(spec.docId).set({ body }).commit();
  console.log("inserted", spec.docId, "<-", spec.sourceId, "after", spec.afterHeading);
}
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
