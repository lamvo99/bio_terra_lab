/**
 * Image coverage and metadata audit.
 *
 *   npm run images:audit
 *
 * Writes docs/image-audit-report.md and prints a summary. Read-only.
 */

import { resolve } from "node:path";
import { writeFileSync } from "node:fs";
import { config as loadEnv } from "dotenv";
import { createClient } from "@sanity/client";

loadEnv({ path: resolve(process.cwd(), ".env.local") });
loadEnv({ path: resolve(process.cwd(), ".env"), override: false });

interface ImageField {
  image?: { asset?: { _ref?: string } };
  alt?: string;
  caption?: string;
  creator?: string;
  sourceName?: string;
  sourceUrl?: string;
  licenseName?: string;
  licenseUrl?: string;
  rightsStatus?: string;
}

interface Row {
  _id: string;
  _type: string;
  title: string;
  slug?: { current?: string };
  status?: string;
  mainImage?: ImageField | null;
  gallery?: ImageField[] | null;
}

const TYPES = [
  "plant",
  "material",
  "substrate",
  "terrariumType",
  "scape",
  "guide",
  "article",
  "problem",
  "indoorGreenSpace",
  "glossaryTerm",
  "tool",
];

// Glossary rows and tool records are typographic by design and do not require
// cover photography. They are reported separately rather than counted as gaps.
const IMAGE_REQUIRED_TYPES = new Set([
  "plant",
  "material",
  "substrate",
  "terrariumType",
  "scape",
  "guide",
  "article",
  "problem",
  "indoorGreenSpace",
]);

const GOOD_RIGHTS = new Set(["verified_free", "public_domain", "cc0", "cc_by", "cc_by_sa", "licensed"]);

function hasAsset(image?: ImageField | null): boolean {
  return Boolean(image?.image?.asset?._ref);
}

function issuesFor(image: ImageField): string[] {
  const issues: string[] = [];
  if (!image.alt?.trim()) issues.push("alt text");
  if (!image.sourceName?.trim()) issues.push("source");
  if (!image.rightsStatus || !GOOD_RIGHTS.has(image.rightsStatus)) issues.push("rights");
  if (!image.licenseName?.trim()) issues.push("licence");
  return issues;
}

