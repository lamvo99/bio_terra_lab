"use client";

import { useMemo, type MouseEvent as ReactMouseEvent } from "react";
import Link from "next/link";
import { ArticleCardItem, CardGrid } from "@/components/cards";
import { EmptyState } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";
import { useListingQuery } from "@/lib/listing-query";
import type { ArticleSummary, CategoryRef } from "@/types/content";

export function BlogClient({
  articles,
  categories,
}: {
  articles: ArticleSummary[];
  categories: CategoryRef[];
}) {
  const { values, update } = useListingQuery("/blog");
  const category = values.category ?? "";

  const filtered = useMemo(
    () => articles.filter((article) => !category || article.category?.slug?.current === category),
    [articles, category],
  );

  const handleCategory = (slug: string) => (event: ReactMouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    update(slug ? { category: slug } : {});
  };

  return (
    <div className="container-page py-10 md:py-14">
      <nav aria-label="Article categories" className="flex flex-wrap gap-2 border-b border-line pb-6">
        <Link
          href="/blog"
          onClick={handleCategory("")}
          className={cn(
            "rounded-[2px] border px-3 py-1.5 font-sans text-[13px] transition-colors",
            !category ? "border-moss bg-moss text-white" : "border-line-strong text-ink hover:border-ink hover:bg-sunken",
          )}
        >
          All essays
        </Link>
        {categories.map((item) => {
          const slug = item.slug?.current ?? "";
          return (
            <Link
              key={item._id}
              href={`/blog?category=${slug}`}
              onClick={handleCategory(slug)}
              className={cn(
                "rounded-[2px] border px-3 py-1.5 font-sans text-[13px] transition-colors",
                category === slug
                  ? "border-moss bg-moss text-white"
                  : "border-line-strong text-ink hover:border-ink hover:bg-sunken",
              )}
            >
              {item.title}
            </Link>
          );
        })}
      </nav>

      {filtered.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="No articles in this category"
            description="Try another category or read all essays."
            action={
              <Link
                href="/blog"
                onClick={handleCategory("")}
                className="text-sm font-medium text-ink underline underline-offset-4"
              >
                All essays
              </Link>
            }
          />
        </div>
      ) : (
        <>
          <div className="mt-8">
            <h2 className="sr-only">Essays</h2>
            <ArticleCardItem article={filtered[0]!} featured />
          </div>
          {filtered.length > 1 ? (
            <div className="mt-6">
              <CardGrid className="xl:grid-cols-3">
                {filtered.slice(1).map((article) => (
                  <ArticleCardItem key={article._id} article={article} />
                ))}
              </CardGrid>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
