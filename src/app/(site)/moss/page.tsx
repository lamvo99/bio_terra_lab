import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/navigation";
import { PlantDirectory } from "@/features/plants/plant-directory";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Moss database",
  description:
    "Bryophytes and moss-like groundcovers for terrariums and paludariums: growth habit, moisture, light and realistic establishment notes.",
  path: "/moss",
});

export default async function MossPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  return (
    <>
      <PageHeader
        eyebrow="Plant database · Moss"
        title="Moss, and the plants sold as moss"
        intro="Moss has no roots and absorbs water through its leaves. These records explain what each species actually needs — including the ones that fail indoors."
      />
      <PlantDirectory searchParams={params} lockedGroup="moss" basePath="/moss" />
    </>
  );
}
