import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/navigation";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { materialsListQuery } from "@/sanity/lib/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import type { MaterialCard } from "@/types/content";
import { MaterialsClient } from "./materials-client";

export const metadata: Metadata = buildMetadata({
  title: "Terrarium Materials Library",
  description:
    "What each terrarium material actually does: drainage, aeration, water retention, preparation, safety and limitations.",
  path: "/materials",
});

export const revalidate = 3600;

export default async function MaterialsPage() {
  const materials = await sanityFetch<MaterialCard[]>(
    materialsListQuery,
    { type: null, ecosystem: null, q: null },
    [tags.material],
  );

  return (
    <>
      <PageHeader
        eyebrow="Materials library"
        title="Know what each material is doing"
        intro="Drainage, aeration, water retention and safety — with the limitations stated as clearly as the advantages."
      />
      <MaterialsClient materials={materials} />
    </>
  );
}
