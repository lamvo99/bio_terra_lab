/**
 * Offline content integrity report plus an optional remote check.
 *
 *   npm run sanity:validate-content            # local dataset only
 *   npm run sanity:validate-content -- --remote # also compare with Sanity
 */

import { resolve } from "node:path";
import { config as loadEnv } from "dotenv";
import { createClient } from "@sanity/client";

loadEnv({ path: resolve(process.cwd(), ".env.local") });
loadEnv({ path: resolve(process.cwd(), ".env"), override: false });

const remote = process.argv.includes("--remote");

async function main() {
  const { allDocuments } = await import("./content");
  const { validateDocuments } = await import("./validate");

  const result = validateDocuments(allDocuments);
  console.log("BioTerraLab content integrity report");
  console.log("====================================");
  console.table(result.stats.byType);
  console.log("Plants by group:", result.stats.plantsByGroup);

  if (result.warnings.length) {
    console.warn("\nWarnings:");
    for (const warning of result.warnings) console.warn(`  - ${warning}`);
  }

  if (result.errors.length) {
    console.error(`\n${result.errors.length} error(s):`);
    for (const error of result.errors) console.error(`  - ${error}`);
    process.exitCode = 1;
  } else {
    console.log("\nNo structural errors found.");
  }

  if (!remote) {
    console.log("\nRun with --remote to compare against the Sanity dataset.");
    return;
  }

  const token = process.env.SANITY_API_TOKEN;
  if (!token) {
    console.error("\nSANITY_API_TOKEN is missing; cannot run the remote check.");
    process.exitCode = 1;
    return;
  }

  const client = createClient({
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "ild69yhn",
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production",
    apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION ?? "2026-05-25",
    token,
    useCdn: false,
    perspective: "raw",
  });

  const remoteDocs = await client.fetch<{ _id: string; _type: string; status?: string }[]>(
    `*[_id in $ids]{_id, _type, status}`,
    { ids: allDocuments.map((doc) => doc._id) },
  );
  const remoteIds = new Set(remoteDocs.map((doc) => doc._id));
  const missing = allDocuments.filter((doc) => !remoteIds.has(doc._id)).map((doc) => doc._id);
  const notPublished = remoteDocs.filter((doc) => doc.status !== "published").map((doc) => doc._id);

  console.log(`\nRemote documents found: ${remoteDocs.length}/${allDocuments.length}`);
  if (missing.length) {
    console.error(`Missing from dataset (${missing.length}): ${missing.slice(0, 10).join(", ")}`);
    process.exitCode = 1;
  }
  if (notPublished.length) {
    console.warn(`Not published (${notPublished.length}): ${notPublished.slice(0, 10).join(", ")}`);
  }

  if (!process.exitCode) console.log("Remote check passed.");
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Validation failed: ${message}`);
  process.exitCode = 1;
});
