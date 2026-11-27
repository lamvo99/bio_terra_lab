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

export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
).replace(/\/$/, "");

export const studioBasePath = "/studio";
