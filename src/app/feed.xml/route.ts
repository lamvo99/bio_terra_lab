import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { feedQuery } from "@/sanity/lib/queries";
import { siteUrl } from "@/sanity/env";

interface FeedRow {
  _type: "article" | "guide";
  title: string;
  slug: { current: string };
  summary: string;
  publishedAt?: string | null;
  updatedAt?: string | null;
  author?: string | null;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function itemUrl(row: FeedRow): string {
  return `${siteUrl}/${row._type === "article" ? "blog" : "guides"}/${row.slug.current}`;
}

// Cache the generated feed as a static ISR route instead of rebuilding the XML
// on every request. The revalidate webhook also clears /feed.xml on publish.
export const revalidate = 3600;

export async function GET() {
  let rows: FeedRow[] = [];
  try {
    rows = await sanityFetch<FeedRow[]>(feedQuery, {}, [tags.article, tags.guide]);
  } catch (error) {
    console.error("RSS feed query failed", error instanceof Error ? error.message : error);
  }

  const items = rows
    .map((row) => {
      const url = itemUrl(row);
      const date = row.publishedAt ?? row.updatedAt ?? new Date().toISOString();
      return `    <item>
      <title>${escapeXml(row.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <description>${escapeXml(row.summary)}</description>
      <pubDate>${new Date(date).toUTCString()}</pubDate>
      <category>${row._type === "article" ? "Blog" : "Guide"}</category>
      ${row.author ? `<dc:creator>${escapeXml(row.author)}</dc:creator>` : ""}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>BioTerraLab — Terrarium and paludarium field notes</title>
    <link>${siteUrl}</link>
    <description>Terrarium, paludarium and indoor green-world guides, plant notes and build essays.</description>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${siteUrl}/feed.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
