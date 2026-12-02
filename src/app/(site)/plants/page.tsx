import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/navigation";
import { PlantDirectory } from "@/features/plants/plant-directory";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Terrarium Plant Database",
  description:
    "A structured database of terrarium, paludarium and bioactive vivarium plants with care requirements, toxicity notes and confidence levels.",
  path: "/plants",
});

export default async function PlantsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  return (
    <>
      <PageHeader
        eyebrow="Plant database"
        title="Species records for miniature ecosystems"
        intro="Filter by group, difficulty, light, humidity and verified pet-safety status. Records with unknown fields say so rather than guessing."
      />
      <PlantDirectory searchParams={params} />
    </>
  );
}
