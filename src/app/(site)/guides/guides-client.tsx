"use client";

import { useMemo } from "react";
import Link from "next/link";
import { CardGrid, GuideCardItem } from "@/components/cards";
import { DirectoryFilters } from "@/components/filters/directory-filters";
import { EmptyState } from "@/components/ui/primitives";
import type { GuideSummary } from "@/types/content";
import { matchesSearch, useListingQuery } from "@/lib/listing-query";

export function GuidesClient({ guides }: { guides: GuideSummary[] }) {
  const { values, update } = useListingQuery("/guides");
  const difficulty = values.difficulty ?? "";
  const q = values.q ?? "";

  const filtered = useMemo(
    () =>
      guides.filter((guide) => {
        if (difficulty && guide.difficulty !== difficulty) return false;
        if (q && !matchesSearch(q, guide.title, guide.summary)) return false;
        return true;
      }),
    [guides, difficulty, q],
  );

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12">
      <aside aria-label="Filters" className="min-w-0">
        <div className="lg:sticky lg:top-24">
          <DirectoryFilters
            basePath="/guides"
            values={values}
            searchLabel="Search guides"
            searchPlaceholder="Container, substrate or technique"
            searchId="guide-filter-search"
            selects={[
              {
                name: "difficulty",
                label: "Level",
                options: [
                  { value: "beginner", label: "Beginner" },
                  { value: "easy", label: "Easy" },
                  { value: "moderate", label: "Moderate" },
                  { value: "advanced", label: "Advanced" },
                ],
              },
            ]}
            onChange={(next) => update(next)}
          />
        </div>
      </aside>
      <div className="min-w-0">
        <h2 className="sr-only">Guides</h2>
        <p className="border-b border-line pb-4 text-sm text-muted">
          <span className="font-medium text-ink">{filtered.length}</span>{" "}
          {filtered.length === 1 ? "guide" : "guides"}
        </p>
        {filtered.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              title="No guides match"
              description="Try clearing the level filter or searching for a broader topic such as humidity or substrate."
              action={
                <Link
                  href="/guides"
                  onClick={(event) => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
                    event.preventDefault();
                    update({});
                  }}
                  className="text-sm font-medium text-ink underline underline-offset-4"
                >
                  All guides
                </Link>
              }
            />
          </div>
        ) : (
          <div className="mt-6">
            <CardGrid className="xl:grid-cols-2">
              {filtered.map((guide) => (
                <GuideCardItem key={guide._id} guide={guide} />
              ))}
            </CardGrid>
          </div>
        )}
      </div>
    </div>
  );
}
