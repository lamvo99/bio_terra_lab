import type { Metadata } from "next";
import { CardGrid, SubstrateCardItem } from "@/components/cards";
import { PageHeader } from "@/components/ui/navigation";
import { ButtonLink, EmptyState } from "@/components/ui/primitives";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { substratesListQuery } from "@/sanity/lib/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import type { SubstrateCard } from "@/types/content";

export const metadata: Metadata = buildMetadata({
  title: "Terrarium Substrate Recipes",
  description:
    "Workable substrate recipes for closed terrariums, paludaria, mossariums and bioactive vivariums, with ratios you can scale.",
  path: "/substrates",
});

export default async function SubstratesPage() {
  const recipes = await sanityFetch<SubstrateCard[]>(substratesListQuery, {}, [tags.substrate]);

  return (
    <>
      <PageHeader
        eyebrow="Substrate library"
        title="Recipes written in parts, not vague handfuls"
        intro="Each recipe lists its components, ratio and intended ecosystem. Open a recipe to scale the quantities to your container."
      >
        <ButtonLink href="/tools/substrate-calculator" variant="secondary">
          Open the substrate calculator
        </ButtonLink>
      </PageHeader>

      <div className="container-page py-12 md:py-16">
        {recipes.length === 0 ? (
          <EmptyState
            title="No recipes published yet"
            description="Substrate recipes will appear here once they are published in the studio."
          />
        ) : (
          <CardGrid>
            <h2 className="sr-only">Substrate recipes</h2>
            {recipes.map((recipe) => (
              <SubstrateCardItem key={recipe._id} recipe={recipe} />
            ))}
          </CardGrid>
        )}
      </div>
    </>
  );
}
