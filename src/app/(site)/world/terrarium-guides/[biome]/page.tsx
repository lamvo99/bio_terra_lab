import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BiomeGuidePage } from "@/features/world/biome-guide-page";
import { getWorldRegion } from "@/content/world/regions";
import {
  WORLD_TERRARIUM_GUIDES_PATH,
  biomeGuidePath,
  getBiomeSeo,
  isWorldBiomeId,
} from "@/content/world/seo";
import { WORLD_BIOMES } from "@/content/world/taxonomy";
import { buildMetadata } from "@/lib/seo/metadata";
import { siteUrl } from "@/sanity/env";

export const dynamicParams = false;

export function generateStaticParams() {
  return WORLD_BIOMES.map((biome) => ({ biome: biome.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ biome: string }> }): Promise<Metadata> {
  const { biome } = await params;
  const seo = getBiomeSeo(biome);
  if (!seo) {
    return buildMetadata({
      title: "Terrarium guide not found",
      path: `${WORLD_TERRARIUM_GUIDES_PATH}/${biome}`,
      noIndex: true,
    });
  }
  const region = getWorldRegion(seo.recommendedRegionSlug);
  return buildMetadata({
    title: seo.metaTitle,
    description: seo.metaDescription,
    keywords: seo.keywords,
    path: biomeGuidePath(biome),
    type: "article",
    publishedTime: seo.updatedAt,
    modifiedTime: seo.updatedAt,
    authors: ["BioTerraLab Editorial"],
    image: region ? `${siteUrl}${region.media.src}` : undefined,
  });
}

export default async function TerrariumGuideBiomePage({ params }: { params: Promise<{ biome: string }> }) {
  const { biome } = await params;
  if (!isWorldBiomeId(biome)) notFound();
  return <BiomeGuidePage biome={biome} />;
}
