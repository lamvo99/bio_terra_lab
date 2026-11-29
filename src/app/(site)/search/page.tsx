import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/navigation";
import { SanityImage } from "@/components/content/sanity-image";
import { EmptyState } from "@/components/ui/primitives";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { searchQuery } from "@/sanity/lib/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import { hrefForType, typeLabel } from "@/lib/content/routes";
import type { BaseCard } from "@/types/content";

const TYPES = [
  "plant",
  "material",
  "substrate",
  "terrariumType",
  "guide",
  "article",
  "scape",
  "problem",
  "glossaryTerm",
  "indoorGreenSpace",
];

export const metadata: Metadata = buildMetadata({
  title: "Search",
  description: "Search the BioTerraLab plant database, materials, substrates, guides, articles, scapes, problems and glossary.",
  path: "/search",
  noIndex: true,
});

interface SearchRow extends Pick<BaseCard, "_id" | "_type" | "title" | "summary" | "slug"> {
  kind?: string | null;
  mainImage?: BaseCard["mainImage"];
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const q = typeof raw.q === "string" ? raw.q.trim() : "";

  const results =
    q.length >= 2
      ? await sanityFetch<SearchRow[]>(searchQuery, { q: `*${q}*`, types: TYPES }, [
          tags.plant,
          tags.material,
          tags.substrate,
          tags.guide,
          tags.article,
          tags.scape,
          tags.problem,
          tags.glossary,
          tags.indoor,
        ])
      : [];

  const grouped = new Map<string, SearchRow[]>();
  for (const result of results) {
    const existing = grouped.get(result._type) ?? [];
    existing.push(result);
    grouped.set(result._type, existing);
  }

  return (
    <div className="container-page py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Search" }]} />
      <h1 className="mt-6 text-4xl md:text-5xl">Search</h1>
      <form action="/search" method="get" role="search" className="mt-6 max-w-2xl">
        <label htmlFor="search-page-input" className="sr-only">
          Search BioTerraLab
        </label>
        <div className="flex flex-col gap-2 rounded-md border border-border bg-paper p-1.5 sm:flex-row">
          <input
            id="search-page-input"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Plant, material, guide, problem…"
            className="h-11 w-full bg-transparent px-3 text-[0.9375rem] outline-none placeholder:text-muted"
          />
          <button type="submit" className="h-11 shrink-0 rounded bg-forest px-5 text-sm font-medium text-white">
            Search
          </button>
        </div>
      </form>

      <div className="mt-10">
        {q.length < 2 ? (
          <p className="max-w-xl text-sm leading-relaxed text-muted">
            Enter at least two characters. Search covers published plants, moss, ferns, materials, substrates, guides,
            articles, scapes, problems, glossary terms and indoor concepts.
          </p>
        ) : results.length === 0 ? (
          <EmptyState
            title={`No results for “${q}”`}
            description="Try a scientific name, a material, or a broader symptom such as mould, light or drainage."
            action={
              <Link href="/plants" className="text-sm font-medium text-forest underline underline-offset-4">
                Browse the plant database
              </Link>
            }
          />
        ) : (
          <div className="space-y-10">
            <p className="text-sm text-muted">
              <span className="font-medium text-charcoal">{results.length}</span> results for “{q}”
            </p>
            {[...grouped.entries()].map(([type, rows]) => (
              <section key={type} aria-label={typeLabel(type)}>
                <h2 className="border-b border-border pb-2 text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-muted">
                  {typeLabel(type)} · {rows.length}
                </h2>
                <ul className="divide-y divide-border">
                  {rows.map((row) => (
                    <li key={row._id}>
                      <Link
                        href={hrefForType(row._type, row.slug?.current)}
                        className="group flex items-baseline justify-between gap-6 py-4"
                      >
                        <span className="flex min-w-0 items-start gap-3">
                          {row.mainImage?.image?.asset?._ref ? (
                            <span className="relative mt-0.5 h-14 w-14 shrink-0 overflow-hidden border border-border bg-mist">
                              <SanityImage
                                image={row.mainImage}
                                alt={row.mainImage?.alt ?? row.title}
                                sizes="56px"
                                showPendingLabel={false}
                              />
                            </span>
                          ) : null}
                          <span className="min-w-0">
                            <span className="block font-display text-lg text-deep-forest group-hover:text-forest">
                              {row.title}
                            </span>
                            <span className="mt-0.5 line-clamp-2 block text-[0.8125rem] text-muted">{row.summary}</span>
                          </span>
                        </span>
                        <span aria-hidden="true" className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5">
                          →
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
