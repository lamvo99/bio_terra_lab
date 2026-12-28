"use client";

import { useMemo } from "react";
import Link from "next/link";
import { CardGrid, ProblemCardItem } from "@/components/cards";
import { EmptyState } from "@/components/ui/primitives";
import { matchesSearch, useListingQuery } from "@/lib/listing-query";
import type { ProblemSummary } from "@/types/content";

export function ProblemsClient({ problems }: { problems: ProblemSummary[] }) {
  const { values, update } = useListingQuery("/problems");
  const q = values.q ?? "";

  const filtered = useMemo(
    () => problems.filter((problem) => matchesSearch(q, problem.title, problem.summary)),
    [problems, q],
  );

  return (
    <div className="container-page py-10 md:py-14">
      <h2 className="sr-only">Troubleshooting entries</h2>
      <p className="border-b border-line pb-4 text-sm text-muted">
        <span className="font-medium text-ink">{filtered.length}</span>{" "}
        {filtered.length === 1 ? "entry" : "entries"}
        {q ? ` for “${q}”` : ""}
      </p>
      {filtered.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="No matching problems"
            description="Try a broader term such as mould, light, water or pest, or browse all entries."
            action={
              <Link
                href="/problems"
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
                  event.preventDefault();
                  update({});
                }}
                className="text-sm font-medium text-ink underline underline-offset-4"
              >
                All troubleshooting entries
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-6">
          <CardGrid>
            {filtered.map((problem) => (
              <ProblemCardItem key={problem._id} problem={problem} />
            ))}
          </CardGrid>
        </div>
      )}
    </div>
  );
}
