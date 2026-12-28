"use client";

import { useMemo } from "react";
import Link from "next/link";
import { EmptyState } from "@/components/ui/primitives";
import { matchesSearch, useListingQuery } from "@/lib/listing-query";
import type { GlossarySummary } from "@/types/content";

export function GlossaryClient({ terms }: { terms: GlossarySummary[] }) {
  const { values, update } = useListingQuery("/glossary");
  const q = values.q ?? "";

  const filtered = useMemo(
    () =>
      terms.filter((term) => matchesSearch(q, term.term, term.summary, term.alsoKnownAs)),
    [terms, q],
  );

  const groups = useMemo(() => {
    const grouped = new Map<string, GlossarySummary[]>();
    for (const term of [...filtered].sort((a, b) => a.term.localeCompare(b.term))) {
      const letter = term.term.charAt(0).toUpperCase();
      const existing = grouped.get(letter) ?? [];
      existing.push(term);
      grouped.set(letter, existing);
    }
    return grouped;
  }, [filtered]);

  return (
    <div className="container-page py-10 md:py-14">
      {filtered.length === 0 ? (
        <EmptyState
          title="No terms match"
          description="Try a shorter search, or browse the full glossary."
          action={
            <Link
              href="/glossary"
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
                event.preventDefault();
                update({});
              }}
              className="text-sm font-medium text-ink underline underline-offset-4"
            >
              All terms
            </Link>
          }
        />
      ) : (
        <div className="grid gap-10 lg:grid-cols-[8rem_minmax(0,1fr)] lg:gap-14">
          <nav aria-label="Glossary letters" className="lg:sticky lg:top-24 lg:self-start">
            <p className="text-[0.5625rem] font-semibold uppercase tracking-[0.16em] text-muted">Jump to</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {[...groups.keys()].map((letter) => (
                <a
                  key={letter}
                  href={`#letter-${letter}`}
                  className="flex h-7 w-7 items-center justify-center border border-line bg-surface text-[0.6875rem] text-ink transition-colors hover:border-brand/40 hover:bg-sunken"
                >
                  {letter}
                </a>
              ))}
            </div>
          </nav>

          <div>
            <p className="border-b border-line pb-4 text-sm text-muted">
              <span className="font-medium text-ink">{filtered.length}</span>{" "}
              {filtered.length === 1 ? "term" : "terms"}
              {q ? ` for “${q}”` : ""}
            </p>

            <div className="mt-6 columns-1 gap-10 md:columns-2">
              {[...groups.entries()].map(([letter, items]) => (
                <section
                  key={letter}
                  id={`letter-${letter}`}
                  aria-label={`Terms starting with ${letter}`}
                  className="mb-8 break-inside-avoid scroll-mt-24"
                >
                  <h2 className="flex items-baseline gap-3 font-display text-[1.6rem] text-ink">
                    {letter}
                    <span className="text-[0.625rem] uppercase tracking-[0.14em] text-muted">{items.length}</span>
                  </h2>
                  <dl className="mt-2 border-t border-line">
                    {items.map((term) => (
                      <div key={term._id} className="border-b border-line py-3.5">
                        <dt>
                          <Link
                            href={`/glossary/${term.slug.current}`}
                            className="font-display text-[1.15rem] text-ink transition-colors hover:text-leaf"
                          >
                            {term.term}
                          </Link>
                        </dt>
                        <dd className="mt-1 text-[0.8125rem] leading-relaxed text-muted">{term.summary}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
