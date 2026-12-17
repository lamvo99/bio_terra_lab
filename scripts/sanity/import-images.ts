/**
 * Import verified, freely licensed photography from Wikimedia Commons.
 *
 * Only files whose Commons metadata declares a CC0, public-domain, CC BY or
 * CC BY-SA licence are accepted. File titles, creators, licence names and
 * source URLs are stored in Sanity; nothing is hardcoded in the frontend.
 *
 *   npm run images:import:dry
 *   npm run images:import
 *   npm run images:import -- --type=plant --limit=5
 *   npm run images:import -- --force
 */

import { resolve } from "node:path";
import { config as loadEnv } from "dotenv";
import { createClient } from "@sanity/client";

loadEnv({ path: resolve(process.cwd(), ".env.local") });
loadEnv({ path: resolve(process.cwd(), ".env"), override: false });

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "ild69yhn";
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";
const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION ?? "2026-05-25";
const token = process.env.SANITY_API_TOKEN;

const dryRun = process.argv.includes("--dry-run");
const force = process.argv.includes("--force");
const typeArg = process.argv.find((arg) => arg.startsWith("--type="))?.split("=")[1];
const idArg = process.argv.find((arg) => arg.startsWith("--id="))?.split("=")[1];
const termOverride = process.argv.find((arg) => arg.startsWith("--term="))?.slice("--term=".length);
const clearOnly = process.argv.includes("--clear");
const offsetArg = Number(process.argv.find((arg) => arg.startsWith("--offset="))?.split("=")[1] ?? 0);
const limitArg = Number(process.argv.find((arg) => arg.startsWith("--limit="))?.split("=")[1] ?? 0);

const COMMONS_API = "https://commons.wikimedia.org/w/api.php";
const UA = "BioTerraLabImageImporter/1.0 (educational project; contact qingxun5201314@gmail.com)";
const BLOCKLIST = /film|movie|poster|title card|logo|map|diagram|drawing|illustration|painting|cover|screenshot|stamp/i;

type RightsStatus = "public_domain" | "cc0" | "cc_by" | "cc_by_sa";

interface CommonsMeta {
  LicenseShortName?: { value?: string };
  LicenseUrl?: { value?: string };
  Artist?: { value?: string };
  ImageDescription?: { value?: string };
}

interface CommonsCandidate {
  title: string;
  fileTitle: string;
  url: string;
  thumbUrl: string;
  descriptionUrl: string;
  width: number;
  height: number;
  mime: string;
  licenseName: string;
  licenseUrl: string;
  rightsStatus: RightsStatus;
  creator: string;
  size: number;
}

interface Target {
  _id: string;
  _type: string;
  title: string;
  scientificName?: string;
  summary?: string;
  slug?: { current?: string };
  mainImage?: { image?: { asset?: { _ref?: string } } };
  category?: { title?: string } | null;
}

const MATERIAL_QUERIES: Record<string, string> = {
  "material-sphagnum-moss": "Sphagnum moss",
  "material-peat-moss": "peat moss",
  "material-coco-coir": "coconut coir",
  "material-orchiata-bark": "pine bark mulch",
  "material-akadama": "akadama soil",
  "material-pumice": "pumice",
  "material-perlite": "perlite",
  "material-vermiculite": "vermiculite",
  "material-activated-charcoal": "activated carbon",
  "material-leaf-litter": "leaf litter forest floor",
  "material-horticultural-sand": "horticultural sand",
  "material-peat-free-compost": "potting compost",
  "material-cork-bark": "cork bark",
  "material-driftwood": "driftwood",
  "material-dragon-stone": "dragon stone aquarium",
  "material-seiryu-stone": "seiryu stone",
  "material-lava-rock": "lava rock",
  "material-aquarium-silicone": "silicone sealant",
  "material-cyanoacrylate-gel": "cyanoacrylate adhesive",
  "material-fibreglass-mesh": "fibreglass mesh",
};

