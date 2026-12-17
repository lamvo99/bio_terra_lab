/**
 * Apply the manually reviewed Commons covers in curated-images.ts.
 *
 *   npm run images:curated:dry
 *   npm run images:curated
 *
 * This is intentionally separate from import-images.ts. The automatic
 * importer is useful for bulk discovery, but a file title match is not proof
 * that the photograph shows the right subject. Every entry here was opened
 * and checked before it was added.
 */

import { resolve } from "node:path";
import { config as loadEnv } from "dotenv";
import { createClient } from "@sanity/client";
import { curatedImages } from "./curated-images";

loadEnv({ path: resolve(process.cwd(), ".env.local") });
loadEnv({ path: resolve(process.cwd(), ".env"), override: false });

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "ild69yhn";
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";
const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION ?? "2026-05-25";
const token = process.env.SANITY_API_TOKEN;
const dryRun = process.argv.includes("--dry-run");
const force = process.argv.includes("--force");

const COMMONS_API = "https://commons.wikimedia.org/w/api.php";
const UA = "BioTerraLabImageImporter/1.0 (educational project; contact qingxun5201314@gmail.com)";
const VERIFIED_AT = "2026-12-07";

type RightsStatus = "public_domain" | "cc0" | "cc_by" | "cc_by_sa";

interface CommonsInfo {
  title: string;
  width: number;
  height: number;
  mime: string;
  thumbUrl: string;
  descriptionUrl: string;
  licenseName: string;
  licenseUrl: string;
  rightsStatus: RightsStatus;
  artist: string;
}

function stripHtml(value?: string): string {
  return (value ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function licenceStatus(name: string): RightsStatus | null {
  if (/^cc0/i.test(name)) return "cc0";
  if (/^public domain/i.test(name)) return "public_domain";
  if (/^cc by-sa/i.test(name)) return "cc_by_sa";
  if (/^cc by/i.test(name)) return "cc_by";
  return null;
}

async function fetchCommons(titles: string[]): Promise<Map<string, CommonsInfo>> {
  const params = new URLSearchParams({
    action: "query",
    titles: titles.join("|"),
    prop: "imageinfo",
    iiprop: "url|extmetadata|mime|size",
    iiurlwidth: "1800",
    format: "json",
    origin: "*",
  });

  const response = await fetch(`${COMMONS_API}?${params.toString()}`, { headers: { "User-Agent": UA } });
  if (!response.ok) throw new Error(`Commons request failed: ${response.status}`);

  const data = (await response.json()) as {
    query?: {
      pages?: Record<
        string,
        { title: string; imageinfo?: Array<Record<string, unknown>> }
      >;
    };
  };

  const result = new Map<string, CommonsInfo>();
  for (const page of Object.values(data.query?.pages ?? {})) {
    const info = page.imageinfo?.[0] as
      | {
          width?: number;
          height?: number;
          mime?: string;
          thumburl?: string;
          descriptionurl?: string;
          extmetadata?: Record<string, { value?: string }>;
        }
      | undefined;
    if (!info?.thumburl || !info.descriptionurl) continue;
    const meta = info.extmetadata ?? {};
    const licenseName = (meta.LicenseShortName?.value ?? "").trim();
    const rightsStatus = licenceStatus(licenseName);
    if (!rightsStatus) continue;
    result.set(page.title, {
      title: page.title,
      width: info.width ?? 0,
      height: info.height ?? 0,
      mime: info.mime ?? "image/jpeg",
      thumbUrl: info.thumburl,
      descriptionUrl: info.descriptionurl,
      licenseName,
      licenseUrl: (meta.LicenseUrl?.value ?? "").trim(),
      rightsStatus,
      artist: stripHtml(meta.Artist?.value),
    });
  }
  return result;
}

async function main() {
  if (!token && !dryRun) throw new Error("SANITY_API_TOKEN is missing.");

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

  const titles = curatedImages.map((item) => item.fileTitle);
  const commons = await fetchCommons(titles);

  console.log(`Curated image import — ${dryRun ? "DRY RUN" : "WRITE"} — ${curatedImages.length} records`);

  for (const item of curatedImages) {
    const info = commons.get(item.fileTitle);
    if (!info) {
      console.log(`  SKIP  ${item.docId} — Commons file or licence not available`);
      continue;
    }
    if (info.width < 900 || info.height < 600) {
      console.log(`  SKIP  ${item.docId} — ${info.width}x${info.height} is below the 900x600 minimum`);
      continue;
    }
    if (!/^image\/(jpeg|png|webp)$/.test(info.mime)) {
      console.log(`  SKIP  ${item.docId} — unsupported mime ${info.mime}`);
      continue;
    }

    const doc = await client.fetch<{ _id: string; mainImage?: { image?: { asset?: { _ref?: string } } } } | null>(
      `*[_id == $id][0]{_id, mainImage}`,
      { id: item.docId },
    );
    if (!doc) {
      console.log(`  SKIP  ${item.docId} — document not found`);
      continue;
    }
    if (!force && doc.mainImage?.image?.asset?._ref) {
      console.log(`  SKIP  ${item.docId} — already has a cover image`);
      continue;
    }

    console.log(
      `  ${dryRun ? "PLAN " : "IMPORT"} ${item.docId} <- ${info.title} (${info.licenseName}, ${info.width}x${info.height})`,
    );
    if (dryRun) continue;

    const imageResponse = await fetch(info.thumbUrl, { headers: { "User-Agent": UA } });
    if (!imageResponse.ok) throw new Error(`Download failed for ${info.title}: ${imageResponse.status}`);
    const buffer = Buffer.from(await imageResponse.arrayBuffer());
    const extension = info.mime === "image/png" ? "png" : info.mime === "image/webp" ? "webp" : "jpg";
    const asset = await client.assets.upload("image", buffer, {
      filename: `${item.docId}.${extension}`,
      contentType: info.mime,
    });

    await client
      .patch(item.docId)
      .set({
        mainImage: {
          _type: "imageWithAlt",
          image: {
            _type: "image",
            asset: { _type: "reference", _ref: asset._id },
          },
          alt: item.alt,
          caption: item.caption,
          creator: item.creator ?? (info.artist || undefined),
          sourceName: "Wikimedia Commons",
          sourceUrl: info.descriptionUrl,
          licenseName: info.licenseName,
          licenseUrl: info.licenseUrl || undefined,
          rightsStatus: info.rightsStatus,
          attributionRequired: !["cc0", "public_domain"].includes(info.rightsStatus),
          verificationState: "editor_verified",
          verifiedAt: VERIFIED_AT,
          internalNotes: [
            `Curated from ${info.title}.`,
            item.note,
            "The file was opened and checked against the record before import.",
          ]
            .filter(Boolean)
            .join(" "),
        },
      })
      .commit();
    console.log(`  OK    ${item.docId} — asset ${asset._id}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