async function main() {
  const token = process.env.SANITY_API_TOKEN;
  const client = createClient({
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "ild69yhn",
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production",
    apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION ?? "2026-05-25",
    token,
    useCdn: false,
    perspective: "raw",
    timeout: 20_000,
    maxRetries: 2,
  });

  const rows = await client.fetch<Row[]>(
    `*[_type in $types && status == "published"] | order(_type asc, title asc){
      _id, _type, "title": coalesce(title, term, name, "Untitled"), slug, status, mainImage, gallery
    }`,
    { types: TYPES },
  );

  const byType = new Map<string, Row[]>();
  for (const row of rows) {
    const list = byType.get(row._type) ?? [];
    list.push(row);
    byType.set(row._type, list);
  }

  let withCover = 0;
  let missingCover = 0;
  let coverMetadataIssues = 0;
  let galleryImages = 0;
  let galleryIssues = 0;
  const missing: Row[] = [];
  const issueRows: { row: Row; issues: string[] }[] = [];
  const rightsDistribution = new Map<string, number>();

  for (const row of rows) {
    if (hasAsset(row.mainImage)) {
      withCover += 1;
      const issues = row.mainImage ? issuesFor(row.mainImage) : ["rights"];
      if (issues.length > 0) {
        coverMetadataIssues += 1;
        issueRows.push({ row, issues });
      }
      const rights = row.mainImage?.rightsStatus ?? "unknown";
      rightsDistribution.set(rights, (rightsDistribution.get(rights) ?? 0) + 1);
    } else {
      missingCover += 1;
      missing.push(row);
    }

    for (const image of row.gallery ?? []) {
      if (!hasAsset(image)) continue;
      galleryImages += 1;
      if (issuesFor(image).length > 0) galleryIssues += 1;
    }
  }

  const coverage = rows.length > 0 ? (withCover / rows.length) * 100 : 0;

  const requiredRows = rows.filter((row) => IMAGE_REQUIRED_TYPES.has(row._type));
  const requiredWithImage = requiredRows.filter((row) => hasAsset(row.mainImage)).length;
  const requiredCoverage = requiredRows.length > 0 ? (requiredWithImage / requiredRows.length) * 100 : 0;

  const lines: string[] = [];
  lines.push("# Image audit report");
  lines.push("");
  lines.push(`Generated: ${new Date().toISOString()}`);
  lines.push("");
  lines.push("## Summary");
  lines.push("");
  lines.push(`- Published documents audited: **${rows.length}**`);
  lines.push(
    `- Image-required records: **${requiredRows.length}**; with a cover image: **${requiredWithImage}** (${requiredCoverage.toFixed(1)}%)`,
  );
  lines.push(`- Image-required records without a cover image: **${requiredRows.length - requiredWithImage}**`);
  lines.push(`- All covers with metadata issues: **${coverMetadataIssues}**`);
  lines.push(`- Gallery images: **${galleryImages}** (metadata issues: ${galleryIssues})`);
  lines.push("");
  lines.push(
    "Coverage is measured on published records that are expected to carry a cover photograph. Glossary terms and calculator tools are typographic by design and excluded from the denominator.",
  );
  lines.push("");

  lines.push("## By content type");
  lines.push("");
  lines.push("| Type | Records | With image | Missing | Coverage |");
  lines.push("|---|---:|---:|---:|---:|");
  for (const type of TYPES) {
    const list = byType.get(type) ?? [];
    if (list.length === 0) continue;
    const withImage = list.filter((row) => hasAsset(row.mainImage)).length;
    const required = IMAGE_REQUIRED_TYPES.has(type) ? "" : " *(optional)*";
    lines.push(
      `| ${type}${required} | ${list.length} | ${withImage} | ${list.length - withImage} | ${((withImage / list.length) * 100).toFixed(0)}% |`,
    );
  }
  lines.push("");

  lines.push("## Rights status distribution");
  lines.push("");
  for (const [status, count] of [...rightsDistribution.entries()].sort((a, b) => b[1] - a[1])) {
    lines.push(`- \`${status}\`: ${count}`);
  }
  lines.push("");

  lines.push("## Documents still missing a licensed cover image");
  lines.push("");
  if (missing.length === 0) {
    lines.push("None.");
  } else {
    for (const type of TYPES) {
      if (!IMAGE_REQUIRED_TYPES.has(type)) continue;
      const list = missing.filter((row) => row._type === type);
      if (list.length === 0) continue;
      lines.push(`### ${type}`);
      lines.push("");
      for (const row of list) {
        lines.push(`- ${row.title} (\`${row._id}\`)`);
      }
      lines.push("");
    }
  }

  lines.push("## Images requiring metadata review");
  lines.push("");
  if (issueRows.length === 0) {
    lines.push("None.");
  } else {
    for (const { row, issues } of issueRows) {
      lines.push(`- ${row.title} (\`${row._id}\`) — missing: ${issues.join(", ")}`);
    }
  }
  lines.push("");

  lines.push("## Manual verification notes");
  lines.push("");
  lines.push(
    "- Wikimedia Commons photographs were selected only when the Commons file title matched the record's scientific binomial (plants) or material/topic term, and only when the file metadata declared CC0, public domain, CC BY or CC BY-SA.",
  );
  lines.push(
    "- Species and material identification follows the Commons file title and categories. It is community-maintained, not a herbarium determination. Every imported record keeps the source URL so editors can spot-check it.",
  );
  lines.push(
    "- Scapes and problem records intentionally receive no generic stock photograph: a generic scene would misrepresent a specific build or symptom. Missing scapes use a data-driven strata cross-section, missing ecosystems use a climate diagram, and missing indoor concepts use a room-placement diagram. Indoor-space concepts receive a representative interior photograph only when the Commons file clearly depicts that setting; four concepts remain without photography after false-positive candidates (an industrial power plant, a bottle house and a staff room) were rejected.",
  );
  lines.push(
    "- 19 weak alt values were regenerated from record titles and scientific names; the image itself should still be spot-checked by an editor before treating the alt as a visual description.",
  );
  lines.push(
    "- Images with unknown or permission-required rights must not be published. The schema blocks `unknown` when an asset is present.",
  );
  lines.push("");

  const output = resolve(process.cwd(), "docs/image-audit-report.md");
  writeFileSync(output, lines.join("\n"));
  console.log(`Image audit written to ${output}`);
  console.log(
    JSON.stringify(
      {
        documents: rows.length,
        withCover,
        missingCover,
        coverage: `${coverage.toFixed(1)}%`,
        coverMetadataIssues,
        galleryImages,
        galleryIssues,
        rightsDistribution: Object.fromEntries(rightsDistribution),
      },
      null,
      2,
    ),
  );
}

main().catch((error) => {
  console.error("Image audit failed", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
