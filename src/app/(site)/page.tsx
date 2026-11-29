import type { Metadata } from "next";
import Link from "next/link";
import { SanityImage } from "@/components/content/sanity-image";
import {
  CardGrid,
  GuideCardItem,
  MaterialCardItem,
  PlantCardItem,
  TerrariumTypeCardItem,
  ToolCardItem,
} from "@/components/cards";
import { NewsletterSignup } from "@/components/forms/newsletter-signup";
import { ImageCredit } from "@/components/content/image-credit";
import { ButtonLink, SectionHeading } from "@/components/ui/primitives";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { homepageQuery, siteSettingsQuery } from "@/sanity/lib/queries";
import { formatDate, humanLevel } from "@/lib/utils";
import { hrefForType } from "@/lib/content/routes";
import type {
  ArticleSummary,
  GuideSummary,
  ImageWithAlt,
  MaterialCard,
  PlantCard,
  ScapeCard,
  SiteSettings,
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
  const hasImage = (item: { mainImage?: ImageWithAlt | null }) => Boolean(item.mainImage?.image?.asset?._ref);
  const featuredPlants = data.plants.filter(hasImage).slice(0, 8);
  const featuredEcosystems = data.terrariumTypes.filter(hasImage).slice(0, 6);
  const homeGuides = data.guides.filter(hasImage).slice(0, 3);
  const homeMaterials = data.materials.filter(hasImage).slice(0, 4);
  const newsletterConfigured = Boolean(process.env.NEWSLETTER_PROVIDER_API_KEY);

  let settings: SiteSettings | null = null;
  try {
    settings = await sanityFetch<SiteSettings | null>(siteSettingsQuery, {}, [tags.settings]);
  } catch (error) {
    console.error("Homepage settings unavailable", error instanceof Error ? error.message : error);
  }

  const heroImage = settings?.heroImage ?? featuredScape?.mainImage ?? null;
  const heroScape = settings?.heroScape ?? featuredScape;
  const heroLabel = settings?.heroLabel ?? "A living field guide to miniature ecosystems";

  return (
    <>
      {/* Hero */}
      <section className="relative border-b border-border bg-cream">
        <div className="container-page grid items-stretch gap-10 py-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-0 lg:py-0">
          <div className="flex flex-col justify-center lg:py-20 lg:pr-14">
            <p className="eyebrow">{heroLabel}</p>
            <h1 className="mt-5 max-w-xl text-[2.9rem] leading-[0.94] tracking-[-0.035em] text-deep-forest sm:text-[3.6rem] lg:text-[4.5rem]">
              Build your own
              <br />
              <em className="font-normal italic text-clay-ink">little world.</em>
            </h1>
            <p className="mt-6 max-w-lg text-[1.0625rem] leading-relaxed text-muted">
              Explore plants, materials, naturalistic designs and practical tools to create thriving miniature
              ecosystems — with sources, confidence levels and no invented care data.
            </p>

            <p className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-forest/70">
              <span>Terrariums</span>
              <span aria-hidden="true" className="text-sage">·</span>
              <span>Paludariums</span>
              <span aria-hidden="true" className="text-sage">·</span>
              <span>Moss & ferns</span>
              <span aria-hidden="true" className="text-sage">·</span>
              <span>Miniature forests</span>
            </p>

            <form action="/search" method="get" role="search" className="mt-7 max-w-xl">
              <label htmlFor="hero-search" className="sr-only">
                Search plants, materials, guides or topics
              </label>
              <div className="flex flex-col gap-2 border border-border bg-paper p-1.5 sm:flex-row">
                <input
                  id="hero-search"
                  name="q"
                  type="search"
                  placeholder="Try “moss”, “Ficus pumila”, “drainage”…"
                  className="h-11 w-full bg-transparent px-3 text-[0.9375rem] outline-none placeholder:text-muted"
                />
                <button
                  type="submit"
                  className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-sm bg-forest px-5 text-sm font-medium text-white transition-colors hover:bg-deep-forest"
                >
                  Search
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <ButtonLink href="/plants" size="lg">
                Explore the database
              </ButtonLink>
              <ButtonLink href="/terrarium-types" variant="secondary" size="lg">
                Find your first terrarium
              </ButtonLink>
            </div>

            <dl className="mt-9 grid max-w-xl grid-cols-2 gap-x-6 gap-y-4 border-t border-border pt-5 sm:grid-cols-4">
              {[
                { label: "Plant records", value: data.stats.plants },
                { label: "Materials", value: data.stats.materials },
                { label: "Guides", value: data.stats.guides },
                { label: "Scape builds", value: data.stats.scapes },
              ].map((stat) => (
                <div key={stat.label}>
                  <dt className="text-[0.5625rem] font-semibold uppercase tracking-[0.16em] text-muted">{stat.label}</dt>
                  <dd className="mt-0.5 font-display text-2xl text-forest">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative lg:my-8 lg:-mr-4">
            <div className="relative aspect-[4/3] overflow-hidden border border-border bg-mist sm:aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[34rem]">
              <SanityImage
                image={heroImage}
                alt={heroImage?.alt ?? "A planted terrarium in soft natural light"}
                sizes="(max-width: 1024px) 100vw, 58vw"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-deep-forest/45 via-transparent to-transparent" />
              <span className="absolute right-4 top-4 bg-paper/90 px-2.5 py-1 text-[0.5625rem] font-semibold uppercase tracking-[0.18em] text-forest">
                Field study № 01
              </span>
            </div>

            {heroScape && hasImage(heroScape) ? (
              <div className="relative z-10 border border-border bg-paper p-5 sm:-mt-8 sm:ml-6 sm:mr-10 lg:absolute lg:bottom-6 lg:left-6 lg:right-10 lg:mt-0 lg:ml-0 lg:mr-0 lg:max-w-md">
                <p className="text-[0.5625rem] font-semibold uppercase tracking-[0.18em] text-earth">Featured build</p>
                <h2 className="mt-1.5 font-display text-[1.55rem] leading-tight text-forest">
                  <Link href={`/scapes/${heroScape.slug.current}`} className="hover:text-forest/80">
                    {heroScape.title}
                  </Link>
                </h2>
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border pt-3 text-[0.6875rem] text-muted">
                  <span>{heroScape.ecosystemType?.title ?? "Naturalistic scape"}</span>
                  <span aria-hidden="true" className="text-sage">/</span>
                  <span>{humanLevel(heroScape.buildDifficulty)} build</span>
                  {heroScape.setupTimeHours ? (
                    <>
                      <span aria-hidden="true" className="text-sage">/</span>
                      <span>~{heroScape.setupTimeHours} h</span>
                    </>
                  ) : null}
                </div>
              </div>
            ) : (
              <div className="relative z-10 border border-border bg-paper p-5 sm:-mt-8 sm:ml-6 sm:mr-10 lg:absolute lg:bottom-6 lg:left-6 lg:right-10 lg:mt-0 lg:ml-0 lg:mr-0 lg:max-w-md">
                <p className="text-[0.5625rem] font-semibold uppercase tracking-[0.18em] text-earth">Inside the field guide</p>
                <p className="mt-1.5 font-display text-[1.55rem] leading-tight text-forest">
                  {data.stats.plants} species records, {data.stats.materials} materials and {data.stats.guides} practical
                  guides.
                </p>
                <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-[0.6875rem] text-muted">
                  <span>Each record states its confidence level.</span>
                  <Link href="/plants" className="font-medium text-forest hover:underline">
                    Browse →
                  </Link>
                </div>
              </div>
            )}

            {heroImage?.creator || heroImage?.sourceName ? (
              <div className="mt-2 lg:absolute lg:-bottom-7 lg:right-0 lg:mt-0 lg:bg-cream/90 lg:px-2">
                <ImageCredit image={heroImage} align="right" className="mt-0" />
              </div>
            ) : null}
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
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featuredEcosystems.map((ecosystem, index) => (
            <TerrariumTypeCardItem
              key={ecosystem._id}
              ecosystem={ecosystem}
              featured={index === 0}
              className={index === 0 ? "sm:col-span-2" : undefined}
              priority={index < 2}
            />
          ))}
        </div>
      </section>

      {/* Field note */}
      <section aria-labelledby="field-note" className="bg-deep-forest text-cream">
        <div className="container-page grid gap-8 py-14 lg:grid-cols-[1.35fr_0.65fr] lg:items-end lg:gap-16 lg:py-20">
          <div>
            <p className="text-[0.5625rem] font-semibold uppercase tracking-[0.2em] text-cream/60">Field note 01</p>
            <h2 id="field-note" className="mt-4 max-w-3xl font-display text-[2rem] leading-[1.14] text-white md:text-[2.8rem]">
              A terrarium is not a plant in a jar. It is a climate you design — light, air, water and time, held inside
              glass.
            </h2>
          </div>
          <div className="lg:pb-2">
            <p className="text-[0.9375rem] leading-relaxed text-cream/75">
              Start with the environment, then choose the planting. Our guides explain the order of decisions, and the
              calculators turn them into quantities you can actually buy.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <ButtonLink href="/guides/choose-container" variant="inverse" size="sm">
                Read the container guide
              </ButtonLink>
              <Link
                href="/editorial-policy"
                className="inline-flex h-9 items-center border border-cream/30 px-3.5 text-[0.8125rem] font-medium text-cream transition-colors hover:bg-cream/10"
              >
                Editorial standards
              </Link>
            </div>
          </div>
        </div>
      </section>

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
      <section aria-labelledby="guides-heading" className="border-y border-border bg-mist/50">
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
              {homeGuides.map((guide) => (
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

      {/* Materials */}
      <section aria-labelledby="materials-heading" className="border-t border-border bg-paper">
        <div className="container-page py-16">
          <SectionHeading
            eyebrow="Materials library"
            title="The ground layer, honestly described"
            intro="Drainage, aeration, water retention and safety — with the limitations stated as clearly as the advantages."
            action={
              <ButtonLink href="/materials" variant="secondary">
                Open the library
              </ButtonLink>
            }
          />
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {homeMaterials.map((material) => (
              <MaterialCardItem key={material._id} material={material} />
            ))}
          </div>
        </div>
      </section>

      {/* Recently updated */}
      <section aria-labelledby="updated-heading" className="border-y border-border bg-mist/50">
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
