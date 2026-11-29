import { config } from "dotenv";
import { createClient } from "@sanity/client";
import { mkdirSync, writeFileSync } from "node:fs";
import { terrariumTypes } from "./data/terrariumTypes";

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

const ecosystemIds = ["terrarium-bog", "terrarium-temperate-open"];
const scapeUpdates: Record<string, string> = {
  "scape-peat-bog": "terrarium-bog",
  "scape-tiny-taiga": "terrarium-temperate-open",
};

async function main() {
  const docs = terrariumTypes.filter((doc) => ecosystemIds.includes(doc._id));
  if (docs.length !== ecosystemIds.length) {
    throw new Error(`Expected ${ecosystemIds.length} ecosystem records in seed data; found ${docs.length}.`);
  }

  let scapes: { _id: string; title: string; ecosystemType?: { _ref?: string } | null }[] = [];
  try {
    scapes = await client.fetch(
      `*[_id in $ids]{_id,title,"ecosystemType": ecosystemType{_ref}}`,
      { ids: Object.keys(scapeUpdates) },
    );
  } catch (error) {
    console.warn("Could not read existing scapes; check credentials.", error instanceof Error ? error.message : error);
  }

  console.log(`Ecosystem classification migration — ${apply ? "APPLY" : "DRY RUN"}`);
  console.log(`Create/update ecosystem records: ${docs.map((doc) => doc._id).join(", ")}`);
  for (const scape of scapes) {
    console.log(`  ${scape._id}: ${scape.ecosystemType?._ref ?? "(none)"} -> ${scapeUpdates[scape._id]}`);
  }

  if (!apply) {
    console.log("\nNo changes written. Re-run with --apply.");
    return;
  }

  mkdirSync("sanity-backups", { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backup = { ecosystemDocs: docs, scapes };
  writeFileSync(`sanity-backups/ecosystem-classification-${stamp}.json`, JSON.stringify(backup, null, 2));

  for (const doc of docs) await client.createOrReplace(doc);
  let tx = client.transaction();
  for (const [scapeId, ecosystemId] of Object.entries(scapeUpdates)) {
    tx = tx.patch(scapeId, {
      set: { ecosystemType: { _type: "reference", _ref: ecosystemId } },
    });
  }
  await tx.commit({ visibility: "async" });
  console.log(`Wrote ${docs.length} ecosystem records and ${Object.keys(scapeUpdates).length} scape references.`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
