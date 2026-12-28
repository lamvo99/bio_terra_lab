import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/navigation";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { articleCategoriesQuery, articlesListQuery } from "@/sanity/lib/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import { siteUrl } from "@/sanity/env";
import type { ArticleSummary, CategoryRef } from "@/types/content";
import { BlogClient } from "./blog-client";

export const metadata: Metadata = buildMetadata({
  title: "Terrarium & Paludarium Blog",
  description:
    "Longer-form writing on miniature ecosystems: terrarium construction, substrate, moss, ferns, mould prevention and paludarium design.",
  path: "/blog",
});

export const revalidate = 3600;

export default async function BlogPage() {
  const [articles, categories] = await Promise.all([
    sanityFetch<ArticleSummary[]>(articlesListQuery, { category: null }, [tags.article]),
    sanityFetch<CategoryRef[]>(articleCategoriesQuery, {}, [tags.article]),
  ]);

  const listSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "BioTerraLab blog",
    itemListElement: articles.slice(0, 20).map((article, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${siteUrl}/blog/${article.slug.current}`,
      name: article.title,
    })),
  };

  return (
    <>
      <PageHeader
        eyebrow="Blog"
        title="Notes from the understory"
        intro="Essays and explainers on how miniature ecosystems actually work — written to be useful after the first read."
      />
      <BlogClient articles={articles} categories={categories} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(listSchema) }} />
    </>
  );
}
