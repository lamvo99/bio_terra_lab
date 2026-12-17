import type { Metadata } from "next";
import Link from "next/link";
import { CardGrid, ScapeCardItem } from "@/components/cards";
import { DirectoryFilters } from "@/components/filters/directory-filters";
import { PageHeader } from "@/components/ui/navigation";
import { ButtonLink, EmptyState } from "@/components/ui/primitives";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { scapesListQuery, terrariumTypesQuery } from "@/sanity/lib/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import { DIFFICULTY_OPTIONS } from "@/lib/content/labels";
import type { ScapeCard, TerrariumTypeCard } from "@/types/content";

export const metadata: Metadata = buildMetadata({
  title: "Terrarium & Paludarium Design Plans",
  description:
    "Design plans for naturalistic terrarium, paludarium and vivarium builds with plant lists, materials, substrate recipes and step-by-step sequences.",
  path: "/scapes",
});

export default async function ScapesPage({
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
    ecosystem: flat.ecosystem ?? null,
    difficulty: flat.difficulty ?? null,
    q: flat.q ? `*${flat.q}*` : null,
  };

  const [scapes, ecosystems] = await Promise.all([
    sanityFetch<ScapeCard[]>(scapesListQuery, params, [tags.scape]),
    sanityFetch<TerrariumTypeCard[]>(terrariumTypesQuery, {}, [tags.terrariumType]),
  ]);

  return (
    <>
      <PageHeader
        eyebrow="Design plan library"
        title="Design plans you can reproduce"
        intro="Every design plan shows its substrate layers, planting plan, materials and sequence. These are planning specifications, not records of completed builds; where no photograph exists, the cross-section carries the plan."
      >
        <ButtonLink href="/scapes/planner" variant="secondary">
          Plan your own scape
        </ButtonLink>
      </PageHeader>

      <div className="container-page py-10 md:py-14">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12">
          <aside aria-label="Filters" className="min-w-0">
            <div className="lg:sticky lg:top-24">
              <DirectoryFilters
                basePath="/scapes"
                values={flat}
                searchLabel="Search design plans"
                searchPlaceholder="Ecosystem, material or plan name"
                searchId="scape-filter-search"
                selects={[
                  {
                    name: "ecosystem",
                    label: "Ecosystem",
                    options: ecosystems.map((ecosystem) => ({
                      value: ecosystem.slug.current,
                      label: ecosystem.title,
                    })),
                  },
                  {
                    name: "difficulty",
                    label: "Build difficulty",
                    options: DIFFICULTY_OPTIONS,
                  },
                ]}
              />
            </div>
          </aside>

          <div className="min-w-0">
            <h2 className="sr-only">Design plans</h2>
            <p className="border-b border-line pb-4 text-sm text-muted">
              <span className="font-medium text-ink">{scapes.length}</span>{" "}
              {scapes.length === 1 ? "design plan" : "design plans"}
            </p>

            {scapes.length === 0 ? (
              <div className="mt-8">
                <EmptyState
                  title="No design plans match these filters"
                  description="Clear the filters to see the full library, or search for a material such as stone or cork."
                  action={
                    <Link href="/scapes" className="text-sm font-medium text-ink underline underline-offset-4">
                      Reset the library
                    </Link>
                  }
                />
              </div>
            ) : (
              <div className="mt-6">
                <CardGrid className="xl:grid-cols-2">
                  {scapes.map((scape, index) => (
                    <ScapeCardItem key={scape._id} scape={scape} priority={index < 2} />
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
