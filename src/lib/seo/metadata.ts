import type { Metadata } from "next";
import { siteUrl } from "@/sanity/env";

interface MetaInput {
  title: string;
  description?: string | null;
  path: string;
  image?: string | null;
  type?: "website" | "article";
  noIndex?: boolean;
  canonicalUrl?: string | null;
  publishedTime?: string | null;
  modifiedTime?: string | null;
  authors?: string[];
  keywords?: string[];
}

const FALLBACK_DESCRIPTION =
  "Plants, materials, naturalistic designs and practical tools for terrariums, paludariums and indoor green worlds.";

export function truncateDescription(value?: string | null, max = 158): string {
  if (!value) return FALLBACK_DESCRIPTION;
  const clean = value.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > 80 ? lastSpace : max).trim()}…`;
}

export function absoluteUrl(path: string): string {
  if (!path) return siteUrl;
  if (/^https?:\/\//.test(path)) return path;
  return `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

export function buildMetadata(input: MetaInput): Metadata {
  const description = truncateDescription(input.description);
  const canonical = input.canonicalUrl ?? absoluteUrl(input.path);
  const ogImage =
    input.image ??
    `${siteUrl}/api/og?title=${encodeURIComponent(input.title)}&kind=${encodeURIComponent(input.path === "/" ? "field guide" : "record")}`;
  const title = input.path === "/" ? { absolute: input.title } : input.title;

  return {
    title,
    description,
    ...(input.keywords && input.keywords.length > 0 ? { keywords: input.keywords } : {}),
    alternates: { canonical },
    robots: input.noIndex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      type: input.type ?? "website",
      title: input.title,
      description,
      url: canonical,
      siteName: "BioTerraLab",
      locale: "en_US",
      images: [{ url: ogImage, alt: input.title }],
      ...(input.type === "article"
        ? {
            publishedTime: input.publishedTime ?? undefined,
            modifiedTime: input.modifiedTime ?? undefined,
            authors: input.authors,
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description,
      images: [ogImage],
    },
  };
}
