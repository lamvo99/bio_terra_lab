/**
 * Idempotent seed script for the BioTerraLab Sanity dataset.
 *
 * Usage:
 *   npm run sanity:seed            # write (validates first, backs up existing data)
 *   npm run sanity:seed:dry        # validate and report only, no writes
 *
 * The script never deletes documents. Every record has a stable _id, so running
 * it repeatedly updates the same documents instead of creating duplicates.
 */

import { writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { config as loadEnv } from "dotenv";
import { createClient, type SanityDocument } from "@sanity/client";
import type { SeedDocument } from "./data/helpers";

loadEnv({ path: resolve(process.cwd(), ".env.local") });
loadEnv({ path: resolve(process.cwd(), ".env"), override: false });

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "ild69yhn";
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";
const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION ?? "2026-05-25";
const token = process.env.SANITY_API_TOKEN;

const dryRun = process.argv.includes("--dry-run");
const BATCH_SIZE = 20;

/* Imports are loaded after env setup so the client sees the right values. */
/**
 * Removes reference objects before the first write pass. Sanity validates
 * strong references on write, so documents are staged first and linked second.
 */
function stripReferences(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        const stripped = stripReferences(item);
        return stripped === REF_SENTINEL ? null : stripped;
      })
      .filter((item) => item !== null);
  }
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    if (typeof record._ref === "string") return REF_SENTINEL;
    const result: Record<string, unknown> = {};
    for (const [key, child] of Object.entries(record)) {
      const stripped = stripReferences(child);
      if (stripped !== REF_SENTINEL && stripped !== undefined) result[key] = stripped;
    }
    return result;
  }
  return value;
}

const REF_SENTINEL = Symbol("reference");

async function main() {
  const { allDocuments } = await import("./content");
  const { validateDocuments } = await import("./validate");

  const validation = validateDocuments(allDocuments);
  const { errors, warnings, stats } = validation;

  console.log(`BioTerraLab seed — ${dryRun ? "DRY RUN" : "WRITE"}`);
  console.log(`Target: ${projectId}/${dataset} (API ${apiVersion})`);
  console.log(`Documents: ${stats.total}`);
  console.table(stats.byType);
  console.log("Plants by group:", stats.plantsByGroup);

  if (warnings.length) {
    console.warn("\nWarnings:");
    for (const warning of warnings) console.warn(`  - ${warning}`);
  }

  if (errors.length) {
    console.error(`\nValidation failed with ${errors.length} error(s):`);
    for (const error of errors.slice(0, 60)) console.error(`  - ${error}`);
    if (errors.length > 60) console.error(`  ...and ${errors.length - 60} more`);
    process.exitCode = 1;
    return;
  }

  console.log("\nValidation passed.");

  if (dryRun) {
    console.log("No documents were written (dry run).");
    return;
  }

  if (!token) {
    console.error("SANITY_API_TOKEN is missing. Add it to .env.local and run again.");
    process.exitCode = 1;
    return;
  }

  const client = createClient({
    projectId,
    dataset,
    apiVersion,
    token,
    useCdn: false,
    perspective: "raw",
  });

  const existingCount = await client.fetch<number>("count(*[])");
  if (existingCount > 0) {
    const backupDir = resolve(process.cwd(), "sanity-backups");
    mkdirSync(backupDir, { recursive: true });
    const published = await client.fetch<SanityDocument[]>("*[]");
    const drafts = await client.fetch<SanityDocument[]>('*[_id in path("drafts.**")]');
    const path = resolve(backupDir, `seed-backup-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
    writeFileSync(path, JSON.stringify({ exportedAt: new Date().toISOString(), published, drafts }, null, 2));
    console.log(`Backup of ${published.length + drafts.length} document(s) written to ${path}`);
  }

  const ids = allDocuments.map((doc) => doc._id);
  const existingIds = new Set(
    await client.fetch<string[]>("*[_id in $ids]._id", { ids }),
  );

  let created = 0;
  let updated = 0;

  const writeBatches = async (documents: SeedDocument[], label: string) => {
    for (let i = 0; i < documents.length; i += BATCH_SIZE) {
      const batch = documents.slice(i, i + BATCH_SIZE) as unknown as SanityDocument[];
      const transaction = client.transaction();
      for (const doc of batch) transaction.createOrReplace(doc);
      await transaction.commit();
      process.stdout.write(
        `\r  ${label} ${Math.min(i + BATCH_SIZE, documents.length)}/${documents.length}`,
      );
    }
  };

  // Pass 1 creates every document without references. Sanity enforces strong
  // references at write time, so targets must exist before the full documents
  // can be written. Pass 2 replaces them with the complete, linked versions.
  const withoutRefs = allDocuments.map((doc) => stripReferences(doc) as SeedDocument);
  await writeBatches(withoutRefs, "Staged");
  console.log("");
  await writeBatches(allDocuments, "Linked");

  for (const doc of allDocuments) {
    if (existingIds.has(doc._id)) updated += 1;
    else created += 1;
  }

  console.log("\n");

  const remoteCounts = await client.fetch<Record<string, number>>(`{
    "total": count(*[_id in $ids]),
    "published": count(*[_id in $ids && status == "published"]),
    "plants": count(*[_type == "plant"]),
    "materials": count(*[_type == "material"]),
    "substrates": count(*[_type == "substrate"]),
    "scapes": count(*[_type == "scape"]),
    "guides": count(*[_type == "guide"]),
    "articles": count(*[_type == "article"]),
    "glossary": count(*[_type == "glossaryTerm"]),
    "problems": count(*[_type == "problem"]),
    "indoorSpaces": count(*[_type == "indoorGreenSpace"]),
    "terrariumTypes": count(*[_type == "terrariumType"]),
    "tools": count(*[_type == "tool"]),
    "sources": count(*[_type == "source"])
  }`, { ids });

  console.log(`Created: ${created}   Updated: ${updated}   Total written: ${created + updated}`);
  console.table(remoteCounts);

  const brokenSlugs = await client.fetch<string[]>(
    `*[_id in $ids && status == "published" && !defined(slug.current) && _type != "siteSettings"]._id`,
    { ids },
  );
  const duplicateSlugs = await client.fetch<{ _type: string; slug: string; count: number }[]>(
    `*[_id in $ids && defined(slug.current)] { "_type": _type, "slug": slug.current }
     | order(_type asc, slug asc)`,
    { ids },
  );

  if (brokenSlugs.length) {
    console.error(`Published documents without a slug: ${brokenSlugs.join(", ")}`);
    process.exitCode = 1;
  }

  const seen = new Set<string>();
  for (const row of duplicateSlugs) {
    const key = `${row._type}:${row.slug}`;
    if (seen.has(key)) {
      console.error(`Duplicate slug detected after write: ${key}`);
      process.exitCode = 1;
    }
    seen.add(key);
  }

  if (remoteCounts.total !== allDocuments.length) {
    console.error(
      `Remote document count (${remoteCounts.total}) does not match the seed set (${allDocuments.length}).`,
    );
    process.exitCode = 1;
  }

  if (!process.exitCode) console.log("\nSeed completed and verified.");
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Seed failed: ${message}`);
  process.exitCode = 1;
});