const ECOSYSTEM_QUERIES: Record<string, string> = {
  "terrarium-closed-tropical": "closed terrarium",
  "terrarium-open-desert": "succulent terrarium",
  "terrarium-semi-open-temperate": "terrarium ferns",
  "terrarium-mossarium": "moss terrarium",
  "terrarium-paludarium": "paludarium",
  "terrarium-bioactive-vivarium": "vivarium plants",
  "terrarium-bottle-garden": "bottle garden terrarium",
  "terrarium-miniature-forest": "terrarium forest",
};

const INDOOR_QUERIES: Record<string, string> = {
  "indoor-desk-green-world": "desk plants",
  "indoor-shelf-ecosystem": "plants on shelf",
  "indoor-window-side-scene": "houseplants window",
  "indoor-living-room-focal-piece": "houseplants living room",
  "indoor-miniature-forest-display": "miniature forest terrarium",
  "indoor-low-light-apartment": "houseplants apartment",
};

interface ImportReportRow {
  id: string;
  type: string;
  title: string;
  status: "imported" | "would-import" | "skipped-existing" | "no-candidate" | "error";
  file?: string;
  license?: string;
  url?: string;
  reason?: string;
}

function allowedLicense(meta: CommonsMeta): { name: string; url: string; status: RightsStatus } | null {
  const name = (meta.LicenseShortName?.value ?? "").trim();
  const url = (meta.LicenseUrl?.value ?? "").trim();
  if (!name) return null;
  if (/^cc0/i.test(name)) return { name, url: url || "https://creativecommons.org/publicdomain/zero/1.0/", status: "cc0" };
  if (/^public domain/i.test(name)) return { name, url, status: "public_domain" };
  if (/^cc by-sa/i.test(name)) return { name, url, status: "cc_by_sa" };
  if (/^cc by/i.test(name)) return { name, url, status: "cc_by" };
  return null;
}

