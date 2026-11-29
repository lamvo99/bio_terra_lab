import type { Metadata } from "next";
import Link from "next/link";
import { CardGrid, ProblemCardItem } from "@/components/cards";
import { PageHeader } from "@/components/ui/navigation";
import { EmptyState } from "@/components/ui/primitives";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { problemsListQuery } from "@/sanity/lib/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import type { ProblemSummary } from "@/types/content";

export const metadata: Metadata = buildMetadata({
  title: "Troubleshooting",
  description:
    "Diagnose mould, algae, root rot, pests and plant decline in terrariums and paludariums with symptom-led guidance.",
  path: "/problems",
});

export default async function ProblemsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const q = typeof raw.q === "string" ? raw.q.trim() : "";

  const problems = await sanityFetch<ProblemSummary[]>(
    problemsListQuery,
    { q: q ? `*${q}*` : null },
    [tags.problem],
  );

  return (
    <>
      <PageHeader
        eyebrow="Troubleshooting"
        title="Diagnose the problem before changing everything"
        intro="Symptoms first, then causes, then a check you can actually perform. Nothing here recommends a chemical treatment without a source."
      >
        <form action="/problems" method="get" role="search" className="flex max-w-md gap-2">
          <label htmlFor="problem-search" className="sr-only">
            Search problems
          </label>
          <input
            id="problem-search"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Search a symptom, e.g. mould or yellow leaves"
            className="h-11 w-full rounded-md border border-border bg-paper px-3 text-sm outline-none focus:border-forest"
          />
          <button type="submit" className="h-11 shrink-0 rounded-md bg-forest px-4 text-sm font-medium text-white">
            Search
          </button>
        </form>
      </PageHeader>

      <div className="container-page py-10 md:py-14">
        <h2 className="sr-only">Troubleshooting entries</h2>
        <p className="border-b border-border pb-4 text-sm text-muted">
          <span className="font-medium text-charcoal">{problems.length}</span>{" "}
          {problems.length === 1 ? "entry" : "entries"}
          {q ? ` for “${q}”` : ""}
        </p>
        {problems.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              title="No matching problems"
              description="Try a broader term such as mould, light, water or pest, or browse all entries."
              action={
                <Link href="/problems" className="text-sm font-medium text-forest underline underline-offset-4">
                  All troubleshooting entries
                </Link>
              }
            />
          </div>
        ) : (
          <div className="mt-6">
            <CardGrid>
              {problems.map((problem) => (
                <ProblemCardItem key={problem._id} problem={problem} />
              ))}
            </CardGrid>
          </div>
        )}
      </div>
    </>
  );
}
