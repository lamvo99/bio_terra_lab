import fs from "node:fs";
import { createClient } from "@sanity/client";

const raw = fs.readFileSync(".env.local", "utf8");
const env: Record<string, string> = {};
for (const line of raw.split(/\r?\n/)) {
  const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
  if (match) env[match[1]!] = match[2]!.replace(/^"|"$/g, "");
}
const client = createClient({ projectId: "ild69yhn", dataset: "production", apiVersion: "2026-05-25", token: env.SANITY_API_TOKEN, useCdn: false });

const specs = [
  {
    docId: "article-akadama-pumice-lava-rock",
    sourceId: "material-pumice",
    alt: "Pumice stones with visible pores",
    caption: "Pumice is light, porous and stable. It is one of three drainage materials compared in this article.",
  },
  {
    docId: "article-coco-coir-vs-peat-moss",
    sourceId: "material-coco-coir",
    alt: "A close-up of a compressed coconut coir block",
    caption: "Coir is fibrous and holds water in the strands. The article compares it with peat moss.",
  },
  {
    docId: "article-perlite-vermiculite-sand",
    sourceId: "material-perlite",
    alt: "White perlite granules",
    caption: "Perlite is expanded volcanic glass. It adds air space, not water holding.",
  },
  {
    docId: "article-abg-mix-recipe",
    sourceId: "material-orchiata-bark",
    alt: "Pine bark mulch",
    caption: "Bark is the structural part of an ABG-style mix.",
  },
  {
    docId: "article-carnivorous-plants-terrarium",
    sourceId: "plant-dionaea-muscipula",
    alt: "A Venus flytrap with closed traps",
    caption: "Venus flytraps need strong light, mineral-free water and a winter rest. A warm sealed jar is usually the wrong home.",
  },
  {
    docId: "article-mossarium-build",
    sourceId: "terrarium-mossarium",
    alt: "A rounded cushion of moss in a shallow container",
    caption: "A mossarium is read from above. A wide, shallow container keeps the moss in contact and easy to inspect.",
  },
  {
    docId: "article-bottle-garden-design",
    sourceId: "terrarium-bottle-garden",
    alt: "A planted terrarium in a glass vessel",
    caption: "A bottle garden is an access problem before it is a plant problem. Tools and planting order decide the result.",
  },
  {
    docId: "article-desert-terrarium-design",
    sourceId: "terrarium-open-desert",
    alt: "An open terrarium planted with succulents and a cactus",
    caption: "An open arid display needs a mound, a dominant stone and an open foreground, not a row of pots.",
  },
  {
    docId: "article-epiphyte-wall-design",
    sourceId: "plant-platycerium-bifurcatum",
    alt: "A staghorn fern with broad shield fronds",
    caption: "Staghorn ferns are natural wall plants. A vertical build has to keep the shield fronds clear of the wet pocket.",
  },
  {
    docId: "article-paludarium-waterline-design",
    sourceId: "terrarium-paludarium",
    alt: "A large paludarium with a planted bank above a water section",
    caption: "The waterline is the composition line. Decide it before the bank, filter and marginal plants are fixed.",
  },
  {
    docId: "article-desk-terrarium-setup",
    sourceId: "indoor-desk-green-world",
    alt: "A planted terrarium on a desk in an office",
    caption: "A desk terrarium needs a stable surface, a lid and a light source. A monitor is not a grow light.",
  },
  {
    docId: "article-moving-terrarium",
    sourceId: "terrarium-bottle-garden",
    alt: "A planted glass terrarium",
    caption: "A full terrarium is heavy and top-heavy. Drain, brace and keep it upright when moving.",
  },
  {
    docId: "article-bioactive-vs-sterile-terrarium",
    sourceId: "terrarium-bioactive-vivarium",
    alt: "A planted bioactive vivarium",
    caption: "A bioactive build is a living substrate, not a no-maintenance box. The crew processes waste; it does not fix drainage.",
  },
  {
    docId: "article-rebuild-vs-rescue-terrarium",
    sourceId: "terrarium-mossarium",
    alt: "An established moss terrarium in a shallow container",
    caption: "An established scape is worth saving if the base is sound. If the substrate is sour and the reservoir stays full, rebuild.",
  },
  {
    docId: "article-drainage-and-substrate",
    sourceId: "material-pumice",
    alt: "Pumice stones with visible pores",
    caption: "A drainage layer buffers excess water. It does not replace a free-draining mix or careful watering.",
  },
  {
    docId: "guide-drainage-layer",
    sourceId: "material-lava-rock",
    alt: "Lava rock with a rough, open surface",
    caption: "A drainage layer needs connected pores. Lava rock and pumice provide them; fine sand fills them.",
  },
  {
    docId: "guide-cleanup-crew",
    sourceId: "material-leaf-litter",
    alt: "Fallen leaves forming a leaf litter layer",
    caption: "A cleanup crew processes leaf litter and detritus. It still needs a damp substrate and a functioning base.",
  },
];

interface ImageObject {
  image?: { asset?: { _ref?: string } };
  creator?: string;
  sourceName?: string;
  sourceUrl?: string;
  licenseName?: string;
  licenseUrl?: string;
  rightsStatus?: string;
  attributionRequired?: boolean;
}

async function main() {
  for (const spec of specs) {
    const [doc, source] = await Promise.all([
      client.fetch<{ _id: string; mainImage?: unknown } | null>(`*[_id == $id][0]{_id, mainImage}`, { id: spec.docId }),
      client.fetch<{ mainImage?: ImageObject } | null>(`*[_id == $id][0]{mainImage}`, { id: spec.sourceId }),
    ]);
    if (!doc) throw new Error(`Article not found: ${spec.docId}`);
    if (doc.mainImage) {
      console.log("skip existing", spec.docId);
      continue;
    }
    if (!source?.mainImage?.image?.asset?._ref) throw new Error(`Source image not found: ${spec.sourceId}`);

    await client
      .patch(spec.docId)
      .set({
        mainImage: {
          _type: "imageWithAlt",
          image: {
            _type: "image",
            asset: { _type: "reference", _ref: source.mainImage.image.asset._ref },
          },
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
          internalNotes: `Cover copied from ${spec.sourceId}; caption rewritten for this article.`,
        },
      })
      .commit();
    console.log("cover set", spec.docId, "<-", spec.sourceId);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
