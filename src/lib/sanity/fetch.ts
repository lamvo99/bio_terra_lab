import { client } from "@/sanity/lib/client";

/**
 * Server-side fetch wrapper with Next.js cache tags.
 * Each content type gets its own tag so the revalidation webhook can clear
 * only the affected surfaces.
 *
 * A single retry is attempted for transport-level failures. Sanity's CDN
 * occasionally closes an idle keep-alive connection; retrying immediately
 * avoids turning a transient socket reset into a failed page navigation.
 *
 * The 1-hour time-based fallback keeps ISR regeneration CPU low. Publish
 * events in Sanity call /api/revalidate, which clears the shared "sanity"
 * tag plus the affected type tags so content updates stay immediate.
 */
export const SANITY_REVALIDATE_SECONDS = 3600;

export async function sanityFetch<T>(
  query: string,
  params: Record<string, unknown> = {},
  tags: string[] = [],
): Promise<T> {
  const options = {
    next: {
      revalidate: SANITY_REVALIDATE_SECONDS,
      tags: ["sanity", ...tags],
    },
  };

  try {
    return await client.fetch<T>(query, params, options);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("Sanity fetch failed, retrying once", message.slice(0, 180));
    await new Promise((resolve) => setTimeout(resolve, 300));
    return client.fetch<T>(query, params, options);
  }
}

export const tags = {
  plant: "sanity:plant",
  material: "sanity:material",
  substrate: "sanity:substrate",
  terrariumType: "sanity:terrariumType",
  scape: "sanity:scape",
  problem: "sanity:problem",
  guide: "sanity:guide",
  article: "sanity:article",
  glossary: "sanity:glossaryTerm",
  indoor: "sanity:indoorGreenSpace",
  tool: "sanity:tool",
  settings: "sanity:siteSettings",
};

export function tagsForType(type: string): string[] {
  switch (type) {
    case "plant":
      return [tags.plant];
    case "material":
      return [tags.material];
    case "substrate":
      return [tags.substrate, tags.material];
    case "terrariumType":
      return [tags.terrariumType];
    case "scape":
      return [tags.scape, tags.terrariumType, tags.plant, tags.substrate];
    case "problem":
      return [tags.problem, tags.plant];
    case "guide":
      return [tags.guide];
    case "article":
      return [tags.article];
    case "glossaryTerm":
      return [tags.glossary];
    case "indoorGreenSpace":
      return [tags.indoor, tags.scape, tags.plant];
    case "tool":
      return [tags.tool];
    case "siteSettings":
      return [tags.settings];
    default:
      return [];
  }
}
