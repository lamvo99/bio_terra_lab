import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PlantCardItem, ScapeCardItem } from "@/components/cards";
import { ImageCredit } from "@/components/content/image-credit";
import { SanityImage } from "@/components/content/sanity-image";
import { PortableText } from "@/components/content/portable-text";
import { Breadcrumbs } from "@/components/ui/navigation";
import { Badge } from "@/components/ui/primitives";
import { DetailFact } from "@/components/ui/detail";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { indoorSpaceDetailQuery } from "@/sanity/lib/queries";
import { slugsByTypeQuery } from "@/sanity/lib/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import { humanLevel } from "@/lib/utils";
import type { IndoorSpaceDetail } from "@/types/content";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const space = await sanityFetch<IndoorSpaceDetail | null>(indoorSpaceDetailQuery, { slug }, [tags.indoor]);
  if (!space) return buildMetadata({ title: "Concept not found", path: `/indoor-green-spaces/${slug}`, noIndex: true });
  return buildMetadata({
    title: space.seo?.metaTitle ?? space.title,
    description: space.seo?.metaDescription ?? space.summary,
    path: `/indoor-green-spaces/${slug}`,
    noIndex: space.seo?.noIndex ?? false,
  });
}

export default async function IndoorSpacePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const space = await sanityFetch<IndoorSpaceDetail | null>(indoorSpaceDetailQuery, { slug }, [tags.indoor]);
  if (!space) notFound();

  return (
    <article className="container-page py-8 md:py-12">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Indoor green spaces", href: "/indoor-green-spaces" },
          { label: space.title },
        ]}
      />

      <header className="mt-7 max-w-3xl">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="forest">Indoor concept</Badge>
          {space.maintenanceLevel ? <Badge tone="neutral">{humanLevel(space.maintenanceLevel)} upkeep</Badge> : null}
        </div>
        <h1 className="mt-3 text-4xl leading-[1.03] md:text-5xl">{space.title}</h1>
        <p className="mt-4 text-[1.0625rem] leading-relaxed text-charcoal/85">{space.summary}</p>
      </header>

      {space.mainImage?.image?.asset ? (
        <figure className="mt-8">
          <div className="relative aspect-[16/9] overflow-hidden border border-border bg-mist">
            <SanityImage
              image={space.mainImage}
              alt={space.mainImage.alt ?? space.title}
              sizes="100vw"
              priority
            />
          </div>
          <ImageCredit image={space.mainImage} align="right" />
        </figure>
      ) : null}

      <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DetailFact label="Room context" text={space.roomContext} />
        <DetailFact label="Light" text={space.lightConditions} />
        <DetailFact label="Humidity" text={space.humidityConsiderations} />
        <DetailFact label="Space" text={space.spaceRequirements} />
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-14">
        <div>
          {space.body ? <PortableText value={space.body} /> : null}

          {space.setupGuide ? (
            <section aria-labelledby="setup" className="mt-10">
              <h2 id="setup" className="font-display text-2xl text-deep-forest">
                Setting it up
              </h2>
              <div className="mt-4">
                <PortableText value={space.setupGuide} />
              </div>
            </section>
          ) : null}

          {space.safetyConsiderations ? (
            <section aria-labelledby="safety" className="mt-10">
              <h2 id="safety" className="font-display text-2xl text-deep-forest">
                Safety considerations
              </h2>
              <p className="mt-2 max-w-2xl text-[0.9375rem] leading-relaxed text-charcoal/85">
                {space.safetyConsiderations}
              </p>
            </section>
          ) : null}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          {space.designPalette && space.designPalette.length > 0 ? (
            <div className="rounded-md border border-border bg-paper p-4">
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">Design palette</p>
              <ul className="mt-3 space-y-2">
                {space.designPalette.map((colour) => (
                  <li key={`${colour.name}-${colour.hex}`} className="flex items-center gap-3">
                    <span
                      className="h-6 w-6 shrink-0 rounded-full border border-border"
                      style={{ backgroundColor: colour.hex }}
                      aria-hidden="true"
                    />
                    <span className="text-[0.8125rem] text-charcoal">{colour.name}</span>
                    <span className="ml-auto text-[0.6875rem] uppercase text-muted">{colour.hex}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {space.containerSuggestions && space.containerSuggestions.length > 0 ? (
            <div className="rounded-md border border-border bg-paper p-4">
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">Containers</p>
              <ul className="mt-2 space-y-1 text-[0.8125rem] text-charcoal/85">
                {space.containerSuggestions.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {space.relatedTools && space.relatedTools.length > 0 ? (
            <div className="rounded-md border border-border bg-mist/50 p-4">
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">Tools</p>
              <ul className="mt-2 space-y-2">
                {space.relatedTools.map((tool) => (
                  <li key={tool._id}>
                    <Link
                      href={
                        tool.toolKey === "room-planner"
                          ? "/indoor-green-spaces/planner"
                          : tool.toolKey === "scape-builder"
                            ? "/scapes/planner"
                            : `/tools/${tool.slug.current}`
                      }
                      className="link-underline text-[0.8125rem] text-charcoal"
                    >
                      {tool.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </aside>
      </div>

      {space.exampleScapes && space.exampleScapes.length > 0 ? (
        <section className="mt-16 border-t border-border pt-10">
          <h2 className="font-display text-2xl text-deep-forest">Example scapes</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {space.exampleScapes.map((scape) => (
              <ScapeCardItem key={scape._id} scape={scape} />
            ))}
          </div>
        </section>
      ) : null}

      {space.plantRecommendations && space.plantRecommendations.length > 0 ? (
        <section className="mt-14">
          <h2 className="font-display text-2xl text-deep-forest">Plants that suit this setting</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {space.plantRecommendations.map((plant) => (
              <PlantCardItem key={plant._id} plant={plant} />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}

export async function generateStaticParams() {
  const slugs = await sanityFetch<string[]>(slugsByTypeQuery, { type: "indoorGreenSpace" }, [tags.indoor]);
  return slugs.map((slug) => ({ slug }));
}
