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
        <section aria-labelledby="start-here-heading" className="mb-10 rounded-xl border border-line bg-surface p-5 shadow-soft md:p-6">
          <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-warm">New to terrariums?</p>
              <h2 id="start-here-heading" className="mt-2 font-display text-2xl text-ink">
                Start with the container, then the layers, then the plants.
              </h2>
            </div>
            <Link href="/tools/terrarium-size-calculator" className="text-[0.75rem] font-medium text-ink link-underline">
              Check your dimensions first <span aria-hidden="true">→</span>
            </Link>
          </div>
          <ol className="mt-5 grid gap-3 md:grid-cols-3">
            {[
              {
                href: "/guides/choose-container",
                step: "01",
                title: "Choose the container",
                text: "Match the enclosure to the plants and the room, not to a photograph.",
              },
              {
                href: "/guides/drainage-layer",
                step: "02",
                title: "Build the layers",
                text: "Drainage, mesh and substrate: the part that decides how the system ages.",
              },
              {
                href: "/guides/planting-terrarium",
                step: "03",
                title: "Plant without overcrowding",
                text: "Leave room for growth, airflow, access and the first pruning.",
              },
            ].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="group flex h-full gap-3 rounded-lg border border-line bg-page/60 p-3.5 transition-colors hover:border-leaf/45 hover:bg-sunken/40">
                  <span className="font-mono text-[0.625rem] text-muted">{item.step}</span>
                  <span>
                    <span className="block font-display text-[1.05rem] leading-tight text-ink">{item.title}</span>
                    <span className="mt-1 block text-[0.75rem] leading-relaxed text-muted">{item.text}</span>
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
