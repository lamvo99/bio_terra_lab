const VARIANTS = new Set([
  "tropical",
  "fern",
  "moss",
  "stone",
  "water",
  "desert",
  "carnivorous",
  "default",
]);

export type ArtVariant = "tropical" | "fern" | "moss" | "stone" | "water" | "desert" | "carnivorous" | "default";

export function artUrl(seed: string, variant: string = "default"): string {
  const safeVariant = VARIANTS.has(variant) ? variant : "default";
  return `/art?seed=${encodeURIComponent(seed || "bioterralab")}&variant=${safeVariant}`;
}

export function isArtVariant(value: string): value is ArtVariant {
  return VARIANTS.has(value);
}
