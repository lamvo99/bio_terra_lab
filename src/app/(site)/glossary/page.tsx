import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/navigation";
import { EmptyState } from "@/components/ui/primitives";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { glossaryListQuery } from "@/sanity/lib/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import type { GlossarySummary } from "@/types/content";

export const metadata: Metadata = buildMetadata({
  title: "Glossary",
  description:
    "Plain-language definitions for terrarium and paludarium terms: false bottom, drainage layer, epiphyte, photoperiod, PPFD and more.",
  path: "/glossary",
});

export default async function GlossaryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const q = typeof raw.q === "string" ? raw.q.trim() : "";

  const terms = await sanityFetch<GlossarySummary[]>(
    glossaryListQuery,
    { q: q ? `*${q}*` : null },
    [tags.glossary],
  );

  const groups = new Map<string, GlossarySummary[]>();
  for (const term of [...terms].sort((a, b) => a.term.localeCompare(b.term))) {
    const letter = term.term.charAt(0).toUpperCase();
    const existing = groups.get(letter) ?? [];
    existing.push(term);
    groups.set(letter, existing);
  }

  return (
    <>
      <PageHeader
        eyebrow="Glossary"
        title="The words used in miniature ecosystem design"
        intro="Short, plain definitions with the context that matters — not marketing language."
      >
        <form action="/glossary" method="get" role="search" className="flex max-w-md gap-2">
          <label htmlFor="glossary-search" className="sr-only">
            Search the glossary
          </label>
          <input
            id="glossary-search"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Search a term"
            className="h-11 w-full rounded-md border border-border bg-paper px-3 text-sm outline-none focus:border-forest"
          />
          <button type="submit" className="h-11 shrink-0 rounded-md bg-forest px-4 text-sm font-medium text-white">
            Search
          </button>
        </form>
      </PageHeader>

      <div className="container-page py-10 md:py-14">
        {terms.length === 0 ? (
          <EmptyState
            title="No terms match"
            description="Try a shorter search, or browse the full glossary."
            action={
              <Link href="/glossary" className="text-sm font-medium text-forest underline underline-offset-4">
                All terms
              </Link>
            }
          />
        ) : (
          <div className="mx-auto max-w-3xl">
            <p className="border-b border-border pb-4 text-sm text-muted">
              <span className="font-medium text-charcoal">{terms.length}</span>{" "}
              {terms.length === 1 ? "term" : "terms"}
              {q ? ` for “${q}”` : ""}
            </p>
            {[...groups.entries()].map(([letter, items]) => (
              <section key={letter} aria-label={`Terms starting with ${letter}`} className="mt-8">
                <h2 className="font-display text-lg text-forest">{letter}</h2>
                <dl className="mt-2 divide-y divide-border border-t border-border">
                  {items.map((term) => (
                    <div key={term._id} className="py-4">
                      <dt>
                        <Link
                          href={`/glossary/${term.slug.current}`}
                          className="font-display text-lg text-deep-forest hover:text-forest"
                        >
                          {term.term}
                        </Link>
                      </dt>
                      <dd className="mt-1 text-[0.875rem] leading-relaxed text-muted">{term.summary}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
