import { plantDirectoryQuery } from "@/sanity/lib/queries";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import type { PlantDirectoryItem } from "@/types/content";
import { siteUrl } from "@/sanity/env";
import { PlantDirectoryClient } from "./plant-directory-client";

const SCHEMA_PAGE_SIZE = 12;

function recommendedOrder(plants: PlantDirectoryItem[]): PlantDirectoryItem[] {
  return [...plants].sort(
    (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || a.title.localeCompare(b.title),
  );
}

export async function PlantDirectory({
  lockedGroup,
  basePath = "/plants",
}: {
  lockedGroup?: string;
  basePath?: string;
}) {
  const plants = await sanityFetch<PlantDirectoryItem[]>(plantDirectoryQuery, {}, [tags.plant]);
  const schemaRows = recommendedOrder(lockedGroup ? plants.filter((plant) => plant.plantGroup === lockedGroup) : plants).slice(
    0,
    SCHEMA_PAGE_SIZE,
  );
  const listSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    numberOfItems: schemaRows.length,
    itemListElement: schemaRows.map((plant, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${siteUrl}/plants/${plant.slug.current}`,
      name: plant.title,
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(listSchema) }} />
      <PlantDirectoryClient plants={plants} lockedGroup={lockedGroup} basePath={basePath} />
    </>
  );
}
