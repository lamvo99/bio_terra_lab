import type { Metadata } from "next";
import { ListingSearchForm } from "@/components/filters/listing-search-form";
import { PageHeader } from "@/components/ui/navigation";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { problemsListQuery } from "@/sanity/lib/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import type { ProblemSummary } from "@/types/content";
import { ProblemsClient } from "./problems-client";

export const metadata: Metadata = buildMetadata({
  title: "Terrarium Problem Diagnosis",
  description:
    "Diagnose mould, algae, root rot, pests and plant decline in terrariums and paludariums with symptom-led guidance.",
  path: "/problems",
});

export const revalidate = 3600;

export default async function ProblemsPage() {
  const problems = await sanityFetch<ProblemSummary[]>(
    problemsListQuery,
    { q: null },
    [tags.problem],
  );

  return (
    <>
      <PageHeader
        eyebrow="Troubleshooting"
        title="Diagnose the problem before changing everything"
        intro="Symptoms first, then causes, then a check you can actually perform. Nothing here recommends a chemical treatment without a source."
      >
        <ListingSearchForm
          action="/problems"
          inputId="problem-search"
          label="Search problems"
          placeholder="Search a symptom, e.g. mould or yellow leaves"
        />
      </PageHeader>
      <ProblemsClient problems={problems} />
    </>
  );
}
