import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ScapeCardItem, SubstrateCardItem } from "@/components/cards";
import { SourceList } from "@/components/content/article-parts";
import { PortableText } from "@/components/content/portable-text";
import { Breadcrumbs } from "@/components/ui/navigation";
import { Badge, ConfidenceBadge } from "@/components/ui/primitives";
import { DetailFact } from "@/components/ui/detail";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { terrariumTypeDetailQuery } from "@/sanity/lib/queries";
import { slugsByTypeQuery } from "@/sanity/lib/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import { formatDate, humanLevel } from "@/lib/utils";
import type { TerrariumTypeDetail } from "@/types/content";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const ecosystem = await sanityFetch<TerrariumTypeDetail | null>(
    terrariumTypeDetailQuery,
    { slug },
    [tags.terrariumType],
  );
  if (!ecosystem) return buildMetadata({ title: "Ecosystem not found", path: `/terrarium-types/${slug}`, noIndex: true });
  return buildMetadata({
    title: ecosystem.seo?.metaTitle ?? ecosystem.title,
    description: ecosystem.seo?.metaDescription ?? ecosystem.summary,
    path: `/terrarium-types/${slug}`,
    noIndex: ecosystem.seo?.noIndex ?? false,
  });
}

export default async function TerrariumTypePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ecosystem = await sanityFetch<TerrariumTypeDetail | null>(
    terrariumTypeDetailQuery,
    { slug },
    [tags.terrariumType],
  );
  if (!ecosystem) notFound();

  const dimensions = ecosystem.typicalDimensions;

  return (
    <article className="container-page py-8 md:py-12">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Ecosystems", href: "/terrarium-types" },
          { label: ecosystem.title },
        ]}
      />

      <header className="mt-7 max-w-3xl">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="forest">{humanLevel(ecosystem.enclosureType)} system</Badge>
          {ecosystem.difficulty ? <Badge tone="neutral">{humanLevel(ecosystem.difficulty)}</Badge> : null}
          <ConfidenceBadge value={ecosystem.editorialConfidence} />
        </div>
        <h1 className="mt-3 text-4xl leading-[1.03] md:text-5xl">{ecosystem.title}</h1>
        <p className="mt-4 text-[1.0625rem] leading-relaxed text-charcoal/85">{ecosystem.summary}</p>
      </header>

      <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DetailFact label="Enclosure" text={humanLevel(ecosystem.enclosureType)} />
        <DetailFact label="Humidity" text={ecosystem.humidityProfile} />
        <DetailFact label="Ventilation" text={ecosystem.ventilationProfile} />
        <DetailFact
          label="Typical size"
          text={
            dimensions
              ? `${dimensions.width ?? "?"} × ${dimensions.length ?? "?"} × ${dimensions.height ?? "?"} ${dimensions.unit ?? "cm"}`
              : "Not specified"
          }
        />
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-14">
        <div>
          {ecosystem.body ? <PortableText value={ecosystem.body} /> : null}

          <section aria-labelledby="lighting" className="mt-10">
            <h2 id="lighting" className="font-display text-2xl text-deep-forest">
              Lighting & watering
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <DetailFact label="Lighting needs" text={ecosystem.lightingNeeds} />
              <DetailFact label="Watering strategy" text={ecosystem.wateringStrategy} />
            </div>
          </section>

          {ecosystem.setupSteps && ecosystem.setupSteps.length > 0 ? (
            <section aria-labelledby="setup" className="mt-12">
              <h2 id="setup" className="font-display text-2xl text-deep-forest">
                Setup sequence
              </h2>
              <ol className="mt-5 space-y-4">
                {ecosystem.setupSteps.map((step, index) => (
                  <li key={step.title} className="flex gap-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-forest/20 bg-forest/5 font-display text-sm text-forest">
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-[0.9375rem] font-medium text-charcoal">{step.title}</p>
                      <p className="mt-0.5 text-[0.875rem] leading-relaxed text-muted">{step.description}</p>
                      {step.durationMinutes ? (
                        <p className="mt-1 text-[0.6875rem] uppercase tracking-[0.1em] text-forest/70">
                          ~{step.durationMinutes} min
                        </p>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          {ecosystem.maintenance ? (
            <section aria-labelledby="maintenance" className="mt-12">
              <h2 id="maintenance" className="font-display text-2xl text-deep-forest">
                Maintenance
              </h2>
              <p className="mt-2 max-w-2xl text-[0.9375rem] leading-relaxed text-charcoal/85">{ecosystem.maintenance}</p>
            </section>
          ) : null}

          {ecosystem.commonProblems && ecosystem.commonProblems.length > 0 ? (
            <section aria-labelledby="problems" className="mt-12">
              <h2 id="problems" className="font-display text-2xl text-deep-forest">
                Common problems
              </h2>
              <ul className="mt-3 divide-y divide-border border-y border-border">
                {ecosystem.commonProblems.map((problem) => (
                  <li key={problem._id}>
                    <Link
                      href={`/problems/${problem.slug.current}`}
                      className="flex items-center justify-between gap-4 py-3 text-[0.9375rem] text-charcoal hover:text-forest"
                    >
                      {problem.title}
                      <span aria-hidden="true">→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <SourceList sources={ecosystem.sources} />
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          {ecosystem.suitablePlantGroups && ecosystem.suitablePlantGroups.length > 0 ? (
            <div className="rounded-md border border-border bg-paper p-4">
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">Suitable plant groups</p>
              <ul className="mt-2 space-y-1 text-[0.8125rem] text-charcoal/85">
                {ecosystem.suitablePlantGroups.map((group) => (
                  <li key={group}>{humanLevel(group)}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {ecosystem.relatedTools && ecosystem.relatedTools.length > 0 ? (
            <div className="rounded-md border border-border bg-paper p-4">
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">Useful tools</p>
              <ul className="mt-2 space-y-2">
                {ecosystem.relatedTools.map((tool) => (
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

          {dimensions?.note ? (
            <p className="rounded-md border border-border bg-cream/50 p-4 text-[0.8125rem] leading-relaxed text-muted">
              {dimensions.note}
            </p>
          ) : null}

          {ecosystem.lastReviewedAt ? (
            <p className="text-[0.6875rem] text-muted">Last reviewed {formatDate(ecosystem.lastReviewedAt)}</p>
          ) : null}
        </aside>
      </div>

      {ecosystem.suitableSubstrates && ecosystem.suitableSubstrates.length > 0 ? (
        <section className="mt-16 border-t border-border pt-10">
          <h2 className="font-display text-2xl text-deep-forest">Substrate recipes</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {ecosystem.suitableSubstrates.map((recipe) => (
              <SubstrateCardItem key={recipe._id} recipe={recipe} />
            ))}
          </div>
        </section>
      ) : null}

      {ecosystem.relatedScapes && ecosystem.relatedScapes.length > 0 ? (
        <section className="mt-16 border-t border-border pt-10">
          <h2 className="font-display text-2xl text-deep-forest">Example builds</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {ecosystem.relatedScapes.map((scape) => (
              <ScapeCardItem key={scape._id} scape={scape} />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}

export async function generateStaticParams() {
  const slugs = await sanityFetch<string[]>(slugsByTypeQuery, { type: "terrariumType" }, [tags.terrariumType]);
  return slugs.map((slug) => ({ slug }));
}
