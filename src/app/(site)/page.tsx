import type { Metadata } from "next";
import Link from "next/link";
import { SanityImage } from "@/components/content/sanity-image";
import {
  CardGrid,
  GuideCardItem,
  PlantCardItem,
  ScapeCardItem,
  TerrariumTypeCardItem,
  ToolCardItem,
} from "@/components/cards";
import { NewsletterSignup } from "@/components/forms/newsletter-signup";
import { ButtonLink, SectionHeading } from "@/components/ui/primitives";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { homepageQuery } from "@/sanity/lib/queries";
import { formatDate, humanLevel } from "@/lib/utils";
import { hrefForType } from "@/lib/content/routes";
import type {
  ArticleSummary,
  GuideSummary,
  ImageWithAlt,
  MaterialCard,
  PlantCard,
  ScapeCard,
  TerrariumTypeCard,
  ToolSummary,
} from "@/types/content";

export const metadata: Metadata = {
  title: "BioTerraLab — Build your own little world",
  description:
    "A field guide to terrariums, paludariums and indoor green worlds: species records, materials, substrate recipes and working calculators.",
  alternates: { canonical: "/" },
};

interface RecentlyUpdated {
  _id: string;
  _type: string;
  _updatedAt: string;
  title: string;
  slug: { current: string };
  summary: string;
  mainImage?: ImageWithAlt | null;
}

interface HomepageData {
  plants: PlantCard[];
  terrariumTypes: TerrariumTypeCard[];
  guides: GuideSummary[];
  scapes: ScapeCard[];
  materials: MaterialCard[];
  articles: ArticleSummary[];
  tools: ToolSummary[];
  recentlyUpdated: RecentlyUpdated[];
  stats: { plants: number; materials: number; guides: number; scapes: number };
}

const QUICK_PATHS = [
  {
    number: "01",
    title: "Start with a container",
    copy: "Understand closed, semi-open and open systems before choosing a plant.",
    href: "/terrarium-types",
    link: "Compare ecosystem types",
  },
  {
    number: "02",
    title: "Find a plant that fits",
    copy: "Filter the database by light, humidity, difficulty and growth habit.",
    href: "/plants",
    link: "Open the plant database",
  },
  {
    number: "03",
    title: "Calculate the quantities",
    copy: "Work out usable volume, substrate amounts and which plants agree.",
    href: "/tools",
    link: "Use the tools",
  },
];

