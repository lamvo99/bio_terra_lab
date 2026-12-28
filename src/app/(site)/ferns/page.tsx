import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/navigation";
import { PlantDirectory } from "@/features/plants/plant-directory";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Fern database",
  description:
    "Ferns for humid terrariums and paludariums, with honest notes on airflow, crown care and which species outgrow a small container.",
  path: "/ferns",
});

export const revalidate = 3600;

export default async function FernsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Plant database · Ferns"
        title="Ferns for humid miniature landscapes"
        intro="Ferns want humidity and moving air. These records cover the common species, their crown-care requirements and the containers they outgrow."
      />
      <PlantDirectory lockedGroup="fern" basePath="/ferns" />
    </>
  );
}
