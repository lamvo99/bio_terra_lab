import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/navigation";
import { ButtonLink } from "@/components/ui/primitives";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { scapesListQuery, terrariumTypesQuery } from "@/sanity/lib/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import type { ScapeCard, TerrariumTypeCard } from "@/types/content";
import { ScapesClient } from "./scapes-client";

export const metadata: Metadata = buildMetadata({
  title: "Terrarium & Paludarium Design Plans",
  description:
    "Design plans for naturalistic terrarium, paludarium and vivarium builds with plant lists, materials, substrate recipes and step-by-step sequences.",
  path: "/scapes",
});

export const revalidate = 3600;

export default async function ScapesPage() {
  const [scapes, ecosystems] = await Promise.all([
    sanityFetch<ScapeCard[]>(
      scapesListQuery,
      { ecosystem: null, difficulty: null, q: null },
      [tags.scape],
    ),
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
      <ScapesClient scapes={scapes} ecosystems={ecosystems} />
    </>
  );
}