const TYPE_LABELS: Record<string, string> = {
  plant: "Plant",
  material: "Material",
  substrate: "Substrate",
  guide: "Guide",
  article: "Article",
  problem: "Problem",
  scape: "Scape",
};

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

  const featuredScape = data.scapes.find((scape) => scape.featured) ?? data.scapes[0];
  const featuredPlants = data.plants.slice(0, 8);
  const newsletterConfigured = Boolean(process.env.NEWSLETTER_PROVIDER_API_KEY);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="container-page grid items-center gap-12 py-14 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16 lg:py-20">
          <div>
            <p className="eyebrow">A field guide to miniature ecosystems</p>
            <h1 className="mt-5 text-[2.75rem] leading-[0.98] tracking-[-0.03em] text-deep-forest sm:text-[3.5rem] lg:text-[4.35rem]">
              Build your own
              <br />
              <em className="font-normal italic text-moss">little world.</em>
            </h1>
            <p className="mt-6 max-w-lg text-[1.0625rem] leading-relaxed text-muted">
              Explore plants, materials, naturalistic designs and practical tools to create thriving miniature
              ecosystems — with sources, confidence levels and no invented care data.
            </p>

            <form action="/search" method="get" role="search" className="mt-8 max-w-xl">
              <label htmlFor="hero-search" className="sr-only">
                Search plants, materials, guides or topics
              </label>
              <div className="flex flex-col gap-2 rounded-md border border-border bg-paper p-1.5 shadow-soft sm:flex-row">
                <input
                  id="hero-search"
                  name="q"
                  type="search"
                  placeholder="Try “moss”, “Ficus pumila”, “drainage”…"
                  className="h-11 w-full bg-transparent px-3 text-[0.9375rem] outline-none placeholder:text-muted/80"
                />
                <button
                  type="submit"
                  className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded bg-forest px-5 text-sm font-medium text-white transition-colors hover:bg-deep-forest"
                >
                  Search
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </form>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <ButtonLink href="/plants" size="lg">
                Explore the database
              </ButtonLink>
              <ButtonLink href="/terrarium-types" variant="secondary" size="lg">
                Find your first terrarium
              </ButtonLink>
            </div>

            <dl className="mt-10 flex flex-wrap gap-x-8 gap-y-3 border-t border-border pt-5 text-[0.75rem] text-muted">
              <div>
                <dt className="inline">Records: </dt>
                <dd className="inline font-medium text-charcoal">{data.stats.plants} plants</dd>
              </div>
              <div>
                <dt className="sr-only">Materials</dt>
                <dd className="font-medium text-charcoal">{data.stats.materials} materials</dd>
              </div>
              <div>
                <dt className="sr-only">Guides</dt>
                <dd className="font-medium text-charcoal">{data.stats.guides} guides</dd>
              </div>
              <div>
                <dt className="sr-only">Scapes</dt>
                <dd className="font-medium text-charcoal">{data.stats.scapes} scapes</dd>
              </div>
            </dl>
          </div>

          <div className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-md border border-border bg-cream shadow-soft sm:aspect-[5/5] lg:aspect-[4/5]">
              <SanityImage
                image={null}
                fallbackSeed="misty-ravine-hero"
                fallbackVariant="fern"
                alt="Illustrated fern ravine terrarium"
                sizes="(max-width: 1024px) 100vw, 48vw"
                priority
              />
              {featuredScape ? (
                <Link
                  href={`/scapes/${featuredScape.slug.current}`}
                  className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-4 rounded-md border border-white/30 bg-deep-forest/85 px-4 py-3 text-cream backdrop-blur-sm transition-colors hover:bg-deep-forest"
                >
                  <span>
                    <span className="block text-[0.625rem] uppercase tracking-[0.16em] text-cream/60">
                      Featured build
                    </span>
                    <span className="mt-0.5 block font-display text-lg text-white">{featuredScape.title}</span>
                  </span>
                  <span aria-hidden="true" className="text-lg">
                    →
                  </span>
                </Link>
              ) : null}
            </div>
            <p className="mt-3 text-right text-[0.6875rem] text-muted">
              Illustrations are generated for records without licensed photography.
            </p>
          </div>
        </div>
      </section>

      {/* Quick paths */}
      <section aria-labelledby="quick-paths" className="container-page py-14">
        <h2 id="quick-paths" className="sr-only">
          Where to start
        </h2>
        <div className="grid gap-6 border-b border-border pb-12 md:grid-cols-3 md:gap-10">
          {QUICK_PATHS.map((path) => (
            <div key={path.number} className="border-t border-forest/20 pt-5">
              <span className="text-[0.6875rem] tracking-[0.12em] text-muted">{path.number}</span>
              <h3 className="mt-3 font-display text-xl text-deep-forest">{path.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{path.copy}</p>
              <Link href={path.href} className="mt-3 inline-block text-[0.8125rem] font-medium text-forest link-underline">
                {path.link}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Ecosystems */}
      <section aria-labelledby="ecosystems-heading" className="container-page pb-16">
        <SectionHeading
          eyebrow="Choose a format"
          title="Not every plant belongs in a jar"
          intro="The enclosure decides humidity, airflow and how much work the build will need. Start with the environment, then choose the planting."
          action={
            <ButtonLink href="/terrarium-types" variant="secondary">
              All ecosystem types
            </ButtonLink>
          }
        />
        <div className="mt-8">
          <CardGrid>
            {data.terrariumTypes.slice(0, 6).map((ecosystem) => (
              <TerrariumTypeCardItem key={ecosystem._id} ecosystem={ecosystem} />
            ))}
          </CardGrid>
        </div>
      </section>

      {/* Featured scape */}
      {featuredScape ? (
        <section aria-labelledby="featured-scape" className="bg-deep-forest text-cream">
          <div className="container-page grid gap-0 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="relative min-h-[22rem] lg:min-h-[30rem]">
              <SanityImage
                image={featuredScape.mainImage}
                fallbackSeed={featuredScape.slug.current}
                fallbackVariant="fern"
                alt={`${featuredScape.title} illustration`}
                sizes="(max-width: 1024px) 100vw, 58vw"
              />
            </div>
            <div className="flex flex-col justify-center px-2 py-12 lg:px-12 lg:py-16">
              <p className="text-[0.6875rem] uppercase tracking-[0.16em] text-cream/70">Featured build</p>
              <h2 id="featured-scape" className="mt-3 font-display text-3xl text-white md:text-[2.6rem]">
                {featuredScape.title}
              </h2>
              <p className="mt-4 max-w-md text-[0.9375rem] leading-relaxed text-cream/75">{featuredScape.summary}</p>
              <dl className="mt-7 grid grid-cols-2 gap-4 border-t border-cream/15 pt-5 text-sm">
                <div>
                  <dt className="text-[0.625rem] uppercase tracking-[0.12em] text-cream/70">Ecosystem</dt>
                  <dd className="mt-1 text-cream/90">{featuredScape.ecosystemType?.title ?? "—"}</dd>
                </div>
                <div>
                  <dt className="text-[0.625rem] uppercase tracking-[0.12em] text-cream/70">Build</dt>
                  <dd className="mt-1 text-cream/90">
                    {humanLevel(featuredScape.buildDifficulty)} · ~{featuredScape.setupTimeHours ?? "?"} h
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.625rem] uppercase tracking-[0.12em] text-cream/70">Dimensions</dt>
                  <dd className="mt-1 text-cream/90">
                    {featuredScape.dimensions
                      ? `${featuredScape.dimensions.width} × ${featuredScape.dimensions.length} × ${featuredScape.dimensions.height} ${featuredScape.dimensions.unit}`
                      : "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.625rem] uppercase tracking-[0.12em] text-cream/70">Container</dt>
                  <dd className="mt-1 text-cream/90">{featuredScape.containerType ?? "—"}</dd>
                </div>
              </dl>
              <div className="mt-7">
                <ButtonLink href={`/scapes/${featuredScape.slug.current}`} variant="inverse">
                  Open the build
                </ButtonLink>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Plants */}
      <section aria-labelledby="plants-heading" className="container-page py-16">
        <SectionHeading
          eyebrow="Plant database"
          title="Species that earn their place"
          intro="Commonly grown terrarium plants with honest notes on light, moisture, toxicity and where they fail."
          action={
            <ButtonLink href="/plants" variant="secondary">
              Browse all plants
            </ButtonLink>
          }
        />
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featuredPlants.map((plant, index) => (
            <PlantCardItem key={plant._id} plant={plant} priority={index < 2} />
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[0.8125rem] text-muted">
          <span className="text-charcoal">Also browse:</span>
          <Link href="/moss" className="link-underline">
            Moss
          </Link>
          <Link href="/ferns" className="link-underline">
            Ferns
          </Link>
          <Link href="/materials" className="link-underline">
            Materials
          </Link>
          <Link href="/substrates" className="link-underline">
            Substrate recipes
          </Link>
        </div>
      </section>

      {/* Guides */}
      <section aria-labelledby="guides-heading" className="border-y border-border bg-cream/50">
        <div className="container-page py-16">
          <SectionHeading
            eyebrow="Learning path"
            title="Read before you plant"
            intro="Short, practical guides built around decisions rather than shopping lists."
            action={
              <ButtonLink href="/guides" variant="secondary">
                All guides
              </ButtonLink>
            }
          />
          <div className="mt-8">
            <CardGrid>
              {data.guides.map((guide) => (
                <GuideCardItem key={guide._id} guide={guide} />
              ))}
            </CardGrid>
          </div>
        </div>
      </section>

      {/* Tools */}
      <section aria-labelledby="tools-heading" className="container-page py-16">
        <SectionHeading
          eyebrow="Working tools"
          title="Numbers, not guesswork"
          intro="Every calculator runs real formulas in your browser. Nothing is sent to a server, and every result explains its assumptions."
          action={
            <ButtonLink href="/tools" variant="secondary">
              All tools
            </ButtonLink>
          }
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.tools.slice(0, 6).map((tool) => (
            <ToolCardItem key={tool._id} tool={tool} />
          ))}
        </div>
      </section>

      {/* Inspiration */}
      <section aria-labelledby="inspiration-heading" className="border-t border-border bg-paper">
        <div className="container-page py-16">
          <SectionHeading
            eyebrow="Inspiration library"
            title="Scapes with a reason behind them"
            intro="Each build lists its plants, materials, substrate and the decisions that make the composition work."
            action={
              <ButtonLink href="/scapes" variant="secondary">
                Open the library
              </ButtonLink>
            }
          />
          <div className="mt-8">
            <CardGrid>
              {data.scapes.slice(0, 3).map((scape) => (
                <ScapeCardItem key={scape._id} scape={scape} />
              ))}
            </CardGrid>
          </div>
        </div>
      </section>

      {/* Recently updated */}
      <section aria-labelledby="updated-heading" className="border-y border-border bg-cream/50">
        <div className="container-page grid gap-10 py-16 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <SectionHeading
              eyebrow="Recently updated"
              title="Knowledge that gets maintained"
              intro="Technical records carry a review date. When evidence is thin, the page says so rather than filling the gap."
            />
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href="/editorial-policy" variant="secondary" size="sm">
                Read our editorial policy
              </ButtonLink>
              <ButtonLink href="/about" variant="ghost" size="sm">
                About BioTerraLab
              </ButtonLink>
            </div>
          </div>
          <ul className="divide-y divide-border border-y border-border">
            {data.recentlyUpdated.map((item) => (
              <li key={item._id}>
                <Link
                  href={hrefForType(item._type, item.slug.current)}
                  className="group flex items-start justify-between gap-6 py-4"
                >
                  <span>
                    <span className="text-[0.625rem] uppercase tracking-[0.14em] text-muted">
                      {TYPE_LABELS[item._type] ?? "Record"}
                    </span>
                    <span className="mt-1 block font-display text-lg leading-snug text-deep-forest group-hover:text-forest">
                      {item.title}
                    </span>
                  </span>
                  <span className="shrink-0 pt-1 text-right text-[0.6875rem] text-muted">
                    {formatDate(item._updatedAt, { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <NewsletterSignup configured={newsletterConfigured} />
    </>
  );
}
