import { config } from "dotenv";
import { createClient } from "@sanity/client";
import { writeFileSync, mkdirSync } from "node:fs";

config({ path: ".env.local" });

const apply = process.argv.includes("--apply");
const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "ild69yhn",
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production",
  apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION ?? "2026-05-25",
  token: process.env.SANITY_API_TOKEN,
  useCdn: false,
  perspective: "raw",
});

interface Row {
  _id: string;
  _type: string;
  title?: string;
  term?: string;
  scientificName?: string;
  mainImage?: { alt?: string | null; image?: { asset?: { _ref?: string } | null } | null } | null;
  gallery?: { alt?: string | null; image?: { asset?: { _ref?: string } | null } | null }[] | null;
}

function weakAlt(alt?: string | null): boolean {
  if (!alt) return true;
  const value = alt.trim();
  if (value.length < 14) return true;
  if (/\.(jpe?g|png|webp|tiff?)$/i.test(value)) return true;
  if (/\b[0-9a-f]{8,}\b/i.test(value)) return true;
  if (/\b[A-Za-z]+[-_]\d+[A-Za-z0-9-]*\b/.test(value) && value.split(" ").length <= 3) return true;
  if (/^(img|dsc|pexels|unsplash|wikimedia|file)[-_ ]/i.test(value)) return true;
  if (/representative photograph/i.test(value) && value.split(" ").length < 8) return true;
  return false;
}

function altFor(row: Row): string {
  const title = row.title ?? row.term ?? "BioTerraLab record";
  if (row._type === "plant") return `${title} (${row.scientificName ?? "species"}) — botanical reference photograph`;
  if (row._type === "material") return `${title} — material reference photograph`;
  if (row._type === "terrariumType") return `${title} — representative planted enclosure`;
  if (row._type === "scape") return `${title} — build reference photograph`;
  if (row._type === "indoorGreenSpace") return `${title} — interior reference photograph`;
  if (row._type === "problem") return `${title} — symptom reference photograph`;
  if (row._type === "guide") return `${title} — guide reference photograph`;
  if (row._type === "article") return `${title} — article reference photograph`;
  return `${title} — reference photograph`;
}

async function main() {
const rows = await client.fetch<Row[]>(`*[_type in ["plant","material","terrariumType","scape","guide","article","problem","indoorGreenSpace"] && defined(mainImage)]{
  _id, _type, title, term, scientificName,
  "mainImage": mainImage{alt, image{asset}},
  "gallery": gallery[]{alt, image{asset}}
}`);

const patches = rows
  .map((row) => {
    const nextAlt = altFor(row);
    const main = row.mainImage?.image?.asset?._ref && weakAlt(row.mainImage.alt) ? { mainAlt: nextAlt } : {};
    const gallery = (row.gallery ?? [])
      .map((image, index) => ({ image, index }))
      .filter(({ image }) => image.image?.asset?._ref && weakAlt(image.alt))
      .map(({ index }) => index);
    if (!("mainAlt" in main) && gallery.length === 0) return null;
    return { row, mainAlt: "mainAlt" in main ? main.mainAlt : null, gallery };
  })
  .filter((item): item is NonNullable<typeof item> => Boolean(item));

console.log(`Image alt migration — ${apply ? "APPLY" : "DRY RUN"}`);
console.log(`Records needing alt updates: ${patches.length}`);
for (const item of patches.slice(0, 12)) {
  console.log(`  ${item.row._type} ${item.row.title ?? item.row._id}: ${item.mainAlt ?? "(gallery only)"}`);
}

if (!apply) {
  console.log("\nNo changes written. Re-run with --apply to write a backup and patch.");
  process.exit(0);
}

mkdirSync("sanity-backups", { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const backupPath = `sanity-backups/image-alt-backup-${stamp}.json`;
writeFileSync(backupPath, JSON.stringify(rows, null, 2));
console.log(`Backup written to ${backupPath}`);

let transaction = client.transaction();
let pending = 0;
for (const item of patches) {
  const patch: Record<string, unknown> = {};
  if (item.mainAlt) patch["mainImage.alt"] = item.mainAlt;
  if (item.gallery.length > 0) {
    for (const index of item.gallery) {
      patch[`gallery[${index}].alt`] = `${item.row.title ?? "Build"} — gallery image ${index + 1}`;
    }
  }
  transaction = transaction.patch(item.row._id, { set: patch });
  pending += 1;
  if (pending % 30 === 0) {
    await transaction.commit({ visibility: "async" });
    transaction = client.transaction();
    console.log(`  committed ${pending}`);
  }
}
if (pending % 30 !== 0) await transaction.commit({ visibility: "async" });
console.log(`Applied alt updates to ${pending} records.`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
