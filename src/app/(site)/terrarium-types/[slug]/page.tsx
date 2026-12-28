import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PlantCardItem, ScapeCardItem, SubstrateCardItem } from "@/components/cards";
import { SourceList } from "@/components/content/article-parts";
import { ImageCredit } from "@/components/content/image-credit";
import { PortableText } from "@/components/content/portable-text";
import { SanityImage } from "@/components/content/sanity-image";
import { Breadcrumbs } from "@/components/ui/navigation";
import { ConfidenceBadge } from "@/components/ui/primitives";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { plantsForGroupsQuery, slugsByTypeQuery, terrariumTypeDetailQuery } from "@/sanity/lib/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import { difficultyLabel } from "@/lib/content/labels";
import { formatDate, humanLevel } from "@/lib/utils";
import type { PlantCard, TerrariumTypeDetail } from "@/types/content";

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

  const groups = ecosystem.suitablePlantGroups ?? [];
  const plants =
    groups.length > 0
      ? await sanityFetch<PlantCard[]>(plantsForGroupsQuery, { groups }, [tags.plant])
      : [];

  const dimensions = ecosystem.typicalDimensions;
  const gallery = (ecosystem.gallery ?? []).filter((item) => item.image?.asset);
  const hasSetup = Boolean(ecosystem.setupSteps?.length);
  const hasEnvironment = Boolean(
    ecosystem.humidityProfile || ecosystem.ventilationProfile || ecosystem.lightingNeeds || ecosystem.wateringStrategy,
  );

  return (
    <article>
      <div className="container-page py-6">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Ecosystems", href: "/terrarium-types" },
            { label: ecosystem.title },
          ]}
        />
      </div>

      {/* Cinematic cover */}
      <header className="container-page pb-10">
        <div className="relative overflow-hidden border border-line bg-sunken">
          <div className="relative aspect-[4/5] sm:aspect-[16/9] lg:aspect-[21/9] lg:max-h-[42rem]">
            {ecosystem.mainImage?.image?.asset?._ref ? (
              <SanityImage
                image={ecosystem.mainImage}
                alt={ecosystem.mainImage?.alt ?? `${ecosystem.title} ecosystem`}
                sizes="100vw"
                priority
              />
            ) : (
              <div className="h-full w-full bg-deep [background-image:linear-gradient(to_right,rgba(142,228,166,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(142,228,166,0.08)_1px,transparent_1px)] [background-size:2.5rem_2.5rem]" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-deep/90 via-deep/25 to-transparent" />

            <div className="absolute inset-x-0 bottom-0 p-5 text-inverse sm:p-8 lg:p-10">
              <div className="flex flex-wrap items-center gap-2">
                <span className="bg-surface/95 px-2.5 py-1 text-[0.5625rem] font-semibold uppercase tracking-[0.18em] text-ink">
                  {humanLevel(ecosystem.enclosureType)} ecosystem
                </span>
                {ecosystem.difficulty ? (
                  <span className="border border-inverse/35 px-2.5 py-1 text-[0.5625rem] font-semibold uppercase tracking-[0.18em] text-inverse/90">
                    {difficultyLabel(ecosystem.difficulty)}
                  </span>
                ) : null}
                <ConfidenceBadge value={ecosystem.editorialConfidence} sources={ecosystem.sources} />
              </div>
              <h1 className="mt-3 max-w-4xl text-[2.6rem] leading-[1.02] text-inverse sm:text-5xl lg:text-[4rem]">
                {ecosystem.title}
              </h1>
              <p className="mt-3 max-w-2xl text-[0.9375rem] leading-relaxed text-inverse/85 sm:text-base">
                {ecosystem.summary}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.6875rem] text-inverse/75">
                {ecosystem.humidityProfile ? <span>{ecosystem.humidityProfile.split(".")[0]}</span> : null}
                {dimensions ? (
                  <span>
                    {dimensions.width} × {dimensions.length} × {dimensions.height} {dimensions.unit}
                  </span>
                ) : null}
                {ecosystem.lastReviewedAt ? <span>Reviewed {formatDate(ecosystem.lastReviewedAt)}</span> : null}
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                {hasSetup ? (
                  <a
                    href="#setup"
                    className="inline-flex h-10 items-center bg-surface px-4 text-[0.8125rem] font-medium text-ink transition-colors hover:bg-sunken"
                  >
                    Setup sequence
                  </a>
                ) : null}
                {ecosystem.relatedScapes && ecosystem.relatedScapes.length > 0 ? (
                  <a
                    href="#scapes"
                    className="inline-flex h-10 items-center border border-inverse/40 px-4 text-[0.8125rem] font-medium text-inverse transition-colors hover:bg-page/10"
                  >
                    Example builds
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        </div>
        <ImageCredit image={ecosystem.mainImage} className="mt-2.5 pr-1" align="right" />
      </header>

      <div className="container-page grid gap-12 pb-16 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-16">
        <div>
          {ecosystem.body ? <PortableText value={ecosystem.body} /> : null}

          {hasEnvironment ? (
            <section aria-labelledby="environment" className="mt-12 border-t border-line pt-8">
              <p className="eyebrow">Environment</p>
              <h2 id="environment" className="mt-3 font-display text-3xl text-ink">
                Conditions this ecosystem creates
              </h2>
              <dl className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2">
                {[
                  ["Humidity", ecosystem.humidityProfile],
                  ["Ventilation", ecosystem.ventilationProfile],
                  ["Lighting", ecosystem.lightingNeeds],
                  ["Watering", ecosystem.wateringStrategy],
                ]
                  .filter(([, value]) => Boolean(value))
                  .map(([label, value]) => (
                    <div key={label} className="border-t border-line pt-3">
                      <dt className="text-[0.5625rem] font-semibold uppercase tracking-[0.16em] text-muted">{label}</dt>
                      <dd className="mt-1.5 text-[0.875rem] leading-relaxed text-ink/85">{value}</dd>
                    </div>
                  ))}
              </dl>
            </section>
          ) : null}

          {ecosystem.suitablePlantGroups && ecosystem.suitablePlantGroups.length > 0 ? (
            <section aria-labelledby="plants" className="mt-12 border-t border-line pt-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="eyebrow">Planting</p>
                  <h2 id="plants" className="mt-3 font-display text-3xl text-ink">
                    Plants that suit this system
                  </h2>
                </div>
                <Link href="/plants" className="text-[0.75rem] font-medium text-ink link-underline">
                  Browse the database
                </Link>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {ecosystem.suitablePlantGroups.map((group) => (
                  <span
                    key={group}
                    className="border border-line bg-surface px-3 py-1.5 text-[0.6875rem] uppercase tracking-[0.1em] text-ink/80"
                  >
                    {humanLevel(group)}
                  </span>
                ))}
              </div>
              {plants.length > 0 ? (
                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  {plants.slice(0, 4).map((plant) => (
                    <PlantCardItem key={plant._id} plant={plant} />
                  ))}
                </div>
              ) : null}
            </section>
          ) : null}

          {ecosystem.suitableSubstrates && ecosystem.suitableSubstrates.length > 0 ? (
            <section aria-labelledby="substrates" className="mt-12 border-t border-line pt-8">
              <p className="eyebrow">Ground layer</p>
              <h2 id="substrates" className="mt-3 font-display text-3xl text-ink">
                Substrate recipes
              </h2>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                {ecosystem.suitableSubstrates.map((recipe) => (
                  <SubstrateCardItem key={recipe._id} recipe={recipe} />
                ))}
              </div>
            </section>
          ) : null}

          {hasSetup ? (
            <section id="setup" aria-labelledby="setup-heading" className="mt-12 scroll-mt-24 border-t border-line pt-8">
              <p className="eyebrow">Sequence</p>
              <h2 id="setup-heading" className="mt-3 font-display text-3xl text-ink">
                Setup overview
              </h2>
              <ol className="mt-6 space-y-5">
                {ecosystem.setupSteps?.map((step, index) => (
                  <li key={step.title} className="grid grid-cols-[2.25rem_1fr] gap-3 border-t border-line pt-4">
                    <span className="font-display text-lg text-leaf">{String(index + 1).padStart(2, "0")}</span>
                    <div>
                      <p className="text-[0.9375rem] font-medium text-ink">{step.title}</p>
                      <p className="mt-1 text-[0.875rem] leading-relaxed text-muted">{step.description}</p>
                      {step.durationMinutes ? (
                        <p className="mt-1 text-[0.5625rem] font-semibold uppercase tracking-[0.14em] text-ink/70">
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
            <section aria-labelledby="maintenance" className="mt-12 border-t border-line pt-8">
              <p className="eyebrow">Stewardship</p>
              <h2 id="maintenance" className="mt-3 font-display text-3xl text-ink">
                Maintenance
              </h2>
              <p className="mt-3 max-w-2xl text-[0.9375rem] leading-relaxed text-ink/85">{ecosystem.maintenance}</p>
            </section>
          ) : null}

          {gallery.length > 0 ? (
            <section aria-labelledby="gallery" className="mt-12 border-t border-line pt-8">
              <p className="eyebrow">Gallery</p>
              <h2 id="gallery" className="mt-3 font-display text-3xl text-ink">
                Inside the build
              </h2>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                {gallery.map((image) => (
                  <figure key={image.image?.asset?._ref ?? image.alt ?? "gallery"}>
                    <div className="relative aspect-[4/3] overflow-hidden border border-line bg-sunken">
                      <SanityImage
                        image={image}
                        alt={image.alt ?? ecosystem.title}
                        sizes="(max-width: 768px) 100vw, 45vw"
                      />
                    </div>
                    <ImageCredit image={image} />
                  </figure>
                ))}
              </div>
            </section>
          ) : null}

          {ecosystem.commonProblems && ecosystem.commonProblems.length > 0 ? (
            <section aria-labelledby="problems" className="mt-12 border-t border-line pt-8">
              <p className="eyebrow">Troubleshooting</p>
              <h2 id="problems" className="mt-3 font-display text-3xl text-ink">
                Common problems
              </h2>
              <ul className="mt-4 divide-y divide-line border-y border-line">
                {ecosystem.commonProblems.map((problem) => (
                  <li key={problem._id}>
                    <Link
                      href={`/problems/${problem.slug.current}`}
                      className="group flex items-center justify-between gap-4 py-3.5"
                    >
                      <span>
                        <span className="block text-[0.9375rem] text-ink group-hover:text-ink">{problem.title}</span>
                        <span className="mt-0.5 line-clamp-1 block text-[0.75rem] text-muted">{problem.summary}</span>
                      </span>
                      <span aria-hidden="true" className="text-muted">→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <SourceList sources={ecosystem.sources} />
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <div className="border border-line bg-surface p-5">
            <p className="text-[0.5625rem] font-semibold uppercase tracking-[0.16em] text-muted">Field parameters</p>
            <dl className="mt-4 space-y-4">
              {[
                ["Enclosure", humanLevel(ecosystem.enclosureType)],
                ["Difficulty", difficultyLabel(ecosystem.difficulty)],
                [
                  "Typical size",
                  dimensions
                    ? `${dimensions.width} × ${dimensions.length} × ${dimensions.height} ${dimensions.unit}`
                    : "—",
                ],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-[0.5625rem] uppercase tracking-[0.14em] text-muted">{label}</dt>
                  <dd className="mt-0.5 text-[0.8125rem] text-ink">{value}</dd>
                </div>
              ))}
            </dl>
            {dimensions?.note ? <p className="mt-4 border-t border-line pt-3 text-[0.75rem] text-muted">{dimensions.note}</p> : null}
          </div>

          {ecosystem.relatedTools && ecosystem.relatedTools.length > 0 ? (
            <div className="border border-line bg-surface p-5">
              <p className="text-[0.5625rem] font-semibold uppercase tracking-[0.16em] text-muted">Tools</p>
              <ul className="mt-3 space-y-2">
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
                      className="link-underline text-[0.8125rem] text-ink"
                    >
                      {tool.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {ecosystem.relatedScapes && ecosystem.relatedScapes.length > 0 ? (
            <div className="border border-line bg-sunken/60 p-5">
              <p className="text-[0.5625rem] font-semibold uppercase tracking-[0.16em] text-muted">Example builds</p>
              <ul className="mt-3 space-y-2">
                {ecosystem.relatedScapes.slice(0, 3).map((scape) => (
                  <li key={scape._id}>
                    <Link href={`/scapes/${scape.slug.current}`} className="link-underline text-[0.8125rem] text-ink">
                      {scape.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </aside>
      </div>

      {ecosystem.relatedScapes && ecosystem.relatedScapes.length > 0 ? (
        <section id="scapes" className="scroll-mt-24 border-y border-line bg-sunken/50">
          <div className="container-page py-14">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Inspiration</p>
                <h2 className="mt-3 font-display text-3xl text-ink">Builds in this format</h2>
              </div>
              <Link href="/scapes" className="text-[0.75rem] font-medium text-ink link-underline">
                Full scape library
              </Link>
            </div>
            <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {ecosystem.relatedScapes.map((scape) => (
                <ScapeCardItem key={scape._id} scape={scape} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <div className="h-14" />
    </article>
  );
}

export async function generateStaticParams() {
  const slugs = await sanityFetch<string[]>(slugsByTypeQuery, { type: "terrariumType" }, [tags.terrariumType]);
  return slugs.map((slug) => ({ slug }));
}
