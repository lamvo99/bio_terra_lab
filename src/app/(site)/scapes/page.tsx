import type { Metadata } from "next";
import Link from "next/link";
import { CardGrid, ScapeCardItem } from "@/components/cards";
import { DirectoryFilters } from "@/components/filters/directory-filters";
import { PageHeader } from "@/components/ui/navigation";
import { ButtonLink, EmptyState } from "@/components/ui/primitives";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { scapesListQuery, terrariumTypesQuery } from "@/sanity/lib/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import type { ScapeCard, TerrariumTypeCard } from "@/types/content";

export const metadata: Metadata = buildMetadata({
  title: "Scape library",
  description:
    "Naturalistic terrarium, paludarium and vivarium builds with plant lists, materials, substrate recipes and step-by-step notes.",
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
  const withoutPhotography = scapes.filter((scape) => !scape.mainImage?.image?.asset?._ref).length;

  return (
    <>
      <PageHeader
        eyebrow="Inspiration library"
        title="Builds you can actually reproduce"
        intro="Every scape lists its plants, materials, substrate and sequence. No fake likes, no unexplained hero shots."
      >
        <ButtonLink href="/scapes/planner" variant="secondary">
          Plan your own scape
        </ButtonLink>
      </PageHeader>

      <div className="container-page py-10 md:py-14">
        <div className="grid gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12">
          <aside aria-label="Filters">
            <div className="lg:sticky lg:top-24">
              <DirectoryFilters
                basePath="/scapes"
                values={flat}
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
                    options: [
                      { value: "beginner", label: "Beginner" },
                      { value: "easy", label: "Easy" },
                      { value: "moderate", label: "Moderate" },
                      { value: "advanced", label: "Advanced" },
                      { value: "expert", label: "Expert" },
                    ],
                  },
                ]}
              />
            </div>
          </aside>

          <div>
            <h2 className="sr-only">Builds</h2>
            <p className="border-b border-border pb-4 text-sm text-muted">
              <span className="font-medium text-charcoal">{scapes.length}</span>{" "}
              {scapes.length === 1 ? "build" : "builds"}
            </p>

            {withoutPhotography > 0 ? (
              <p className="mt-4 border-l-2 border-earth/60 pl-3 text-[0.75rem] leading-relaxed text-muted">
                {withoutPhotography === 1 ? "This build has" : `${withoutPhotography} builds have`} no verified photograph
                yet. The plan card shows the ecosystem, dimensions, difficulty and build time instead of unrelated stock
                imagery.
              </p>
            ) : null}

            {scapes.length === 0 ? (
              <div className="mt-8">
                <EmptyState
                  title="No builds match these filters"
                  description="Clear the filters to see the full library, or search for a material such as stone or cork."
                  action={
                    <Link href="/scapes" className="text-sm font-medium text-forest underline underline-offset-4">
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
