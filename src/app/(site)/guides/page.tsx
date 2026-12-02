import type { Metadata } from "next";
import Link from "next/link";
import { CardGrid, GuideCardItem } from "@/components/cards";
import { DirectoryFilters } from "@/components/filters/directory-filters";
import { PageHeader } from "@/components/ui/navigation";
import { EmptyState } from "@/components/ui/primitives";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { guidesListQuery } from "@/sanity/lib/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import { siteUrl } from "@/sanity/env";
import type { GuideSummary } from "@/types/content";

export const metadata: Metadata = buildMetadata({
  title: "Terrarium & Paludarium Guides",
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
  const listSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "BioTerraLab guides",
    itemListElement: guides.slice(0, 20).map((guide, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${siteUrl}/guides/${guide.slug.current}`,
      name: guide.title,
    })),
  };

  return (
    <>
      <PageHeader
        eyebrow="Learning system"
        title="Guides for building and keeping a miniature ecosystem"
        intro="Start with the container, then the substrate, then the planting. Each guide is written to be used during a build, not just read once."
      />

      <div className="container-page py-10 md:py-14">
        <section aria-labelledby="start-here-heading" className="mb-10 rounded-xl border border-line bg-surface p-5 shadow-soft md:p-6">
          <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-warm">New to terrariums?</p>
              <h2 id="start-here-heading" className="mt-2 font-display text-2xl text-ink">
                Start with the container, then the layers, then the plants.
              </h2>
            </div>
            <Link href="/tools/terrarium-size-calculator" className="text-[0.75rem] font-medium text-ink link-underline">
              Check your dimensions first <span aria-hidden="true">→</span>
            </Link>
          </div>
          <ol className="mt-5 grid gap-3 md:grid-cols-3">
            {[
              {
                href: "/guides/choose-container",
                step: "01",
                title: "Choose the container",
                text: "Match the enclosure to the plants and the room, not to a photograph.",
              },
              {
                href: "/guides/drainage-layer",
                step: "02",
                title: "Build the layers",
                text: "Drainage, mesh and substrate: the part that decides how the system ages.",
              },
              {
                href: "/guides/planting-terrarium",
                step: "03",
                title: "Plant without overcrowding",
                text: "Leave room for growth, airflow, access and the first pruning.",
              },
            ].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="group flex h-full gap-3 rounded-lg border border-line bg-page/60 p-3.5 transition-colors hover:border-leaf/45 hover:bg-sunken/40">
                  <span className="font-mono text-[0.625rem] text-muted">{item.step}</span>
                  <span>
                    <span className="block font-display text-[1.05rem] leading-tight text-ink">{item.title}</span>
                    <span className="mt-1 block text-[0.75rem] leading-relaxed text-muted">{item.text}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>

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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(listSchema) }} />
    </>
  );
}
