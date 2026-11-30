import type { Metadata } from "next";
import Link from "next/link";
import { SanityImage } from "@/components/content/sanity-image";
import { GuideCardItem, PlantCardItem, ScapeCardItem } from "@/components/cards";
import { ImageCredit } from "@/components/content/image-credit";
import { MiniVolume } from "@/features/tools/components/mini-volume";
import { NewsletterSignup } from "@/components/forms/newsletter-signup";
import { ButtonLink } from "@/components/ui/primitives";
import {
  BotanicalPlate,
  Chip,
  ClocheFrame,
  EcosystemDiagram,
  LabBench,
  SpecimenLabel,
} from "@/components/ui/lab";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { homepageQuery, siteSettingsQuery } from "@/sanity/lib/queries";
import { difficultyLabel, ecosystemLabel } from "@/lib/content/labels";
import type {
  ArticleSummary,
  GuideSummary,
  MaterialCard,
  PlantCard,
  ScapeCard,
  SiteSettings,
  TerrariumTypeCard,
  ToolSummary,
} from "@/types/content";

export const metadata: Metadata = {
  title: { absolute: "BioTerraLab — Build a small world that lasts" },
  description:
    "A living laboratory for terrariums, paludariums and indoor green worlds: species records, materials, substrate recipes and working calculators.",
  alternates: { canonical: "/" },
};

interface HomepageData {
  plants: PlantCard[];
  terrariumTypes: TerrariumTypeCard[];
  guides: GuideSummary[];
  scapes: ScapeCard[];
  materials: MaterialCard[];
  articles: ArticleSummary[];
  tools: ToolSummary[];
  stats: { plants: number; materials: number; guides: number; scapes: number };
}

const WORKFLOW = [
  { step: "01", label: "Dimensions", href: "/tools/terrarium-size-calculator" },
  { step: "02", label: "Substrate", href: "/tools/substrate-calculator" },
  { step: "03", label: "Plant selection", href: "/tools/plant-compatibility" },
  { step: "04", label: "Lighting", href: "/tools/lighting-planner" },
  { step: "05", label: "Maintenance", href: "/tools/maintenance-planner" },
];