function stripHtml(value?: string): string {
  return (value ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function cleanFileTitle(title: string): string {
  return title
    .replace(/^File:/i, "")
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function ascii(value: string): string {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
}

async function commonsSearch(term: string, limit = 20): Promise<CommonsCandidate[]> {
  const params = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrsearch: `filetype:bitmap ${term}`,
    gsrnamespace: "6",
    gsrlimit: String(limit),
    prop: "imageinfo",
    iiprop: "url|extmetadata|mime|size",
    iiurlwidth: "1800",
    format: "json",
    origin: "*",
  });

  const response = await fetch(`${COMMONS_API}?${params.toString()}`, {
    headers: { "User-Agent": UA },
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`Commons search failed: ${response.status}`);

  const data = (await response.json()) as {
    query?: { pages?: Record<string, { title: string; imageinfo?: Array<Record<string, unknown>> }> };
  };

  const pages = Object.values(data.query?.pages ?? {});
  const results: CommonsCandidate[] = [];

  for (const page of pages) {
    const info = page.imageinfo?.[0] as
      | {
          url?: string;
          thumburl?: string;
          descriptionurl?: string;
          width?: number;
          height?: number;
          mime?: string;
          size?: number;
          extmetadata?: CommonsMeta;
        }
      | undefined;
    if (!info?.thumburl || !info.descriptionurl) continue;
    if (!/^image\/(jpeg|png|webp)$/.test(info.mime ?? "")) continue;
    if ((info.width ?? 0) < 900 || (info.height ?? 0) < 600) continue;

    const licence = allowedLicense(info.extmetadata ?? {});
    if (!licence) continue;

    const title = cleanFileTitle(page.title);
    if (BLOCKLIST.test(title)) continue;

    results.push({
      title,
      fileTitle: page.title,
      url: info.url ?? "",
      thumbUrl: info.thumburl,
      descriptionUrl: info.descriptionurl,
      width: info.width ?? 0,
      height: info.height ?? 0,
      mime: info.mime ?? "",
      licenseName: licence.name,
      licenseUrl: licence.url,
      rightsStatus: licence.status,
      creator: stripHtml(info.extmetadata?.Artist?.value).slice(0, 160),
      size: info.size ?? 0,
    });
  }

  return results;
}

function pickCandidate(
  candidates: CommonsCandidate[],
  options: { mustInclude?: string[]; topicWords?: string[]; used: Set<string>; offset?: number },
): CommonsCandidate | null {
  const { mustInclude = [], topicWords = [], used, offset = 0 } = options;
  const filtered = candidates.filter((candidate) => {
    if (used.has(candidate.fileTitle)) return false;
    const haystack = ascii(candidate.title).toLowerCase();
    if (mustInclude.some((token) => !haystack.includes(ascii(token).toLowerCase()))) return false;
    if (topicWords.length > 0 && !topicWords.some((word) => haystack.includes(ascii(word).toLowerCase()))) return false;
    return true;
  });
  return filtered[offset] ?? filtered[0] ?? null;
}

function buildMainImage(candidate: CommonsCandidate, alt: string, caption: string) {
  return {
    _type: "imageWithAlt",
    image: {
      _type: "image",
      asset: { _type: "reference", _ref: "" },
    },
    alt,
    caption,
    creator: candidate.creator || undefined,
    sourceName: "Wikimedia Commons",
    sourceUrl: candidate.descriptionUrl,
    licenseName: candidate.licenseName,
    licenseUrl: candidate.licenseUrl || undefined,
    rightsStatus: candidate.rightsStatus,
    attributionRequired: !["cc0", "public_domain"].includes(candidate.rightsStatus),
    internalNotes: `Imported from ${candidate.fileTitle}. Identification follows the Commons file title and categories; spot-check before relying on it as a species record.`,
  };
}

async function main() {
  if (!token && !dryRun) throw new Error("SANITY_API_TOKEN is missing.");
  if (clearOnly && !idArg) throw new Error("--clear requires an explicit --id so documents cannot be wiped in bulk.");

  const client = createClient({
    projectId,
    dataset,
    apiVersion,
    token,
    useCdn: false,
    perspective: "raw",
    timeout: 30_000,
    maxRetries: 2,
  });

  const types = typeArg
    ? [typeArg]
    : ["plant", "material", "terrariumType", "guide", "article"];

  let docs: Target[];
  if (idArg) {
    const doc = await client.fetch<Target | null>(
      `*[_id == $id][0]{
        _id, _type, title, scientificName, summary, slug, mainImage, "category": category->{title}
      }`,
      { id: idArg },
    );
    docs = doc ? [doc] : [];
  } else {
    docs = await client.fetch<Target[]>(
      `*[_type in $types && status == "published"] | order(_type asc, title asc){
        _id, _type, title, scientificName, summary, slug, mainImage, "category": category->{title}
      }`,
      { types },
    );
  }

  const targets = limitArg > 0 ? docs.slice(0, limitArg) : docs;
  const report: ImportReportRow[] = [];
  const usedFiles = new Set<string>();

  console.log(`Image import — ${dryRun ? "DRY RUN" : "WRITE"} — ${targets.length} ${types.join(", ")} documents`);

  for (const doc of targets) {
    if (clearOnly) {
      if (!dryRun) await client.patch(doc._id).unset(["mainImage"]).commit();
      report.push({ id: doc._id, type: doc._type, title: doc.title, status: "imported", reason: "mainImage cleared" });
      console.log(`  cleared        ${doc._type.padEnd(14)} ${doc.title}`);
      continue;
    }

    if (!force && doc.mainImage?.image?.asset?._ref) {
      report.push({ id: doc._id, type: doc._type, title: doc.title, status: "skipped-existing" });
      continue;
    }

    try {
      let term = "";
      let mustInclude: string[] = [];
      let topicWords: string[] = [];
      let alt = "";
      let caption = "";

      if (doc._type === "plant") {
        const scientific = (doc.scientificName ?? doc.title).replace(/['"‘’]/g, "").trim();
        const parts = scientific.split(/\s+/).filter(Boolean);
        if (parts.length < 2) {
          report.push({ id: doc._id, type: doc._type, title: doc.title, status: "no-candidate", reason: "No binomial name to verify against." });
          continue;
        }
        term = `${parts[0]} ${parts[1]}`;
        mustInclude = parts.slice(0, 2);
        alt = `${doc.title} (${scientific}) in cultivation`;
        caption = "Reference photograph from Wikimedia Commons. Identification follows the source file; verify against your own specimen.";
      } else if (doc._type === "material") {
        term = MATERIAL_QUERIES[doc._id] ?? doc.title;
        mustInclude = term.split(/\s+/).filter((word) => word.length > 3);
        alt = `${doc.title} — reference photograph`;
        caption = "Material reference photograph from Wikimedia Commons. Appearance varies by batch and supplier.";
      } else if (doc._type === "terrariumType") {
        term = ECOSYSTEM_QUERIES[doc._id] ?? doc.title;
        topicWords = ["terrarium", "paludarium", "vivarium", "aquascape", "moss", "bottle garden", "forest"];
        alt = `${doc.title} — representative planted enclosure`;
        caption = "Representative photograph of this ecosystem type from Wikimedia Commons. It is not the exact build shown in any plan.";
      } else if (doc._type === "indoorGreenSpace") {
        term = INDOOR_QUERIES[doc._id] ?? doc.title;
        topicWords = ["plant", "houseplant", "interior", "room", "window", "terrarium", "shelf"];
        alt = `${doc.title} — representative interior photograph`;
        caption = "Representative interior photograph from Wikimedia Commons. It illustrates the concept, not a specific BioTerraLab installation.";
      } else if (doc._type === "guide") {
        const haystack = `${doc.title} ${doc.summary ?? ""}`.toLowerCase();
        term = haystack.includes("moss")
          ? "moss terrarium"
          : haystack.includes("paludarium")
            ? "paludarium"
            : haystack.includes("fern")
              ? "fern terrarium"
              : haystack.includes("drainage") || haystack.includes("substrate")
                ? "terrarium substrate"
                : haystack.includes("container")
                  ? "glass terrarium"
                  : "planted terrarium";
        topicWords = ["terrarium", "paludarium", "vivarium", "moss", "fern", "plant"];
        alt = "A planted miniature ecosystem, representative of the techniques in this guide";
        caption = "Editorial reference photograph from Wikimedia Commons. It illustrates the general technique, not the reader's exact build.";
      } else if (doc._type === "article") {
        const haystack = `${doc.title} ${doc.summary ?? ""}`.toLowerCase();
        term = haystack.includes("paludarium")
          ? "paludarium"
          : haystack.includes("moss")
            ? "moss garden"
            : haystack.includes("fern")
              ? "fern terrarium"
              : haystack.includes("mold") || haystack.includes("mould")
                ? "terrarium condensation"
                : haystack.includes("drainage") || haystack.includes("substrate")
                  ? "terrarium substrate"
                  : haystack.includes("open") || haystack.includes("closed")
                    ? "terrarium glass"
                    : "planted terrarium";
        topicWords = ["terrarium", "paludarium", "vivarium", "moss", "fern", "plant", "glass"];
        alt = "A planted glass terrarium, representative of the subject of this article";
        caption = "Editorial reference photograph from Wikimedia Commons. It is illustrative and does not depict a specific BioTerraLab build.";
      }

      const searchTerm = termOverride ?? term;
      if (termOverride) {
        term = termOverride;
        mustInclude = termOverride.split(/\s+/).filter((word) => word.length > 3);
        topicWords = [];
      }
      const candidates = await commonsSearch(searchTerm);
      const candidate = pickCandidate(candidates, { mustInclude, topicWords, used: usedFiles, offset: offsetArg });
      if (!candidate) {
        report.push({ id: doc._id, type: doc._type, title: doc.title, status: "no-candidate", reason: `No licensed image matching “${term}”.` });
        continue;
      }

      usedFiles.add(candidate.fileTitle);

      // Alt text must describe the actual file we selected, not the editorial intent.
      if (doc._type === "plant") {
        alt = `${doc.title} (${doc.scientificName ?? doc.title}) — ${candidate.title}`;
      } else if (doc._type === "material") {
        alt = `${doc.title} — ${candidate.title}`;
      } else {
        alt = `${candidate.title} — representative photograph`;
      }

      if (dryRun) {
        report.push({
          id: doc._id,
          type: doc._type,
          title: doc.title,
          status: "would-import",
          file: candidate.title,
          license: candidate.licenseName,
          url: candidate.descriptionUrl,
        });
        console.log(`  would import  ${doc._type.padEnd(14)} ${doc.title}  <-  ${candidate.title} (${candidate.licenseName})`);
        continue;
      }

      const imageResponse = await fetch(candidate.thumbUrl, {
        headers: { "User-Agent": UA },
        signal: AbortSignal.timeout(60_000),
      });
      if (!imageResponse.ok) throw new Error(`Download failed: ${imageResponse.status}`);
      const buffer = Buffer.from(await imageResponse.arrayBuffer());
      if (buffer.length < 8_000) throw new Error("Downloaded image is unexpectedly small.");

      const ext = candidate.mime.includes("png") ? "png" : candidate.mime.includes("webp") ? "webp" : "jpg";
      const slug = doc.slug?.current ?? doc._id.replace(/^[a-z]+-/, "");
      const asset = await client.assets.upload("image", buffer, {
        filename: `${slug}-${Date.now().toString(36)}.${ext}`,
        title: candidate.title,
        description: caption || `Reference photograph for ${doc.title}`,
        source: { name: "Wikimedia Commons", id: candidate.fileTitle, url: candidate.descriptionUrl },
      });

      const mainImage = buildMainImage(candidate, alt, caption);
      mainImage.image.asset._ref = asset._id;

      const patch: Record<string, unknown> = { mainImage };

      // Ecosystem records also receive a small gallery from distinct files.
      if (doc._type === "terrariumType") {
        const extra = candidates
          .filter((item) => item.fileTitle !== candidate.fileTitle && !usedFiles.has(item.fileTitle))
          .slice(0, 2);
        if (extra.length > 0) {
          const galleryItems = extra.map((item, index) => {
            usedFiles.add(item.fileTitle);
            return {
              _type: "imageWithAlt",
              _key: `gallery-${index}`,
              image: { _type: "image", asset: { _type: "reference", _ref: "" } },
              alt: `${doc.title} — additional view`,
              caption: "Additional view of this ecosystem type from Wikimedia Commons.",
              creator: item.creator || undefined,
              sourceName: "Wikimedia Commons",
              sourceUrl: item.descriptionUrl,
              licenseName: item.licenseName,
              licenseUrl: item.licenseUrl || undefined,
              rightsStatus: item.rightsStatus,
              attributionRequired: !["cc0", "public_domain"].includes(item.rightsStatus),
            };
          });
          await uploadGallery(client, doc._id, galleryItems, extra);
          const uploaded = galleryItems.filter(
            (item) => (item.image as { asset: { _ref: string } }).asset._ref.length > 0,
          );
          if (uploaded.length > 0) patch.gallery = uploaded;
        }
      }

      await client.patch(doc._id).set(patch).commit();
      report.push({
        id: doc._id,
        type: doc._type,
        title: doc.title,
        status: "imported",
        file: candidate.title,
        license: candidate.licenseName,
        url: candidate.descriptionUrl,
      });
      console.log(`  imported       ${doc._type.padEnd(14)} ${doc.title}  <-  ${candidate.title} (${candidate.licenseName})`);
      await new Promise((resolve) => setTimeout(resolve, 250));
    } catch (error) {
      report.push({
        id: doc._id,
        type: doc._type,
        title: doc.title,
        status: "error",
        reason: error instanceof Error ? error.message.slice(0, 200) : String(error),
      });
      console.error(`  error          ${doc._type} ${doc.title}: ${error instanceof Error ? error.message : error}`);
      const body = (error as { response?: { body?: unknown } }).response?.body;
      if (body) console.error(`  detail         ${JSON.stringify(body).slice(0, 1200)}`);
    }
  }

  // Homepage hero
  if ((!typeArg && !idArg) || typeArg === "siteSettings") {
    try {
      const settings = await client.fetch<{ _id: string; heroImage?: { image?: { asset?: { _ref?: string } } } } | null>(
        `*[_type == "siteSettings"][0]{_id, heroImage}`,
      );
      if (settings && (force || !settings.heroImage?.image?.asset?._ref)) {
        const candidates = await commonsSearch("planted terrarium glass");
        const candidate = pickCandidate(candidates, { used: usedFiles, topicWords: ["terrarium"] });
        if (candidate) {
          if (dryRun) {
            report.push({ id: settings._id, type: "siteSettings", title: "Homepage hero", status: "would-import", file: candidate.title, license: candidate.licenseName, url: candidate.descriptionUrl });
          } else {
            const imageResponse = await fetch(candidate.thumbUrl, {
              headers: { "User-Agent": UA },
              signal: AbortSignal.timeout(60_000),
            });
            if (imageResponse.ok) {
              const buffer = Buffer.from(await imageResponse.arrayBuffer());
              const asset = await client.assets.upload("image", buffer, {
                filename: `homepage-hero-${Date.now().toString(36)}.jpg`,
                title: candidate.title,
                description: "Homepage hero reference photograph",
                source: { name: "Wikimedia Commons", id: candidate.fileTitle, url: candidate.descriptionUrl },
              });
              const heroImage = buildMainImage(
                candidate,
                "A planted glass terrarium with ferns and broad-leaved plants in soft light",
                "Homepage hero photograph from Wikimedia Commons. Representative of a planted miniature ecosystem.",
              );
              heroImage.image.asset._ref = asset._id;
              await client.patch(settings._id).set({ heroImage, heroLabel: "A living field guide to miniature ecosystems" }).commit();
              report.push({ id: settings._id, type: "siteSettings", title: "Homepage hero", status: "imported", file: candidate.title, license: candidate.licenseName, url: candidate.descriptionUrl });
            }
          }
        }
      }
    } catch (error) {
      console.error("Hero import failed", error instanceof Error ? error.message : error);
    }
  }

  const counts = report.reduce<Record<string, number>>((acc, row) => {
    acc[row.status] = (acc[row.status] ?? 0) + 1;
    return acc;
  }, {});

  console.log("\nSummary", counts);
  const fs = await import("node:fs");
  fs.writeFileSync(
    resolve(process.cwd(), "docs/image-import-report.json"),
    JSON.stringify({ generatedAt: new Date().toISOString(), dryRun, counts, rows: report }, null, 2),
  );
  console.log("Report written to docs/image-import-report.json");
}

async function uploadGallery(
  client: ReturnType<typeof createClient>,
  docId: string,
  gallery: Record<string, unknown>[],
  candidates: CommonsCandidate[],
) {
  for (let index = 0; index < gallery.length; index += 1) {
    const item = gallery[index];
    const candidate = candidates[index];
    if (!item || !candidate) continue;
    const response = await fetch(candidate.thumbUrl, {
      headers: { "User-Agent": UA },
      signal: AbortSignal.timeout(60_000),
    });
    if (!response.ok) continue;
    const buffer = Buffer.from(await response.arrayBuffer());
    const asset = await client.assets.upload("image", buffer, {
      filename: `${docId.replace(/^terrarium-/, "")}-gallery-${index + 1}-${Date.now().toString(36)}.jpg`,
      title: candidate.title,
      description: `Gallery image for ${docId}`,
      source: { name: "Wikimedia Commons", id: candidate.fileTitle, url: candidate.descriptionUrl },
    });
    const imageField = item.image as { asset: { _ref: string } };
    imageField.asset._ref = asset._id;
  }
}

main().catch((error) => {
  console.error("Image import failed", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
