import type { Metadata } from "next";
import { CardGrid, IndoorSpaceCardItem } from "@/components/cards";
import { PageHeader } from "@/components/ui/navigation";
import { ButtonLink, EmptyState } from "@/components/ui/primitives";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { indoorSpacesListQuery } from "@/sanity/lib/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import type { IndoorSpaceCard } from "@/types/content";

export const metadata: Metadata = buildMetadata({
  title: "Indoor Green Spaces & Room Plants",
  description:
    "Concepts for placing terrariums, moss and miniature forests in real rooms: light, humidity, surfaces and maintenance.",
  path: "/indoor-green-spaces",
});

export default async function IndoorSpacesPage() {
  const spaces = await sanityFetch<IndoorSpaceCard[]>(indoorSpacesListQuery, {}, [tags.indoor]);

  return (
    <>
      <PageHeader
        eyebrow="Indoor green worlds"
        title="Spaces, not just containers"
        intro="A miniature landscape only works if it belongs where it lives. These concepts start with the room, the light and the time you have."
      >
        <ButtonLink href="/indoor-green-spaces/planner" variant="secondary">
          Try the room planner
        </ButtonLink>
      </PageHeader>

      <div className="container-page py-12 md:py-16">
        {spaces.length === 0 ? (
          <EmptyState
            title="No indoor concepts published"
            description="Indoor space concepts will appear here once they are published in the studio."
          />
        ) : (
          <CardGrid>
            <h2 className="sr-only">Indoor green spaces</h2>
            {spaces.map((space) => (
              <IndoorSpaceCardItem key={space._id} space={space} />
            ))}
          </CardGrid>
        )}
      </div>
    </>
  );
}
