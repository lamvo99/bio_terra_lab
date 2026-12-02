import type { Metadata } from "next";
import { CardGrid, TerrariumTypeCardItem } from "@/components/cards";
import { PageHeader } from "@/components/ui/navigation";
import { EmptyState } from "@/components/ui/primitives";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { terrariumTypesQuery } from "@/sanity/lib/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import type { TerrariumTypeCard } from "@/types/content";

export const metadata: Metadata = buildMetadata({
  title: "Terrarium & Ecosystem Types",
  description:
    "Closed, semi-open, open, mossarium, paludarium, bioactive vivarium, bottle garden and miniature forest: what each format actually requires.",
  path: "/terrarium-types",
});

export default async function TerrariumTypesPage() {
  const ecosystems = await sanityFetch<TerrariumTypeCard[]>(terrariumTypesQuery, {}, [tags.terrariumType]);

  return (
    <>
      <PageHeader
        eyebrow="Explore ecosystems"
        title="Choose the environment before the plants"
        intro="The enclosure decides humidity, airflow and maintenance. These eight formats cover most indoor builds, from a sealed jar to a land-and-water paludarium."
      />

      <div className="container-page py-12 md:py-16">
        {ecosystems.length === 0 ? (
          <EmptyState
            title="No ecosystem types published"
            description="Ecosystem records will appear here once they are published in the studio."
          />
        ) : (
          <CardGrid>
            <h2 className="sr-only">Ecosystem types</h2>
            {ecosystems.map((ecosystem, index) => (
              <TerrariumTypeCardItem
                key={ecosystem._id}
                ecosystem={ecosystem}
                featured={index === 0}
                className={index === 0 ? "sm:col-span-2" : undefined}
              />
            ))}
          </CardGrid>
        )}
      </div>
    </>
  );
}
