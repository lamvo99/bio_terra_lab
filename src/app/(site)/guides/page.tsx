import type { Metadata } from "next";
import Link from "next/link";
import { CardGrid, GuideCardItem } from "@/components/cards";
import { DirectoryFilters } from "@/components/filters/directory-filters";
import { PageHeader } from "@/components/ui/navigation";
import { EmptyState } from "@/components/ui/primitives";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { guidesListQuery } from "@/sanity/lib/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import type { GuideSummary } from "@/types/content";

export const metadata: Metadata = buildMetadata({
  title: "Guides",
  description:
    "Practical terrarium, paludarium and plant-care guides written around real decisions: substrate, drainage, planting, humidity and maintenance.",
  path: "/guides",
});

export default async function GuidesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const flat: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw)) {
    const single = Array.isArray(value) ? value[0] : value;
    if (single) flat[key] = single;
  }

  const params = {
    difficulty: flat.difficulty ?? null,
    q: flat.q ? `*${flat.q}*` : null,
  };
  const guides = await sanityFetch<GuideSummary[]>(guidesListQuery, params, [tags.guide]);

  return (
    <>
      <PageHeader
        eyebrow="Learning system"
        title="Guides for building and keeping a miniature ecosystem"
        intro="Start with the container, then the substrate, then the planting. Each guide is written to be used during a build, not just read once."
      />

      <div className="container-page py-10 md:py-14">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12">
          <aside aria-label="Filters" className="min-w-0">
            <div className="lg:sticky lg:top-24">
              <DirectoryFilters
                basePath="/guides"
                values={flat}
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
              />
            </div>
          </aside>
          <div className="min-w-0">
            <h2 className="sr-only">Guides</h2>
            <p className="border-b border-line pb-4 text-sm text-muted">
              <span className="font-medium text-ink">{guides.length}</span>{" "}
              {guides.length === 1 ? "guide" : "guides"}
            </p>
            {guides.length === 0 ? (
              <div className="mt-8">
                <EmptyState
                  title="No guides match"
                  description="Try clearing the level filter or searching for a broader topic such as humidity or substrate."
                  action={
                    <Link href="/guides" className="text-sm font-medium text-ink underline underline-offset-4">
                      All guides
                    </Link>
                  }
                />
              </div>
            ) : (
              <div className="mt-6">
                <CardGrid className="xl:grid-cols-2">
                  {guides.map((guide) => (
                    <GuideCardItem key={guide._id} guide={guide} />
                  ))}
                </CardGrid>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
