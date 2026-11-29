import { config } from "dotenv";

config({ path: ".env.local" });

const allowLocal = process.argv.includes("--allow-local");
const failures: string[] = [];
const warnings: string[] = [];

function check(name: string, value: string | undefined, { required = true, allowLocalhost = false } = {}) {
  if (!value || !value.trim()) {
    if (required) failures.push(`${name} is missing.`);
    return;
  }
  if (!allowLocalhost && /localhost|127\.0\.0\.1/.test(value)) {
    failures.push(`${name} must not point at localhost for a production release.`);
  }
}

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined);
if (!siteUrl) {
  failures.push("Set NEXT_PUBLIC_SITE_URL (or deploy with VERCEL_PROJECT_PRODUCTION_URL available).");
} else {
  try {
    const parsed = new URL(siteUrl);
    if (!allowLocal && parsed.protocol !== "https:") failures.push("NEXT_PUBLIC_SITE_URL must use https for production.");
    if (!allowLocal && /localhost|127\.0\.0\.1/.test(siteUrl)) {
      failures.push("NEXT_PUBLIC_SITE_URL is localhost; canonical and OG URLs would be invalid.");
    }
  } catch {
    failures.push("NEXT_PUBLIC_SITE_URL is not a valid absolute URL.");
  }
}

check("NEXT_PUBLIC_SANITY_PROJECT_ID", process.env.NEXT_PUBLIC_SANITY_PROJECT_ID);
check("NEXT_PUBLIC_SANITY_DATASET", process.env.NEXT_PUBLIC_SANITY_DATASET);
check("NEXT_PUBLIC_SANITY_API_VERSION", process.env.NEXT_PUBLIC_SANITY_API_VERSION);
check("SANITY_REVALIDATE_SECRET", process.env.SANITY_REVALIDATE_SECRET);

if (process.env.SANITY_API_TOKEN) {
  warnings.push(
    "SANITY_API_TOKEN is present. The public runtime only needs anonymous read access; keep the write token limited to seed/migration environments unless a server-side write feature is intentionally enabled.",
  );
} else {
  warnings.push("SANITY_API_TOKEN is not set; this is correct for the public read-only runtime.");
}

if (process.env.NEWSLETTER_PROVIDER_API_KEY) {
  warnings.push("Newsletter provider key is present; verify the provider, list and consent flow before enabling the form.");
} else {
  warnings.push("Newsletter provider is not configured; the public form is hidden and replaced with a Blog link.");
}

if (process.env.VERCEL_ENV === "preview") {
  warnings.push("Preview deployment: keep X-Robots-Tag: noindex / preview noindex protection in place.");
}

console.log("BioTerraLab release configuration\n");
console.log(`Site URL: ${siteUrl ?? "(missing)"}`);
console.log(`Vercel environment: ${process.env.VERCEL_ENV ?? "(local)"}`);
console.log("");
for (const warning of warnings) console.log(`WARN  ${warning}`);
for (const failure of failures) console.log(`FAIL  ${failure}`);
if (failures.length === 0) {
  console.log("\nPASS  Release configuration is production-shaped.");
  process.exit(0);
}
console.log(`\nFAIL  ${failures.length} release configuration issue(s).`);
process.exit(1);
