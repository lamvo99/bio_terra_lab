import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { WorldBiomeId } from "@/types/world";
import { ButtonLink, Notice, SectionHeading } from "@/components/ui/primitives";
import { Breadcrumbs } from "@/components/ui/navigation";
import { WORLD_RESOURCE_CATALOG, resourceHref, resourceTitle } from "@/content/world/resources";
import { getWorldRegion, worldRegions } from "@/content/world/regions";
import {
  BIOME_SEO,
  WORLD_TERRARIUM_GUIDES_PATH,
  biomeGuidePath,
} from "@/content/world/seo";
import { biomeMeta, ecosystemLabel } from "@/content/world/taxonomy";
import {
  getRegionTerrariumNote,
  getTerrariumConditions,
  getTerrariumGuide,
} from "@/content/world/terrarium-guides";
import { formatDate } from "@/lib/utils";
import { siteUrl } from "@/sanity/env";

export function BiomeGuidePage({ biome }: { biome: WorldBiomeId }) {
  const seo = BIOME_SEO[biome];
  const guide = getTerrariumGuide(biome);
  const meta = biomeMeta(biome);
  const regions = worldRegions.filter((region) => region.biome === biome);
  const heroRegion = getWorldRegion(seo.recommendedRegionSlug) ?? regions[0];
  if (!heroRegion) notFound();

  const pageUrl = `${siteUrl}${biomeGuidePath(biome)}`;
  const conditions = getTerrariumConditions(guide);
  const substrateValid = guide.substrateSlug ? Boolean(WORLD_RESOURCE_CATALOG.substrate[guide.substrateSlug]) : false;

  const linkGroups: { label: string; items: { label: string; href: string }[] }[] = [
    ...(substrateValid && guide.substrateSlug
      ? [
          {
            label: "Substrate recipe",
            items: [
              {
                label: resourceTitle("substrate", guide.substrateSlug),
                href: resourceHref("substrate", guide.substrateSlug),
              },
            ],
          },
        ]
      : []),
    {
      label: "Terrarium formats",
      items: guide.terrariumTypeSlugs
        .filter((slug) => Boolean(WORLD_RESOURCE_CATALOG.terrariumType[slug]))
        .map((slug) => ({
          label: resourceTitle("terrariumType", slug),
          href: resourceHref("terrariumType", slug),
        })),
    },
    {
      label: "Build and care guides",
      items: guide.guideSlugs
        .filter((slug) => Boolean(WORLD_RESOURCE_CATALOG.guide[slug]))
        .map((slug) => ({ label: resourceTitle("guide", slug), href: resourceHref("guide", slug) })),
    },
    {
      label: "Field articles",
      items: guide.articleSlugs
        .filter((slug) => Boolean(WORLD_RESOURCE_CATALOG.article[slug]))
        .map((slug) => ({ label: resourceTitle("article", slug), href: resourceHref("article", slug) })),
    },
  ].filter((group) => group.items.length > 0);

  const plantPicks = guide.plantPicks
    .filter((pick) => Boolean(WORLD_RESOURCE_CATALOG.plant[pick.slug]))
    .map((pick) => ({
      ...pick,
      title: resourceTitle("plant", pick.slug),
      href: resourceHref("plant", pick.slug),
    }));

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${pageUrl}#article`,
        headline: seo.h1,
        description: seo.metaDescription,
        datePublished: seo.updatedAt,
        dateModified: seo.updatedAt,
        inLanguage: "en",
        author: { "@type": "Organization", name: "BioTerraLab", url: siteUrl },
        publisher: {
          "@type": "Organization",
          name: "BioTerraLab",
          url: siteUrl,
          logo: { "@type": "ImageObject", url: `${siteUrl}/icon.svg` },
        },
        mainEntityOfPage: pageUrl,
        image: `${siteUrl}${heroRegion.media.src}`,
        articleSection: "Terrarium guides",
        keywords: seo.keywords.join(", "),
      },
      {
        "@type": "HowTo",
        "@id": `${pageUrl}#howto`,
        name: seo.howToName,
        description: guide.summary,
        step: guide.steps.map((step, index) => ({
          "@type": "HowToStep",
          position: index + 1,
          name: step.title,
          text: step.detail,
          url: `${pageUrl}#build-step-${index + 1}`,
        })),
      },
    ],
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <div className="border-b border-line bg-sunken/40">
        <div className="container-page py-7">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "World", href: "/world" },
              { label: "Terrarium guides", href: WORLD_TERRARIUM_GUIDES_PATH },
              { label: guide.title },
            ]}
          />
        </div>
      </div>

      <header className="relative isolate overflow-hidden border-b border-line bg-deep text-inverse">
        <Image
          src={heroRegion.media.src}
          alt={heroRegion.media.alt}
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-r from-[#08140f]/95 via-[#08140f]/85 to-[#08140f]/55"
        />
        <div className="container-page py-10 md:py-16">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.85fr)] lg:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full border border-white/25 bg-white/10 px-2.5 py-0.5 text-[0.6875rem] font-medium tracking-wide text-white backdrop-blur-sm">
                  {meta.label}
                </span>
                <span className="inline-flex items-center rounded-full border border-white/20 bg-black/20 px-2.5 py-0.5 text-[0.6875rem] font-medium tracking-wide text-white/90 backdrop-blur-sm">
                  Terrarium guide
                </span>
                <span className="inline-flex items-center rounded-full border border-[#b7e08a]/50 bg-[#b7e08a]/15 px-2.5 py-0.5 text-[0.6875rem] font-medium tracking-wide text-[#e4f6ce] backdrop-blur-sm">
                  Updated {formatDate(seo.updatedAt)}
                </span>
              </div>
              <h1 className="mt-4 max-w-3xl text-4xl leading-[1.04] text-white md:text-5xl lg:text-[3.4rem]">{seo.h1}</h1>
              <p className="mt-5 max-w-2xl text-[1.0625rem] leading-relaxed text-white/90">{seo.intro}</p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <ButtonLink href="#build" variant="inverse" prefetch={false}>
                  Jump to the build steps
                </ButtonLink>
                <ButtonLink href={`/world/${heroRegion.slug}`} variant="inverse-outline" prefetch={false}>
                  Explore {heroRegion.name}
                </ButtonLink>
              </div>
            </div>

            <aside
              className="rounded-xl border border-white/20 bg-surface/95 p-5 text-ink shadow-[var(--shadow-lift)] backdrop-blur-md"
              aria-label="Guide summary"
            >
              <p className="eyebrow">Guide sheet</p>
              <dl className="mt-4 space-y-3 text-sm leading-relaxed">
                <div>
                  <dt className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted">Difficulty</dt>
                  <dd className="mt-1 text-ink/85">{guide.difficulty}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted">Recommended field guide</dt>
                  <dd className="mt-1 text-ink/85">
                    <Link href={`/world/${heroRegion.slug}`} prefetch={false} className="link-underline font-medium text-ink">
                      {heroRegion.name}
                    </Link>
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted">Biome regions</dt>
                  <dd className="mt-1 text-ink/85">{regions.map((region) => region.name).join(", ")}</dd>
                </div>
              </dl>
              <p className="mt-4 border-t border-line pt-3 text-[0.625rem] leading-relaxed text-muted">
                Landscape photo:{" "}
                <a
                  href={heroRegion.media.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="link-underline text-ink/80"
                >
                  {heroRegion.media.credit}
                </a>{" "}
                ·{" "}
                <a
                  href={heroRegion.media.licenseUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="link-underline text-ink/80"
                >
                  {heroRegion.media.licenseName}
                </a>{" "}
                · {heroRegion.media.sourceName}
              </p>
            </aside>
          </div>
        </div>
      </header>

      <div className="container-page pt-10">
        <Notice title="Guidance, not a wild replica">
          <p>{guide.summary}</p>
          <p className="mt-2 text-sm text-muted">{guide.catalogNote ?? guide.safetyNote}</p>
        </Notice>
      </div>

      <section
        id="conditions"
        className="container-page scroll-mt-24 pt-12 md:pt-16"
        aria-labelledby="conditions-heading"
      >
        <SectionHeading
          id="conditions-heading"
          eyebrow="Conditions to aim for"
          title="What this terrarium needs"
          intro="Match the container, substrate, light, water and airflow to the ecosystem you are echoing. These are starting points to adjust as you observe the build."
        />
        <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {conditions.map((row) => (
            <div key={row.key} className="rounded-xl border border-line bg-surface p-5">
              <dt className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted">{row.label}</dt>
              <dd className="mt-2 text-sm leading-relaxed text-ink/85">
                {row.value}
                {row.key === "substrate" && substrateValid && guide.substrateSlug ? (
                  <>
                    {" "}
                    <Link
                      href={resourceHref("substrate", guide.substrateSlug)}
                      prefetch={false}
                      className="link-underline font-medium text-ink"
                    >
                      Use the {resourceTitle("substrate", guide.substrateSlug)} recipe
                    </Link>
                    .
                  </>
                ) : null}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="build" className="container-page scroll-mt-24 pt-12 md:pt-16" aria-labelledby="build-heading">
        <SectionHeading
          id="build-heading"
          eyebrow="Step by step"
          title={seo.howToName}
          intro="Work in this order so each layer supports the next. Adjust planting choices to the size of your container."
        />
        <ol className="mt-6 grid gap-4 md:grid-cols-2">
          {guide.steps.map((step, index) => (
            <li
              key={step.title}
              id={`build-step-${index + 1}`}
              className="scroll-mt-24 rounded-xl border border-line bg-surface p-5"
            >
              <div className="flex items-center gap-3">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sunken font-mono text-[0.5625rem] text-ink">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="font-display text-xl leading-tight text-ink">{step.title}</h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-ink/80">{step.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="plants" className="container-page scroll-mt-24 pt-12 md:pt-16" aria-labelledby="plants-heading">
        <SectionHeading
          id="plants-heading"
          eyebrow="Plant palette"
          title="Cultivated plants that echo this ecosystem"
          intro="These are existing BioTerraLab plant records chosen as ecological or visual analogues for a biome-inspired build. They are nursery-propagated terrarium plants, not wild-collected regional flora."
        />
        {plantPicks.length > 0 ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {plantPicks.map((pick) => (
              <Link
                key={pick.slug}
                href={pick.href}
                prefetch={false}
                className="group flex h-full flex-col rounded-xl border border-line bg-surface p-5 transition-colors hover:border-leaf/50 hover:bg-page"
              >
                <span className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted">Plant profile</span>
                <span className="mt-2 font-display text-xl leading-tight text-ink transition-colors group-hover:text-leaf">
                  {pick.title}
                </span>
                <span className="mt-2 flex-1 text-sm leading-relaxed text-ink/80">{pick.why}</span>
                {pick.caution ? (
                  <span className="mt-3 border-t border-line pt-3 text-xs leading-relaxed text-muted">
                    <span className="font-medium text-ink/80">Watch:</span> {pick.caution}
                  </span>
                ) : null}
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-6">
            <Notice tone="caution" title="No terrestrial plant list for this ecosystem">
              Coral reef organisms are marine animals and algae, not houseplants. They cannot live in a terrarium, so
              this guide does not offer a coral or reef-fish shopping list. Use the ecosystem sections on the region
              field guides to understand reefs, and choose a freshwater paludarium if you want to care for a water zone.
            </Notice>
          </div>
        )}
        {guide.catalogNote ? (
          <p className="mt-4 max-w-3xl text-xs leading-relaxed text-muted">{guide.catalogNote}</p>
        ) : null}
      </section>

      <section
        id="mistakes"
        className="container-page scroll-mt-24 pt-12 md:pt-16"
        aria-labelledby="mistakes-heading"
      >
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface p-5">
            <SectionHeading
              id="mistakes-heading"
              eyebrow="Avoid these"
              title="Common mistakes"
              intro="Most failed biome terrariums come from one of these avoidable problems."
            />
            <ul className="mt-4 space-y-2 text-sm leading-relaxed text-ink/80">
              {guide.avoid.map((item) => (
                <li key={item} className="flex gap-2.5">
                  <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-warm" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5">
              <Notice tone="caution" title="Collect ethically, keep wildlife wild">
                {guide.safetyNote}
              </Notice>
            </div>
          </div>

          <div className="rounded-xl border border-line bg-surface p-5">
            <SectionHeading
              eyebrow="Continue with BioTerraLab"
              title="Recipes, formats and detailed guides"
              intro="Open the existing records and step-by-step guides that support this build."
            />
            <div className="mt-4 space-y-4">
              {linkGroups.map((group) => (
                <div key={group.label}>
                  <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted">{group.label}</p>
                  <ul className="mt-1.5 space-y-1.5">
                    {group.items.map((item) => (
                      <li key={`${group.label}-${item.href}`}>
                        <Link href={item.href} prefetch={false} className="link-underline text-sm text-ink">
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section
        id="regions"
        className="container-page scroll-mt-24 pt-12 md:pt-16"
        aria-labelledby="regions-heading"
      >
        <SectionHeading
          id="regions-heading"
          eyebrow="Real places to learn from"
          title={`${meta.label} field guides in BioTerra World`}
          intro="Each field guide covers the real landscape, climate, species, adaptations and conservation of a place. Use them to understand the ecosystem behind the terrarium, not as a collecting list."
        />
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {regions.map((region) => {
            const note = getRegionTerrariumNote(region.slug);
            return (
              <article
                key={region.slug}
                className="flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface"
              >
                <div className="relative aspect-[16/10] bg-sunken">
                  <Image
                    src={region.media.src}
                    alt={region.media.alt}
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted">
                    {region.ecosystemTypes.map(ecosystemLabel).join(" · ")}
                  </p>
                  <h3 className="mt-2 font-display text-2xl leading-tight text-ink">{region.name}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-ink/85">{note ?? region.description}</p>
                  <p className="mt-3 text-[0.625rem] leading-relaxed text-muted">
                    Photo:{" "}
                    <a
                      href={region.media.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="link-underline"
                    >
                      {region.media.credit}
                    </a>{" "}
                    ·{" "}
                    <a
                      href={region.media.licenseUrl}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="link-underline"
                    >
                      {region.media.licenseName}
                    </a>
                  </p>
                  <Link
                    href={`/world/${region.slug}`}
                    prefetch={false}
                    className="link-underline mt-4 self-start text-sm font-medium text-ink"
                  >
                    Open the {region.name} field guide
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section id="faq" className="container-page scroll-mt-24 pt-12 md:pt-16" aria-labelledby="faq-heading">
        <SectionHeading
          id="faq-heading"
          eyebrow="Common questions"
          title={`${meta.shortLabel} terrarium questions, answered`}
          intro="Short, direct answers to the questions people ask most about building this kind of terrarium."
        />
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {seo.faqs.map((faq) => (
            <div key={faq.question} className="rounded-xl border border-line bg-surface p-5">
              <h3 className="font-display text-xl leading-snug text-ink">{faq.question}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink/80">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page pt-12 md:pt-16">
        <div className="rounded-xl border border-leaf/30 bg-sunken/55 p-6 md:flex md:items-center md:justify-between md:gap-8">
          <div className="max-w-2xl">
            <p className="eyebrow">Keep exploring</p>
            <h2 className="mt-3 text-2xl md:text-3xl">Start from a real place, then build your own</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Read the {heroRegion.name} field guide for the full ecosystem, then use this blueprint to plan a
              terrarium that respects the plants and habitats it borrows from.
            </p>
          </div>
          <div className="mt-5 flex flex-wrap gap-3 md:mt-0 md:shrink-0">
            <ButtonLink href={`/world/${heroRegion.slug}`} prefetch={false}>
              Open {heroRegion.name}
            </ButtonLink>
            <ButtonLink href={WORLD_TERRARIUM_GUIDES_PATH} variant="secondary" prefetch={false}>
              All terrarium guides
            </ButtonLink>
            <ButtonLink href="/world" variant="ghost" prefetch={false}>
              World map
            </ButtonLink>
          </div>
        </div>
      </section>
    </article>
  );
}
