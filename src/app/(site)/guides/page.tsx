import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/navigation";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { guidesListQuery } from "@/sanity/lib/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import { siteUrl } from "@/sanity/env";
import type { GuideSummary } from "@/types/content";
import { GuidesClient } from "./guides-client";

export const metadata: Metadata = buildMetadata({
  title: "Terrarium & Paludarium Guides",
  description:
    "Practical terrarium, paludarium and plant-care guides written around real decisions: substrate, drainage, planting, humidity and maintenance.",
  path: "/guides",
});

export const revalidate = 3600;

export default async function GuidesPage() {
  const guides = await sanityFetch<GuideSummary[]>(
    guidesListQuery,
    { difficulty: null, q: null },
    [tags.guide],
  );
  const listSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "BioTerraLab guides",
    itemListElement: guides.slice(0, 20).map((guide, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${siteUrl}/guides/${guide.slug.current}`,
      name: guide.title,
    })),
  };

  return (
    <>
      <PageHeader
        eyebrow="Learning system"
        title="Guides for building and keeping a miniature ecosystem"
        intro="Start with the container, then the substrate, then the planting. Each guide is written to be used during a build, not just read once."
      />

      <div className="container-page py-10 md:py-14">
        <section aria-labelledby="start-here-heading" className="mb-10 border-y border-line py-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-sans text-[12px] text-muted">New to terrariums?</p>
              <h2 id="start-here-heading" className="mt-1.5 font-sans text-[1.55rem] font-semibold tracking-[-0.02em] text-ink">
                Start with the container, then the layers, then the plants.
              </h2>
            </div>
            <Link
              href="/tools/terrarium-size-calculator"
              className="self-start border-b border-moss pb-0.5 font-sans text-[13px] font-medium text-ink hover:text-leaf md:self-auto"
            >
              Check your dimensions first
            </Link>
          </div>
          <ol className="mt-5 grid gap-0 md:grid-cols-3 md:divide-x md:divide-line">
            {[
              {
                href: "/guides/choose-container",
                title: "Choose the container",
                text: "Match the enclosure to the plants and the room, not to a photograph.",
              },
              {
                href: "/guides/drainage-layer",
                title: "Build the layers",
                text: "Drainage, mesh and substrate: the part that decides how the system ages.",
              },
              {
                href: "/guides/planting-terrarium",
                title: "Plant without overcrowding",
                text: "Leave room for growth, airflow, access and the first pruning.",
              },
            ].map((item) => (
              <li key={item.href} className="border-t border-line py-4 first:border-t-0 md:border-t-0 md:py-0 md:px-5 md:first:pl-0 md:last:pr-0">
                <Link href={item.href} className="group block">
                  <span className="block font-sans text-[16px] font-semibold leading-snug text-ink group-hover:text-leaf">
                    {item.title}
                  </span>
                  <span className="mt-1 block max-w-[40ch] font-serif text-[14px] leading-relaxed text-muted">
                    {item.text}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>

        <GuidesClient guides={guides} />
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(listSchema) }} />
    </>
  );
}
