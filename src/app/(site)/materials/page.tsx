import type { Metadata } from "next";
import Link from "next/link";
import { CardGrid, MaterialCardItem } from "@/components/cards";
import { DirectoryFilters } from "@/components/filters/directory-filters";
import { PageHeader } from "@/components/ui/navigation";
import { EmptyState } from "@/components/ui/primitives";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { materialsListQuery } from "@/sanity/lib/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import type { MaterialCard } from "@/types/content";

export const metadata: Metadata = buildMetadata({
  title: "Terrarium Materials Library",
  description:
    "What each terrarium material actually does: drainage, aeration, water retention, preparation, safety and limitations.",
  path: "/materials",
});

const TYPES = [
  { value: "substrate-component", label: "Substrate component" },
  { value: "drainage", label: "Drainage" },
  { value: "hardscape", label: "Hardscape" },
  { value: "decoration", label: "Decoration" },
  { value: "filter-media", label: "Filter media" },
  { value: "fixative", label: "Fixative / adhesive" },
  { value: "container", label: "Container" },
  { value: "growing-surface", label: "Growing surface" },
];

const ECOSYSTEMS = [
  { value: "closed-terrarium", label: "Closed terrarium" },
  { value: "open-terrarium", label: "Open terrarium" },
  { value: "semi-open-terrarium", label: "Semi-open terrarium" },
  { value: "paludarium", label: "Paludarium" },
  { value: "bioactive-vivarium", label: "Bioactive vivarium" },
  { value: "indoor-display", label: "Indoor display" },
];

export default async function MaterialsPage({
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
    type: flat.type ?? null,
    ecosystem: flat.ecosystem ?? null,
    q: flat.q ? `*${flat.q}*` : null,
  };

  const materials = await sanityFetch<MaterialCard[]>(materialsListQuery, params, [tags.material]);

  return (
    <>
      <PageHeader
        eyebrow="Materials library"
        title="Know what each material is doing"
        intro="Drainage, aeration, water retention and safety — with the limitations stated as clearly as the advantages."
      />
      <div className="container-page py-10 md:py-14">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12">
          <aside aria-label="Filters" className="min-w-0">
            <div className="lg:sticky lg:top-24">
              <DirectoryFilters
                basePath="/materials"
                values={flat}
                searchLabel="Search materials"
                searchPlaceholder="Material, use or property"
                searchId="material-filter-search"
                selects={[
                  { name: "type", label: "Material type", options: TYPES },
                  { name: "ecosystem", label: "Suitable for", options: ECOSYSTEMS },
                ]}
              />
            </div>
          </aside>
          <div className="min-w-0">
            <h2 className="sr-only">Material records</h2>
            <p className="border-b border-line pb-4 text-sm text-muted">
              <span className="font-medium text-ink">{materials.length}</span>{" "}
              {materials.length === 1 ? "material" : "materials"}
            </p>
            {materials.length === 0 ? (
              <div className="mt-8">
                <EmptyState
                  title="No materials match"
                  description="Try a different type or ecosystem, or clear the filters to see the whole library."
                  action={
                    <Link href="/materials" className="text-sm font-medium text-ink underline underline-offset-4">
                      Reset the library
                    </Link>
                  }
                />
              </div>
            ) : (
              <div className="mt-6">
                <CardGrid className="lg:grid-cols-2">
                  {materials.map((material) => (
                    <MaterialCardItem key={material._id} material={material} />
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
