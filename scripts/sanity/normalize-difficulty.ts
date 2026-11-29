import { config } from "dotenv";
import { createClient } from "@sanity/client";
import { mkdirSync, writeFileSync } from "node:fs";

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

async function main() {
  const rows = await client.fetch<{ _id: string; _type: string; title: string; difficulty?: string }[]>(
    `*[_type in ["guide","plant","scape","terrariumType"] && (difficulty == "beginner" || buildDifficulty == "beginner")]{_id,_type,title,difficulty,"buildDifficulty": buildDifficulty}`,
  );
  console.log(`Difficulty normalization — ${apply ? "APPLY" : "DRY RUN"}`);
  console.log(`Records using legacy "beginner": ${rows.length}`);
  for (const row of rows) console.log(`  ${row._type} ${row.title}`);

  if (!apply || rows.length === 0) {
    console.log(apply ? "Nothing to write." : "No changes written. Re-run with --apply.");
    return;
  }

  mkdirSync("sanity-backups", { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupPath = `sanity-backups/difficulty-backup-${stamp}.json`;
  writeFileSync(backupPath, JSON.stringify(rows, null, 2));
  console.log(`Backup written to ${backupPath}`);

  let transaction = client.transaction();
  for (const row of rows) {
    transaction = transaction.patch(row._id, { set: { difficulty: "easy" } });
  }
  await transaction.commit({ visibility: "async" });
  console.log(`Updated ${rows.length} records to difficulty=easy.`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
