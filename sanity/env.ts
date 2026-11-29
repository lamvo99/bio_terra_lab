/**
 * Shared Sanity configuration values.
 *
 * Every consumer (frontend, Studio, scripts, webhook) imports the API version
 * from here so the project never talks to two different API versions.
 */

function readPublicEnv(value: string | undefined, fallback: string, name: string): string {
  const resolved = (value ?? fallback).trim();
  if (!resolved) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return resolved;
}

export const projectId = readPublicEnv(
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  "ild69yhn",
  "NEXT_PUBLIC_SANITY_PROJECT_ID",
);

export const dataset = readPublicEnv(
  process.env.NEXT_PUBLIC_SANITY_DATASET,
  "production",
  "NEXT_PUBLIC_SANITY_DATASET",
);

export const apiVersion = readPublicEnv(
  process.env.NEXT_PUBLIC_SANITY_API_VERSION,
  "2026-05-25",
  "NEXT_PUBLIC_SANITY_API_VERSION",
);

function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  const candidate = explicit || (vercelHost ? `https://${vercelHost}` : "") || "http://localhost:3000";
  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error(`NEXT_PUBLIC_SITE_URL is not a valid absolute URL: ${candidate}`);
  }
  if (!/^https?:$/.test(parsed.protocol)) {
    throw new Error(`NEXT_PUBLIC_SITE_URL must use http or https: ${candidate}`);
  }
  if (process.env.VERCEL_ENV === "production" && ["localhost", "127.0.0.1"].includes(parsed.hostname)) {
    throw new Error(
      "NEXT_PUBLIC_SITE_URL resolves to localhost in a Vercel production build. Set the production domain before deploying.",
    );
  }
  return parsed.origin;
}

export const siteUrl = resolveSiteUrl();

export const studioBasePath = "/studio";
