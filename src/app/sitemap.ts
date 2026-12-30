import type { MetadataRoute } from "next";
import { sanityFetch } from "@/lib/sanity/fetch";
import { sitemapQuery } from "@/sanity/lib/queries";
import { siteUrl } from "@/sanity/env";
import { worldRegions } from "@/content/world/regions";
import { BIOME_SEO, WORLD_TERRARIUM_GUIDES_PATH, biomeGuidePath } from "@/content/world/seo";
import { WORLD_BIOMES } from "@/content/world/taxonomy";

interface SitemapRow {
  slug: string;
  _updatedAt: string;
}

interface SitemapData {
  plants: SitemapRow[];
  materials: SitemapRow[];
  substrates: SitemapRow[];
  terrariumTypes: SitemapRow[];
  scapes: SitemapRow[];
  guides: SitemapRow[];
  articles: SitemapRow[];
  problems: SitemapRow[];
  glossary: SitemapRow[];
  indoorSpaces: SitemapRow[];
}

const STATIC_ROUTES: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
  { path: "", priority: 1, changeFrequency: "weekly" },
  { path: "/world", priority: 0.9, changeFrequency: "weekly" },
  { path: WORLD_TERRARIUM_GUIDES_PATH, priority: 0.9, changeFrequency: "weekly" },
  { path: "/world/journal", priority: 0.5, changeFrequency: "monthly" },
  { path: "/plants", priority: 0.9, changeFrequency: "weekly" },
  { path: "/moss", priority: 0.8, changeFrequency: "monthly" },
  { path: "/ferns", priority: 0.8, changeFrequency: "monthly" },
  { path: "/materials", priority: 0.8, changeFrequency: "monthly" },
  { path: "/substrates", priority: 0.8, changeFrequency: "monthly" },
  { path: "/terrarium-types", priority: 0.8, changeFrequency: "monthly" },
  { path: "/scapes", priority: 0.8, changeFrequency: "weekly" },
  { path: "/guides", priority: 0.8, changeFrequency: "weekly" },
  { path: "/blog", priority: 0.8, changeFrequency: "weekly" },
  { path: "/problems", priority: 0.7, changeFrequency: "monthly" },
  { path: "/glossary", priority: 0.6, changeFrequency: "monthly" },
  { path: "/indoor-green-spaces", priority: 0.7, changeFrequency: "monthly" },
  { path: "/tools", priority: 0.7, changeFrequency: "monthly" },
  { path: "/tools/terrarium-size-calculator", priority: 0.7, changeFrequency: "monthly" },
  { path: "/tools/substrate-calculator", priority: 0.7, changeFrequency: "monthly" },
  { path: "/tools/plant-compatibility", priority: 0.7, changeFrequency: "monthly" },
  { path: "/tools/humidity-planner", priority: 0.7, changeFrequency: "monthly" },
  { path: "/tools/lighting-planner", priority: 0.7, changeFrequency: "monthly" },
  { path: "/tools/maintenance-planner", priority: 0.7, changeFrequency: "monthly" },
  { path: "/tools/symptom-checker", priority: 0.7, changeFrequency: "monthly" },
  { path: "/scapes/planner", priority: 0.5, changeFrequency: "monthly" },
  { path: "/indoor-green-spaces/planner", priority: 0.5, changeFrequency: "monthly" },
  { path: "/about", priority: 0.4, changeFrequency: "yearly" },
  { path: "/contact", priority: 0.4, changeFrequency: "yearly" },
  { path: "/editorial-policy", priority: 0.4, changeFrequency: "yearly" },
  { path: "/privacy", priority: 0.3, changeFrequency: "yearly" },
  { path: "/terms", priority: 0.3, changeFrequency: "yearly" },
  { path: "/affiliate-disclosure", priority: 0.3, changeFrequency: "yearly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${siteUrl}${route.path}`,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  for (const region of worldRegions) {
    routes.push({
      url: `${siteUrl}/world/${region.slug}`,
      lastModified: region.updatedAt ? new Date(region.updatedAt) : undefined,
      changeFrequency: "monthly",
      priority: region.detailed ? 0.75 : 0.65,
    });
  }

  for (const biome of WORLD_BIOMES) {
    routes.push({
      url: `${siteUrl}${biomeGuidePath(biome.id)}`,
      lastModified: new Date(BIOME_SEO[biome.id].updatedAt),
      changeFrequency: "monthly",
      priority: 0.85,
    });
  }

  try {
    const data = await sanityFetch<SitemapData>(sitemapQuery, {}, ["sanity:sitemap"]);
    const collections: [keyof SitemapData, string][] = [
      ["plants", "/plants"],
      ["materials", "/materials"],
      ["substrates", "/substrates"],
      ["terrariumTypes", "/terrarium-types"],
      ["scapes", "/scapes"],
      ["guides", "/guides"],
      ["articles", "/blog"],
      ["problems", "/problems"],
      ["glossary", "/glossary"],
      ["indoorSpaces", "/indoor-green-spaces"],
    ];

    for (const [key, base] of collections) {
      for (const row of data[key] ?? []) {
        if (!row.slug) continue;
        routes.push({
          url: `${siteUrl}${base}/${row.slug}`,
          lastModified: row._updatedAt ? new Date(row._updatedAt) : undefined,
          changeFrequency: "monthly",
          priority: 0.6,
        });
      }
    }
  } catch (error) {
    console.error("Sitemap content query failed", error instanceof Error ? error.message : error);
  }

  return routes;
}