export default async function HomePage() {
  const data = await sanityFetch<HomepageData>(homepageQuery, {}, [
    tags.plant,
    tags.material,
    tags.terrariumType,
    tags.guide,
    tags.article,
    tags.scape,
    tags.tool,
  ]);

  let settings: SiteSettings | null = null;
  try {
    settings = await sanityFetch<SiteSettings | null>(siteSettingsQuery, {}, [tags.settings]);
  } catch (error) {
    console.error("Homepage settings unavailable", error instanceof Error ? error.message : error);
  }

  const featuredScape = data.scapes[0];
  const heroImage = settings?.heroImage ?? featuredScape?.mainImage ?? null;
  const heroScape = settings?.heroScape ?? featuredScape;
  const heroMatchesScape =
    heroImage?.image?.asset?._ref &&
    heroScape?.mainImage?.image?.asset?._ref &&
    heroImage.image.asset._ref === heroScape.mainImage.image.asset._ref;
  const ecosystems = data.terrariumTypes.slice(0, 6);
  const plants = data.plants.slice(0, 4);
  const scapes = data.scapes.slice(0, 4);
  const guides = data.guides.slice(0, 3);
  const newsletterConfigured = Boolean(process.env.NEWSLETTER_PROVIDER_API_KEY);

  return (
    <>
      {/* 01 — Hero */}
      <section className="relative overflow-hidden bg-deep text-inverse">
        <div className="pointer-events-none absolute inset-0 opacity-40 [background-image:linear-gradient(to_right,rgba(142,228,166,0.09)_1px,transparent_1px),linear-gradient(to_bottom,rgba(142,228,166,0.09)_1px,transparent_1px)] [background-size:2.5rem_2.5rem]" />
        <div className="container-page relative grid gap-10 py-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-16 lg:py-20">
          <div>
            <p className="font-mono text-[0.625rem] uppercase tracking-[0.2em] text-chlorophyll">Living laboratory · field guide</p>
            <h1 className="mt-5 max-w-2xl font-display text-[3rem] leading-[0.96] tracking-[-0.04em] text-inverse sm:text-[4rem] lg:text-[4.8rem]">
              Build a small world that lasts.
            </h1>
            <p className="mt-6 max-w-xl text-[1.0625rem] leading-relaxed text-inverse/72">
              A working field guide to terrariums, paludariums and indoor green worlds. Start with the climate, measure
              the container, then choose plants that can live together.
            </p>

            <form action="/search" method="get" role="search" className="mt-7 max-w-xl">
              <label htmlFor="hero-search" className="sr-only">
                Search plants, materials, guides or topics
              </label>
              <div className="flex flex-col gap-2 border border-inverse/20 bg-surface/8 p-1.5 backdrop-blur-sm sm:flex-row">
                <input
                  id="hero-search"
                  name="q"
                  type="search"
                  placeholder="Search a plant, material or problem…"
                  className="h-11 w-full bg-transparent px-3 text-[0.9375rem] text-inverse outline-none placeholder:text-inverse/45"
                />
                <button
                  type="submit"
                  className="inline-flex h-11 shrink-0 items-center justify-center gap-2 bg-chlorophyll px-5 font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-accent-contrast transition-[filter] hover:brightness-95"
                >
                  Search
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </form>

            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href="/scapes/planner" variant="inverse" size="lg">
                Design a scape
              </ButtonLink>
              <Link
                href="/plants"
                className="inline-flex h-12 items-center border border-inverse/30 px-5 text-[0.9375rem] font-medium text-inverse transition-colors hover:bg-inverse/10"
              >
                Browse the plant database
              </Link>
            </div>

            <p className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[0.625rem] uppercase tracking-[0.12em] text-inverse/45">
              <span>{data.stats.plants} species records</span>
              <span aria-hidden="true">·</span>
              <span>{data.stats.materials} materials</span>
              <span aria-hidden="true">·</span>
              <span>{data.stats.scapes} build plans</span>
            </p>
          </div>

          <div className="relative">
            <ClocheFrame
              label="Field study 01"
              innerClassName="aspect-[4/5] sm:aspect-[7/8] bg-surface/10"
              caption="A living system, not a product photograph. Each record states its confidence and source."
            >
              {heroImage?.image?.asset?._ref ? (
                <SanityImage
                  image={heroImage}
                  alt={heroImage.alt ?? "A planted enclosure in soft natural light"}
                  sizes="(max-width: 1024px) 100vw, 44vw"
                  priority
                />
              ) : (
                <BotanicalPlate title={heroScape?.title ?? "BioTerraLab"} scientificName={heroScape?.title} />
              )}
            </ClocheFrame>
            {heroScape ? (
              <div className="mt-3 flex items-end justify-between gap-4 border-t border-inverse/15 pt-3">
                <div>
                  <p className="font-mono text-[0.5625rem] uppercase tracking-[0.16em] text-inverse/45">
                    {heroMatchesScape ? "Featured build" : "Field study"}
                  </p>
                  {heroMatchesScape ? (
                    <Link
                      href={`/scapes/${heroScape.slug.current}`}
                      className="mt-1 inline-block font-display text-xl text-inverse hover:text-chlorophyll"
                    >
                      {heroScape.title}
                    </Link>
                  ) : (
                    <Link href="/scapes" className="mt-1 inline-block font-display text-xl text-inverse hover:text-chlorophyll">
                      Browse the build library
                    </Link>
                  )}
                </div>
                <span className="font-mono text-[0.625rem] text-inverse/55">
                  {heroMatchesScape
                    ? `${difficultyLabel(heroScape.buildDifficulty)}${heroScape.setupTimeHours ? ` · ${heroScape.setupTimeHours} h` : ""}`
                    : "Living systems · measured notes"}
                </span>
              </div>
            ) : null}
            {heroImage?.creator || heroImage?.sourceName ? <ImageCredit image={heroImage} className="mt-2" align="right" /> : null}
          </div>
        </div>
      </section>

      {/* 02 — Ecosystem chooser */}
      <section aria-labelledby="ecosystems-heading" className="container-page py-16">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-warm">01 / choose the environment</p>
            <h2 id="ecosystems-heading" className="mt-3 font-display text-[2.2rem] leading-[1.02] text-ink md:text-[3rem]">
              A plant list is not a habitat.
            </h2>
            <p className="mt-3 max-w-xl text-[0.9375rem] leading-relaxed text-muted">
              Sealed, vented and open systems hold different air. Pick the enclosure first; the planting follows.
            </p>
          </div>
          <ButtonLink href="/terrarium-types" variant="secondary">
            Compare all {data.terrariumTypes.length} environments
          </ButtonLink>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ecosystems.map((ecosystem) => (
            <Link
              key={ecosystem._id}
              href={`/terrarium-types/${ecosystem.slug.current}`}
              className="card-lab card-accent-ecosystem group flex flex-col overflow-hidden"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-sunken">
                {ecosystem.mainImage?.image?.asset?._ref ? (
                  <SanityImage
                    image={ecosystem.mainImage}
                    fallbackSeed={ecosystem.slug.current}
                    alt={ecosystem.mainImage?.alt ?? `${ecosystem.title} enclosure`}
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                ) : (
                  <EcosystemDiagram title={ecosystem.title} enclosure={ecosystem.enclosureType} />
                )}
                <span className="absolute left-3 top-3 bg-surface/90 px-2 py-1 font-mono text-[0.5rem] uppercase tracking-[0.14em] text-ink">
                  {ecosystemLabel(ecosystem.enclosureType)}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start gap-2.5">
                  <span className="card-tile card-tile-sm" aria-hidden="true">
                    EC
                  </span>
                  <h3 className="font-display text-[1.35rem] leading-tight text-ink group-hover:text-leaf">{ecosystem.title}</h3>
                </div>
                <p className="mt-1.5 line-clamp-2 text-[0.8125rem] leading-relaxed text-muted">{ecosystem.summary}</p>
                <div className="mt-auto pt-4">
                  <SpecimenLabel
                    className="border-y-0"
                    items={[
                      { label: "Enclosure", value: ecosystemLabel(ecosystem.enclosureType) },
                      { label: "Build", value: difficultyLabel(ecosystem.difficulty) },
                    ]}
                  />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 03 — Plant bench */}
      <section aria-labelledby="plants-heading" className="border-y border-line bg-sunken/55">
        <div className="container-page py-16">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-warm">02 / specimen bench</p>
              <h2 id="plants-heading" className="mt-3 font-display text-[2.2rem] leading-[1.02] text-ink md:text-[3rem]">
                Plants with measured needs.
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <Chip href="/plants?light=low">Low light</Chip>
              <Chip href="/plants?toxicity=non-toxic">Pet safe</Chip>
              <Chip href="/moss">Moss</Chip>
              <Chip href="/ferns">Ferns</Chip>
            </div>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {plants.map((plant, index) => (
              <PlantCardItem key={plant._id} plant={plant} priority={index < 2} />
            ))}
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <p className="font-mono text-[0.625rem] uppercase tracking-[0.12em] text-muted">
              {data.stats.plants} records · light · humidity · difficulty · pet safety
            </p>
            <ButtonLink href="/plants" variant="secondary" size="sm">
              Open the full database
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* 04 — Lab bench */}
      <section aria-labelledby="lab-heading" className="container-page py-16">
        <div className="max-w-2xl">
          <p className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-warm">03 / the lab bench</p>
          <h2 id="lab-heading" className="mt-3 font-display text-[2.2rem] leading-[1.02] text-ink md:text-[3rem]">
            Measure before you build.
          </h2>
          <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">
            One live calculation, then the rest of the workflow. Values move forward between tools instead of being
            re-entered from scratch.
          </p>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
          <LabBench className="rounded-xl p-5 shadow-soft md:p-6">
            <div className="flex items-start justify-between gap-4 border-b border-line pb-3">
              <div>
                <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-warm">Live calculation</p>
                <h3 className="mt-1 font-display text-xl text-ink">Container volume</h3>
              </div>
              <span className="font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-muted">01 / 05</span>
            </div>
            <div className="mt-5">
              <MiniVolume />
            </div>
            <Link href="/tools/terrarium-size-calculator" className="mt-4 inline-flex items-center gap-2 font-mono text-[0.6875rem] uppercase tracking-[0.1em] text-ink link-underline">
              Open the full calculator <span aria-hidden="true">→</span>
            </Link>
          </LabBench>

          <div className="card-lab card-accent-tool p-5">
            <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-warm">Workflow</p>
            <ol className="mt-3 divide-y divide-line">
              {WORKFLOW.map((item) => (
                <li key={item.step}>
                  <Link href={item.href} className="group flex items-center justify-between gap-4 py-3">
                    <span className="flex items-center gap-3">
                      <span className="font-mono text-[0.625rem] text-muted">{item.step}</span>
                      <span className="text-[0.875rem] text-ink group-hover:text-leaf">{item.label}</span>
                    </span>
                    <span aria-hidden="true" className="text-muted transition-transform group-hover:translate-x-0.5">→</span>
                  </Link>
                </li>
              ))}
            </ol>
            <div className="mt-4 flex flex-wrap gap-2">
              <Chip href="/tools">All tools</Chip>
              <Chip href="/scapes/planner">Scape builder</Chip>
            </div>
          </div>
        </div>
      </section>

      {/* 05 — Build gallery */}
      <section aria-labelledby="gallery-heading" className="border-y border-line bg-surface">
        <div className="container-page py-16">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-warm">04 / build gallery</p>
              <h2 id="gallery-heading" className="mt-3 font-display text-[2.2rem] leading-[1.02] text-ink md:text-[3rem]">
                Cross-sections, not mood boards.
              </h2>
              <p className="mt-3 max-w-xl text-[0.9375rem] leading-relaxed text-muted">
                Every build shows its substrate layers, planting zones and the materials you actually need.
              </p>
            </div>
            <ButtonLink href="/scapes" variant="secondary">
              Full scape library
            </ButtonLink>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {scapes.map((scape, index) => (
              <ScapeCardItem key={scape._id} scape={scape} priority={index < 2} />
            ))}
          </div>
        </div>
      </section>

      {/* 06 — Field notes + newsletter */}
      <section aria-labelledby="notes-heading" className="container-page py-16">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-warm">05 / field notes</p>
            <h2 id="notes-heading" className="mt-3 font-display text-[2.2rem] leading-[1.02] text-ink md:text-[3rem]">
              Notes from the understory.
            </h2>
          </div>
          <ButtonLink href="/blog" variant="secondary">
            Read the Blog
          </ButtonLink>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {guides.map((guide) => (
            <GuideCardItem key={guide._id} guide={guide} />
          ))}
        </div>
        <div className="mt-10">
          <NewsletterSignup configured={newsletterConfigured} />
        </div>
      </section>
    </>
  );
}
