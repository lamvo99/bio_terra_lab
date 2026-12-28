import type { Metadata } from "next";
import { ListingSearchForm } from "@/components/filters/listing-search-form";
import { PageHeader } from "@/components/ui/navigation";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { glossaryListQuery } from "@/sanity/lib/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import type { GlossarySummary } from "@/types/content";
import { GlossaryClient } from "./glossary-client";

export const metadata: Metadata = buildMetadata({
  title: "Terrarium & Plant Glossary",
  description:
    "Plain-language definitions for terrarium and paludarium terms: false bottom, drainage layer, epiphyte, photoperiod, PPFD and more.",
  path: "/glossary",
});

export const revalidate = 3600;

export default async function GlossaryPage() {
  const terms = await sanityFetch<GlossarySummary[]>(
    glossaryListQuery,
    { q: null },
    [tags.glossary],
  );

  return (
    <>
      <PageHeader
        eyebrow="Glossary"
        title="The words used in miniature ecosystem design"
        intro="Short, plain definitions with the context that matters — not marketing language."
      >
        <ListingSearchForm
          action="/glossary"
          inputId="glossary-search"
          label="Search the glossary"
          placeholder="Search a term"
        />
      </PageHeader>
      <GlossaryClient terms={terms} />
    </>
  );
}
