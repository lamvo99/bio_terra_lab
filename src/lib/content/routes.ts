import type { BaseCard } from "@/types/content";

export const COLLECTIONS = {
  plant: "/plants",
  material: "/materials",
  substrate: "/substrates",
  terrariumType: "/terrarium-types",
  scape: "/scapes",
  problem: "/problems",
  guide: "/guides",
  article: "/blog",
  glossaryTerm: "/glossary",
  indoorGreenSpace: "/indoor-green-spaces",
  tool: "/tools",
} as const;

export type ContentType = keyof typeof COLLECTIONS;

export const CONTENT_TYPE_LABELS: Record<string, string> = {
  plant: "Plant",
  material: "Material",
  substrate: "Substrate",
  terrariumType: "Ecosystem",
  scape: "Scape",
  problem: "Problem",
  guide: "Guide",
  article: "Article",
  glossaryTerm: "Glossary",
  indoorGreenSpace: "Indoor space",
  tool: "Tool",
};

export function hrefForType(type: string, slug?: string | null): string {
  const base = COLLECTIONS[type as ContentType] ?? "/";
  return slug ? `${base}/${slug}` : base;
}

export function typeLabel(type: string): string {
  return CONTENT_TYPE_LABELS[type] ?? "Page";
}

export function slugOf(item: Pick<BaseCard, "slug">): string {
  return item.slug?.current ?? "";
}
