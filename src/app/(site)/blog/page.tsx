import type { Metadata } from "next";
import Link from "next/link";
import { ArticleCardItem, CardGrid } from "@/components/cards";
import { PageHeader } from "@/components/ui/navigation";
import { EmptyState } from "@/components/ui/primitives";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { articleCategoriesQuery, articlesListQuery } from "@/sanity/lib/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import type { ArticleSummary, CategoryRef } from "@/types/content";
import { cn } from "@/lib/utils";

export const metadata: Metadata = buildMetadata({
  title: "Journal",
  description:
    "Longer-form writing on miniature ecosystems: terrarium construction, substrate, moss, ferns, mould prevention and paludarium design.",
  path: "/blog",
});

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const category = typeof raw.category === "string" ? raw.category : undefined;

  const [articles, categories] = await Promise.all([
    sanityFetch<ArticleSummary[]>(articlesListQuery, { category: category ?? null }, [tags.article]),
    sanityFetch<CategoryRef[]>(articleCategoriesQuery, {}, [tags.article]),
  ]);

  return (
    <>
      <PageHeader
        eyebrow="Journal"
        title="Notes from the understory"
        intro="Essays and explainers on how miniature ecosystems actually work — written to be useful after the first read."
      />

      <div className="container-page py-10 md:py-14">
        <nav aria-label="Article categories" className="flex flex-wrap gap-2 border-b border-border pb-6">
          <Link
            href="/blog"
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-[0.8125rem] transition-colors",
              !category ? "border-forest bg-forest text-white" : "border-border text-charcoal hover:border-forest/35",
            )}
          >
            All essays
          </Link>
          {categories.map((item) => (
            <Link
              key={item._id}
              href={`/blog?category=${item.slug?.current ?? ""}`}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-[0.8125rem] transition-colors",
                category === item.slug?.current
                  ? "border-forest bg-forest text-white"
                  : "border-border text-charcoal hover:border-forest/35",
              )}
            >
              {item.title}
            </Link>
          ))}
        </nav>

        {articles.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              title="No articles in this category"
              description="Try another category or read all essays."
              action={
                <Link href="/blog" className="text-sm font-medium text-forest underline underline-offset-4">
                  All essays
                </Link>
              }
            />
          </div>
        ) : (
          <>
            <div className="mt-8">
              <h2 className="sr-only">Essays</h2>
              <ArticleCardItem article={articles[0]!} featured />
            </div>
            {articles.length > 1 ? (
              <div className="mt-6">
                <CardGrid className="xl:grid-cols-3">
                  {articles.slice(1).map((article) => (
                    <ArticleCardItem key={article._id} article={article} />
                  ))}
                </CardGrid>
              </div>
            ) : null}
          </>
        )}
      </div>
    </>
  );
}
