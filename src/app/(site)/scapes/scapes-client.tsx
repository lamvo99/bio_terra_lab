"use client";

import { useMemo } from "react";
import Link from "next/link";
import { CardGrid, ScapeCardItem } from "@/components/cards";
import { DirectoryFilters } from "@/components/filters/directory-filters";
import { EmptyState } from "@/components/ui/primitives";
import { DIFFICULTY_OPTIONS } from "@/lib/content/labels";
import { matchesSearch, useListingQuery } from "@/lib/listing-query";
import type { ScapeCard, TerrariumTypeCard } from "@/types/content";

export function ScapesClient({
  scapes,
  ecosystems,
}: {
  scapes: ScapeCard[];
  ecosystems: TerrariumTypeCard[];
}) {
  const { values, update } = useListingQuery("/scapes");
  const ecosystem = values.ecosystem ?? "";
  const difficulty = values.difficulty ?? "";
  const q = values.q ?? "";

  const filtered = useMemo(
    () =>
      scapes.filter((scape) => {
        if (ecosystem && scape.ecosystemType?.slug.current !== ecosystem) return false;
        if (difficulty && scape.buildDifficulty !== difficulty) return false;
        if (q && !matchesSearch(q, scape.title, scape.summary)) return false;
        return true;
      }),
    [scapes, ecosystem, difficulty, q],
  );

  return (
    <div className="container-page py-10 md:py-14">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12">
        <aside aria-label="Filters" className="min-w-0">
          <div className="lg:sticky lg:top-24">
            <DirectoryFilters
              basePath="/scapes"
              values={values}
              searchLabel="Search design plans"
              searchPlaceholder="Ecosystem, material or plan name"
              searchId="scape-filter-search"
              selects={[
                {
                  name: "ecosystem",
                  label: "Ecosystem",
                  options: ecosystems.map((item) => ({
                    value: item.slug.current,
                    label: item.title,
                  })),
                },
                {
                  name: "difficulty",
                  label: "Build difficulty",
                  options: DIFFICULTY_OPTIONS,
                },
              ]}
              onChange={(next) => update(next)}
            />
          </div>
        </aside>

        <div className="min-w-0">
          <h2 className="sr-only">Design plans</h2>
          <p className="border-b border-line pb-4 text-sm text-muted">
            <span className="font-medium text-ink">{filtered.length}</span>{" "}
            {filtered.length === 1 ? "design plan" : "design plans"}
          </p>

          {filtered.length === 0 ? (
            <div className="mt-8">
              <EmptyState
                title="No design plans match these filters"
                description="Clear the filters to see the full library, or search for a material such as stone or cork."
                action={
                  <Link
                    href="/scapes"
                    onClick={(event) => {
                      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
                      event.preventDefault();
                      update({});
                    }}
                    className="text-sm font-medium text-ink underline underline-offset-4"
                  >
                    Reset the library
                  </Link>
                }
              />
            </div>
          ) : (
            <div className="mt-6">
              <CardGrid className="xl:grid-cols-2">
                {filtered.map((scape, index) => (
                  <ScapeCardItem key={scape._id} scape={scape} priority={index < 2} />
                ))}
              </CardGrid>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
