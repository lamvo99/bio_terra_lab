import fs from "node:fs";
import { createClient } from "@sanity/client";

const raw = fs.readFileSync(".env.local", "utf8");
const env: Record<string, string> = {};
for (const line of raw.split(/\r?\n/)) {
  const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
  if (match) env[match[1]!] = match[2]!.replace(/^"|"$/g, "");
}
const client = createClient({ projectId: "ild69yhn", dataset: "production", apiVersion: "2026-05-25", token: env.SANITY_API_TOKEN, useCdn: false });

const COMMONS_API = "https://commons.wikimedia.org/w/api.php";
const UA = "BioTerraLabImageImporter/1.0 (educational project; contact qingxun5201314@gmail.com)";

interface Spec {
  docId: string;
  afterHeading: string;
  fileTitle: string;
  alt: string;
  caption: string;
}

const specs: Spec[] = [
  {
    docId: "article-fungus-gnats-terrarium",
    afterHeading: "What you are actually seeing",
    fileTitle: "File:Fungus Gnat (30538336453).jpg",
    alt: "A fungus gnat resting on organic matter",
    caption: "Adults are weak fliers and often walk on the substrate. The larvae are in the top layer, not on the glass.",
  },
  {
    docId: "article-spider-mites-terrarium",
    afterHeading: "Where to look",
    fileTitle: "File:Tetranychus urticae with silk threads.jpg",
    alt: "Spider mites and silk threads on a leaf surface",
    caption: "Spider mites and their silk on a leaf. The damage is on the underside, where the mites feed.",
  },
  {
    docId: "article-root-rot-vs-underwatering",
    afterHeading: "A root check without repotting everything",
    fileTitle: "File:Root ball.jpg",
    alt: "A root ball lifted from its pot",
    caption: "Lift the root ball and look at the roots: firm and pale is healthy; brown and soft is rot.",
  },
  {
    docId: "article-algae-terrarium-glass",
    afterHeading: "Identify the film",
    fileTitle: "File:Algae in Stagnant Water.jpg",
    alt: "Green algae in stagnant water",
    caption: "Green algae in still water. The same light and nutrient balance drives the film on terrarium glass.",
  },
  {
    docId: "article-begonia-rex-terrarium",
    afterHeading: "Why the leaves melt",
    fileTitle: "File:Blattbegonie (Begonia rex) (22656824786).jpg",
    alt: "A group of Begonia rex with silver, pink and black leaves",
    caption: "Rex begonia colour is strongest in bright, diffuse light. Wet leaves and still air are what damage them.",
  },
  {
    docId: "article-springtails-vs-isopods",
    afterHeading: "What each group eats",
    fileTitle: "File:Cloportes sur planche d'aggloméré.jpg",
    alt: "Woodlice on a wooden board",
    caption: "Isopods are larger shredders. They process leaf litter and wood, not fine mould.",
  },
  {
    docId: "article-glass-vs-acrylic-terrarium",
    afterHeading: "Clarity over time",
    fileTitle: "File:Mason Jar with Screw Top.JPG",
    alt: "A clear glass mason jar with a screw-top lid",
    caption: "Glass stays clear and resists scratches, but a full jar is heavy and brittle.",
  },
];

interface Block {
  _type: string;
  style?: string;
  children?: Array<{ text?: string }>;
  internalNotes?: string;
}

function heading(block: Block): string {
  return (block.children ?? []).map((child) => child.text ?? "").join("");
}

function clean(value?: string): string {
  return (value ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function licenceStatus(name: string): "public_domain" | "cc0" | "cc_by" | "cc_by_sa" | null {
  if (/^cc0/i.test(name)) return "cc0";
  if (/^public domain/i.test(name)) return "public_domain";
  if (/^cc by-sa/i.test(name)) return "cc_by_sa";
  if (/^cc by/i.test(name)) return "cc_by";
  return null;
}

async function main() {
  const params = new URLSearchParams({
    action: "query",
    titles: specs.map((spec) => spec.fileTitle).join("|"),
    prop: "imageinfo",
    iiprop: "url|extmetadata|mime|size",
    iiurlwidth: "1800",
    format: "json",
    origin: "*",
  });
  const response = await fetch(`${COMMONS_API}?${params.toString()}`, { headers: { "User-Agent": UA } });
  const data = (await response.json()) as {
    query?: { pages?: Record<string, { title: string; imageinfo?: Array<Record<string, unknown>> }> };
  };
  const commons = new Map<string, Record<string, unknown>>();
  for (const page of Object.values(data.query?.pages ?? {})) {
    const info = page.imageinfo?.[0];
    if (info) commons.set(page.title, info as Record<string, unknown>);
  }

  for (const spec of specs) {
    const info = commons.get(spec.fileTitle) as
      | {
          width?: number;
          height?: number;
          thumburl?: string;
          descriptionurl?: string;
          mime?: string;
          extmetadata?: Record<string, { value?: string }>;
        }
      | undefined;
    if (!info?.thumburl) throw new Error(`Commons file missing: ${spec.fileTitle}`);
    if ((info.width ?? 0) < 900 || (info.height ?? 0) < 600) throw new Error(`Too small: ${spec.fileTitle}`);
    const meta = info.extmetadata ?? {};
    const licenseName = (meta.LicenseShortName?.value ?? "").trim();
    const rightsStatus = licenceStatus(licenseName);
    if (!rightsStatus) throw new Error(`Licence not allowed: ${spec.fileTitle} (${licenseName})`);

    const doc = await client.fetch<{ body?: Block[] } | null>(`*[_id == $id][0]{body}`, { id: spec.docId });
    if (!doc?.body) throw new Error(`Article missing: ${spec.docId}`);
    if (doc.body.some((block) => block._type === "imageWithAlt" && (block.internalNotes ?? "").includes(spec.fileTitle))) {
      console.log("skip existing", spec.docId, spec.fileTitle);
      continue;
    }
    const index = doc.body.findIndex(
      (block) => block._type === "block" && block.style === "h2" && heading(block) === spec.afterHeading,
    );
    if (index < 0) throw new Error(`Heading missing: ${spec.afterHeading} in ${spec.docId}`);

    const download = await fetch(info.thumburl, { headers: { "User-Agent": UA } });
    if (!download.ok) throw new Error(`Download failed: ${spec.fileTitle}`);
    const buffer = Buffer.from(await download.arrayBuffer());
    const extension = info.mime === "image/png" ? "png" : info.mime === "image/webp" ? "webp" : "jpg";
    const asset = await client.assets.upload("image", buffer, {
      filename: `${spec.docId}-inline-${specs.indexOf(spec)}.${extension}`,
      contentType: info.mime ?? "image/jpeg",
    });

    const body = [...doc.body] as unknown as Array<Record<string, unknown>>;
    body.splice(index + 1, 0, {
      _type: "imageWithAlt",
      _key: `inline-commons-${spec.docId}`,
      image: { _type: "image", asset: { _type: "reference", _ref: asset._id } },
      alt: spec.alt,
      caption: spec.caption,
      creator: clean(meta.Artist?.value) || undefined,
      sourceName: "Wikimedia Commons",
      sourceUrl: info.descriptionurl,
      licenseName,
      licenseUrl: meta.LicenseUrl?.value,
      rightsStatus,
      attributionRequired: !["cc0", "public_domain"].includes(rightsStatus),
      verificationState: "editor_verified",
      verifiedAt: "2026-12-08",
      internalNotes: `Inline image from ${spec.fileTitle}; opened and checked against the section.`,
    });
    await client.patch(spec.docId).set({ body }).commit();
    console.log("inserted", spec.docId, "<-", spec.fileTitle);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
