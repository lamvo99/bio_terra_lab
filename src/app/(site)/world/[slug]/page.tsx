import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { WorldRegion, WorldSpecies } from "@/types/world";
import { Badge, ButtonLink, Notice, SectionHeading } from "@/components/ui/primitives";
import { SpecimenLabel } from "@/components/ui/lab";
import { DetailFact } from "@/components/ui/detail";
import { Breadcrumbs } from "@/components/ui/navigation";
import { getAllWorldSlugs, getWorldRegion, nearbyWorldRegions } from "@/content/world/regions";
import { WORLD_RESOURCE_CATALOG, resolveRelatedResources } from "@/content/world/resources";
import { biomeMeta, continentLabel, ecosystemLabel } from "@/content/world/taxonomy";
import { buildMetadata } from "@/lib/seo/metadata";
import { formatCoordinates, formatLongitude } from "@/lib/world/geo";
import { formatDate } from "@/lib/utils";
import { siteUrl } from "@/sanity/env";
import { Region3DScene } from "@/features/world/region-3d";
import { RegionScene } from "@/features/world/region-scene";
import { RegionVisitTracker } from "@/features/world/region-visit-tracker";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllWorldSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const region = getWorldRegion(slug);
  if (!region) {
    return buildMetadata({ title: "World location not found", path: `/world/${slug}`, noIndex: true });
  }
  const biome = biomeMeta(region.biome);
  return buildMetadata({
    title: `${region.name} — ${biome.label} field guide`,
    description: region.description,
    path: `/world/${slug}`,
    image: `${siteUrl}${region.media.src}`,
  });
}

const SECTION_LINKS = [
  { id: "scene", label: "Landscape & field notes" },
  { id: "model-3d", label: "3D model" },
  { id: "geography", label: "Geography" },
  { id: "climate", label: "Climate" },
  { id: "ecosystem", label: "Ecosystem" },
  { id: "species", label: "Flora & fauna" },
  { id: "adaptations", label: "Adaptations" },
  { id: "conservation", label: "Conservation" },
  { id: "field-activities", label: "Field activities" },
  { id: "connections", label: "Connections" },
  { id: "references", label: "References" },
];

function SpeciesCard({ species }: { species: WorldSpecies }) {
  const relatedPlantTitle = species.relatedPlantSlug
    ? WORLD_RESOURCE_CATALOG.plant[species.relatedPlantSlug]
    : undefined;
  return (
    <article className="flex h-full flex-col rounded-xl border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={species.group === "flora" ? "moss" : "earth"}>
          {species.group === "flora" ? "Flora" : "Fauna"}
        </Badge>
      </div>
      <h3 className="mt-3 text-xl leading-tight">{species.commonName}</h3>
      <p className="mt-1 font-display text-base italic text-muted">{species.scientificName}</p>
      <p className="mt-3 text-sm leading-relaxed text-ink/85">{species.description}</p>
      <dl className="mt-4 space-y-3 border-t border-line pt-4 text-sm leading-relaxed">
        <div>
          <dt className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted">Habitat</dt>
          <dd className="mt-1 text-ink/85">{species.habitat}</dd>
        </div>
        <div>
          <dt className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted">Ecological role</dt>
          <dd className="mt-1 text-ink/85">{species.ecologicalRole}</dd>
        </div>
        <div>
          <dt className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted">Adaptations</dt>
          <dd className="mt-1 text-ink/85">{species.adaptations}</dd>
        </div>
      </dl>
      {species.relatedPlantSlug && relatedPlantTitle ? (
        <p className="mt-4 border-t border-line pt-4 text-xs leading-relaxed text-muted">
          <Link
            href={`/plants/${species.relatedPlantSlug}`}
            prefetch={false}
            className="link-underline font-medium text-ink"
          >
            {species.relatedPlantIsAnalogue
              ? `Related BioTerraLab care record: ${relatedPlantTitle} (terrarium analogue)`
              : `BioTerraLab plant profile: ${relatedPlantTitle}`}
          </Link>
        </p>
      ) : null}
    </article>
  );
}

function ConservationLists({ region }: { region: WorldRegion }) {
  const lists = [
    { title: "Threats", items: region.conservation.threats },
    { title: "Degradation and impacts", items: region.conservation.degradation },
    { title: "Conservation challenges", items: region.conservation.challenges },
  ];
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {lists.map((list) => (
        <div key={list.title} className="rounded-xl border border-line bg-surface p-5">
          <h3 className="font-display text-xl text-ink">{list.title}</h3>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink/80">
            {list.items.map((item) => (
              <li key={item} className="flex gap-2.5">
                <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-warm" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export default async function WorldRegionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const region = getWorldRegion(slug);
  if (!region) notFound();

  const biome = biomeMeta(region.biome);
  const continent = continentLabel(region.continent);
  const allSpecies = [...region.flora, ...region.fauna];
  const relatedResources = resolveRelatedResources(region.related);
  const relatedRegions = nearbyWorldRegions(region, 3);
  const coordinates = formatCoordinates(region.latitude, region.longitude);

  const schema = {
    "@context": "https://schema.org",
    "@type": "Place",
    name: region.name,
    alternateName: region.alternateNames,
    description: region.description,
    url: `${siteUrl}/world/${region.slug}`,
    image: `${siteUrl}${region.media.src}`,
    geo: {
      "@type": "GeoCoordinates",
      latitude: region.latitude,
      longitude: region.longitude,
    },
    additionalProperty: [
      { "@type": "PropertyValue", name: "Biome", value: biome.label },
      { "@type": "PropertyValue", name: "Continent", value: continent },
      { "@type": "PropertyValue", name: "Geographic type", value: region.geographicType },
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
              { label: region.name },
            ]}
          />
        </div>
      </div>

      <header data-testid="region-hero" className="relative isolate overflow-hidden border-b border-line bg-deep text-inverse">
        <Image
          src={region.media.src}
          alt={region.media.alt}
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-r from-[#08140f]/95 via-[#08140f]/82 to-[#08140f]/45"
        />
        <div className="container-page py-10 md:py-16">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.85fr)] lg:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full border border-white/25 bg-white/10 px-2.5 py-0.5 text-[0.6875rem] font-medium tracking-wide text-white backdrop-blur-sm">
                  {biome.label}
                </span>
                <span className="inline-flex items-center rounded-full border border-white/20 bg-black/20 px-2.5 py-0.5 text-[0.6875rem] font-medium tracking-wide text-white/90 backdrop-blur-sm">
                  {continent}
                </span>
                <span className="inline-flex items-center rounded-full border border-white/20 bg-black/20 px-2.5 py-0.5 text-[0.6875rem] font-medium tracking-wide text-white/90 backdrop-blur-sm">
                  {region.geographicType}
                </span>
                {region.detailed ? (
                  <span className="inline-flex items-center rounded-full border border-[#e0b45f]/50 bg-[#e0b45f]/15 px-2.5 py-0.5 text-[0.6875rem] font-medium tracking-wide text-[#f4dfb4] backdrop-blur-sm">
                    Detailed field guide
                  </span>
                ) : null}
                {region.featured ? (
                  <span className="inline-flex items-center rounded-full border border-[#b7e08a]/50 bg-[#b7e08a]/15 px-2.5 py-0.5 text-[0.6875rem] font-medium tracking-wide text-[#e4f6ce] backdrop-blur-sm">
                    Featured
                  </span>
                ) : null}
              </div>
              <h1 className="mt-4 text-4xl leading-[1.01] text-white md:text-5xl lg:text-[3.5rem]">{region.name}</h1>
              {region.alternateNames.length > 0 ? (
                <p className="mt-3 text-sm text-white/75">Also known as {region.alternateNames.join(", ")}.</p>
              ) : null}
              <p className="mt-5 max-w-2xl text-[1.0625rem] leading-relaxed text-white/90">{region.heroDescription}</p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <ButtonLink href="#scene" variant="inverse" prefetch={false}>
                  Explore the real landscape
                </ButtonLink>
                <ButtonLink href="/world" variant="inverse-outline" prefetch={false}>
                  Back to world map
                </ButtonLink>
                <RegionVisitTracker regionSlug={region.slug} />
              </div>
            </div>

            <aside
              className="rounded-xl border border-white/20 bg-surface/95 p-5 text-ink shadow-[var(--shadow-lift)] backdrop-blur-md"
              aria-label="Region summary"
            >
              <p className="eyebrow">Field sheet</p>
              <SpecimenLabel
                className="mt-4"
                items={[
                  { label: "Coordinates", value: <span className="font-mono text-xs">{coordinates}</span> },
                  { label: "Continent", value: continent },
                  { label: "Countries", value: region.countries.join(", ") },
                  { label: "Biome", value: biome.label },
                  { label: "Geographic type", value: region.geographicType },
                  { label: "Ecosystems", value: region.ecosystemTypes.map(ecosystemLabel).join("; ") },
                  { label: "Guide updated", value: formatDate(region.updatedAt) },
                ]}
              />
              <p className="mt-4 border-t border-line pt-3 text-[0.625rem] leading-relaxed text-muted">
                Landscape photo:{" "}
                <a
                  href={region.media.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="link-underline text-ink/80"
                >
                  {region.media.credit}
                </a>{" "}
                ·{" "}
                <a
                  href={region.media.licenseUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="link-underline text-ink/80"
                >
                  {region.media.licenseName}
                </a>{" "}
                · {region.media.sourceName}
              </p>
            </aside>
          </div>
        </div>
      </header>

      <div className="container-page">
        <Notice title="What kind of place is this?">
          <p>{region.classificationNote}</p>
          <p className="mt-2 text-sm text-muted">
            <span className="font-medium text-ink">Biome:</span> {biome.label}.{" "}
            <span className="font-medium text-ink">Mapped ecosystems:</span>{" "}
            {region.ecosystemTypes.map(ecosystemLabel).join("; ")}.{" "}
            <span className="font-medium text-ink">Geographic type:</span> {region.geographicType}.
          </p>
        </Notice>
      </div>

      <nav aria-label="On this page" className="container-page mt-8">
        <div className="flex flex-wrap gap-2 border-y border-line py-4">
          {SECTION_LINKS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="rounded-full border border-line bg-surface px-3 py-1.5 font-mono text-[0.625rem] uppercase tracking-[0.08em] text-ink/80 transition-colors hover:border-leaf/50 hover:bg-sunken"
            >
              {item.label}
            </a>
          ))}
        </div>
      </nav>

      <section id="scene" className="container-page scroll-mt-24 pb-8 pt-10 md:pb-10 md:pt-14">
        <SectionHeading
          eyebrow="Real landscape"
          title={`Inside ${region.name}`}
          intro="A real photograph of this landscape, not an illustration. Read how the environment works through the field-note layers below, and record linked species and notes in your Explorer Journal."
        />
        <div className="mt-7">
          <RegionScene
            regionSlug={region.slug}
            regionName={region.name}
            environment={region.visualEnvironment}
            species={allSpecies}
            media={region.media}
          />
        </div>
      </section>

      <section id="model-3d" className="container-page scroll-mt-24 pb-10 md:pb-14">
        <SectionHeading
          eyebrow="Interactive 3D"
          title={`${region.name} in three dimensions`}
          intro="Explore a real-time 3D reconstruction of the region's terrain and ecosystem. Orbit around the landscape to inspect canopy layers, dune relief, glaciers, wetlands or reef structure from any angle."
        />
        <div className="mt-7">
          <Region3DScene
            slug={region.slug}
            name={region.name}
            biome={region.biome}
            scene={region.visualEnvironment.scene}
            variant={region.visualEnvironment.variant}
            palette={region.visualEnvironment.palette}
            latitude={region.latitude}
            longitude={region.longitude}
          />
        </div>
      </section>

      <div className="border-t border-line bg-sunken/25">
        <div className="container-page space-y-16 py-12 md:py-16">
          <section id="geography" className="scroll-mt-24" aria-labelledby="geography-heading">
            <SectionHeading id="geography-heading" eyebrow="Geography" title="Where and what it is" />
            <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
              <div>
                <h3 className="font-display text-2xl text-ink">Position and setting</h3>
                <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink/85">{region.geography.position}</p>
                <p className="mt-4 text-sm leading-relaxed text-muted">{region.geography.context}</p>
                <div className="mt-5">
                  <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted">Landscape features</p>
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {region.geography.features.map((feature) => (
                      <li key={feature} className="rounded-full border border-line bg-surface px-2.5 py-1 text-xs text-ink/85">
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <DetailFact label="Terrain" text={region.geography.terrain} />
                <DetailFact label="Elevation" text={region.geography.elevation} />
                <div className="sm:col-span-2">
                  <DetailFact
                    label="Coordinates and extent"
                    text={`Approximate region-centre coordinates: ${coordinates} (${formatLongitude(region.longitude)}). ${region.countries.join(", ")}.`}
                  />
                </div>
              </div>
            </div>
          </section>

          <section id="climate" className="scroll-mt-24" aria-labelledby="climate-heading">
            <SectionHeading
              id="climate-heading"
              eyebrow="Climate"
              title="Conditions that shape life"
              intro="Regional climate summaries describe broad patterns, not every local microclimate. Numbers are cited from the institutional sources listed at the end of this guide."
            />
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <DetailFact label="Climate classification" text={region.climate.classification} />
              <DetailFact label="Temperature" text={region.climate.temperature} />
              <DetailFact label="Precipitation" text={region.climate.precipitation} />
              {region.climate.humidity ? <DetailFact label="Humidity" text={region.climate.humidity} /> : null}
              <DetailFact label="Seasons" text={region.climate.seasons} />
              <DetailFact label="Weather and drivers" text={region.climate.conditions} />
            </div>
            {region.climate.note ? (
              <div className="mt-5">
                <Notice tone="note" title="Climate note">
                  {region.climate.note}
                </Notice>
              </div>
            ) : null}
          </section>

          <section id="ecosystem" className="scroll-mt-24" aria-labelledby="ecosystem-heading">
            <SectionHeading
              id="ecosystem-heading"
              eyebrow="Ecosystem"
              title="How the system works"
              intro="Vegetation, soil, water and nutrient cycling interact with disturbance and wildlife to produce the habitats you see in the scene."
            />
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <DetailFact label="Vegetation" text={region.ecosystem.vegetation} />
              <DetailFact label="Soil" text={region.ecosystem.soil} />
              <DetailFact label="Water" text={region.ecosystem.water} />
              <DetailFact label="Nutrient cycles" text={region.ecosystem.nutrientCycles} />
            </div>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-line bg-surface p-5">
                <h3 className="font-display text-xl text-ink">Microhabitats</h3>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {region.ecosystem.microhabitats.map((habitat) => (
                    <li key={habitat} className="rounded-full border border-line bg-page px-2.5 py-1 text-xs text-ink/85">
                      {habitat}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-line bg-surface p-5">
                <h3 className="font-display text-xl text-ink">Ecological interactions</h3>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink/80">
                  {region.ecosystem.interactions.map((interaction) => (
                    <li key={interaction} className="flex gap-2.5">
                      <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-leaf" />
                      <span>{interaction}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section id="species" className="scroll-mt-24" aria-labelledby="species-heading">
            <SectionHeading
              id="species-heading"
              eyebrow="Flora and fauna"
              title="Species to know"
              intro="A curated set of characteristic plants and animals — not a complete species list. Each entry separates identification, habitat, ecological role and adaptations."
            />
            <div className="mt-6">
              <h3 className="font-display text-2xl text-ink">Plants and other primary producers</h3>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {region.flora.map((species) => (
                  <SpeciesCard key={species.id} species={species} />
                ))}
              </div>
            </div>
            <div className="mt-10">
              <h3 className="font-display text-2xl text-ink">Animals</h3>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {region.fauna.map((species) => (
                  <SpeciesCard key={species.id} species={species} />
                ))}
              </div>
            </div>
          </section>

          <section id="adaptations" className="scroll-mt-24" aria-labelledby="adaptations-heading">
            <SectionHeading
              id="adaptations-heading"
              eyebrow="Adaptations"
              title="Solutions to environmental pressure"
              intro="Adaptations are inherited traits or behaviours that help organisms survive, grow and reproduce under local conditions."
            />
            <ol className="mt-6 grid gap-4 md:grid-cols-2">
              {region.adaptations.map((adaptation, index) => (
                <li key={adaptation.title} className="rounded-xl border border-line bg-surface p-5">
                  <span className="font-mono text-[0.625rem] uppercase tracking-[0.14em] text-warm">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-2 text-xl leading-tight">{adaptation.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink/80">{adaptation.detail}</p>
                </li>
              ))}
            </ol>
          </section>

          <section id="conservation" className="scroll-mt-24" aria-labelledby="conservation-heading">
            <SectionHeading
              id="conservation-heading"
              eyebrow="Conservation"
              title="Pressures and protection"
              intro="Threats, degradation and management challenges are separated so that causes, symptoms and responses are not conflated."
            />
            {region.conservation.status ? (
              <div className="mt-6">
                <Notice tone="note" title="Conservation status">
                  {region.conservation.status}
                </Notice>
              </div>
            ) : null}
            <div className="mt-5">
              <ConservationLists region={region} />
            </div>
            {region.conservation.initiatives.length > 0 ? (
              <div className="mt-6">
                <h3 className="font-display text-2xl text-ink">Conservation initiatives and protected areas</h3>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {region.conservation.initiatives.map((initiative) => (
                    <article key={initiative.name} className="rounded-xl border border-line bg-surface p-5">
                      <h4 className="font-display text-xl leading-tight text-ink">{initiative.name}</h4>
                      <p className="mt-2 text-sm leading-relaxed text-ink/80">{initiative.detail}</p>
                      {initiative.url ? (
                        <a
                          href={initiative.url}
                          target="_blank"
                          rel="noopener noreferrer nofollow"
                          className="link-underline mt-3 inline-block text-sm font-medium text-ink"
                        >
                          Visit initiative source
                        </a>
                      ) : null}
                    </article>
                  ))}
                </div>
              </div>
            ) : null}
          </section>

          <section
            id="field-activities"
            className="scroll-mt-24 rounded-xl border border-line bg-surface p-5 sm:p-6"
            aria-labelledby="field-activities-heading"
          >
            <p className="eyebrow">Field activities</p>
            <h2 id="field-activities-heading" className="mt-2 text-2xl md:text-[2rem]">
              Put this field guide to work
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
              Three short prompts for classrooms, nature journals or self-study. They work with the information on this
              page and the World map.
            </p>
            <ol className="mt-5 grid gap-4 md:grid-cols-3">
              <li className="rounded-lg border border-line bg-page/60 p-4">
                <span className="font-mono text-[0.625rem] uppercase tracking-[0.12em] text-warm">01 · Map it</span>
                <p className="mt-2 text-sm leading-relaxed text-ink/85">
                  Locate {region.name} at {coordinates}. Find another World location in the same biome (
                  {biome.shortLabel}) and explain why both belong to that biome despite the distance between them.
                </p>
              </li>
              <li className="rounded-lg border border-line bg-page/60 p-4">
                <span className="font-mono text-[0.625rem] uppercase tracking-[0.12em] text-warm">02 · Explain it</span>
                <p className="mt-2 text-sm leading-relaxed text-ink/85">
                  Use one detail from the climate section ({region.climate.classification}) and one adaptation from this
                  guide to explain how a plant or animal survives the region&apos;s most demanding season.
                </p>
              </li>
              <li className="rounded-lg border border-line bg-page/60 p-4">
                <span className="font-mono text-[0.625rem] uppercase tracking-[0.12em] text-warm">03 · Classify it</span>
                <p className="mt-2 text-sm leading-relaxed text-ink/85">
                  In two sentences, distinguish the {biome.shortLabel} biome from {region.name} as a{" "}
                  {region.geographicType.toLowerCase()}. Name one ecosystem within it that you would prioritise for
                  protection, and give a reason.
                </p>
              </li>
            </ol>
          </section>

          <section id="connections" className="scroll-mt-24" aria-labelledby="connections-heading">
            <SectionHeading
              id="connections-heading"
              eyebrow="Connections"
              title="Continue exploring"
              intro="These links go to existing BioTerraLab records and nearby World field guides. They are curated against the site's real content inventory — no placeholder URLs."
            />
            {relatedResources.length > 0 ? (
              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {relatedResources.map((resource) => (
                  <Link
                    key={`${resource.type}-${resource.slug}`}
                    href={resource.href}
                    prefetch={false}
                    className="group rounded-xl border border-line bg-surface p-4 transition-colors hover:border-leaf/50 hover:bg-page"
                  >
                    <span className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted">
                      {resource.typeLabel}
                    </span>
                    <span className="mt-1.5 block font-medium leading-snug text-ink transition-colors group-hover:text-leaf">
                      {resource.title}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-muted">
                Related BioTerraLab links are being curated for this region. Explore the full library from the main
                navigation.
              </p>
            )}

            {relatedRegions.length > 0 ? (
              <div className="mt-8">
                <h3 className="font-display text-2xl text-ink">Nearby World locations</h3>
                <div className="mt-4 grid gap-4 md:grid-cols-3">
                  {relatedRegions.map((neighbor) => (
                    <article key={neighbor.slug} className="flex h-full flex-col rounded-xl border border-line bg-surface p-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: neighbor.biomeColor }}
                        />
                        <span className="font-mono text-[0.625rem] uppercase tracking-[0.1em] text-muted">
                          {neighbor.biomeLabel}
                        </span>
                      </div>
                      <h4 className="mt-3 text-xl leading-tight">
                        <Link href={`/world/${neighbor.slug}`} prefetch={false} className="hover:text-leaf">
                          {neighbor.name}
                        </Link>
                      </h4>
                      <p className="mt-1 text-xs text-muted">
                        {neighbor.continentLabel} · {formatCoordinates(neighbor.latitude, neighbor.longitude)}
                      </p>
                      <p className="mt-3 flex-1 text-sm leading-relaxed text-ink/80">{neighbor.description}</p>
                      <Link
                        href={`/world/${neighbor.slug}`}
                        prefetch={false}
                        className="link-underline mt-4 text-sm font-medium text-ink"
                      >
                        Explore {neighbor.name}
                      </Link>
                    </article>
                  ))}
                </div>
              </div>
            ) : null}
          </section>

          <section id="references" className="scroll-mt-24" aria-labelledby="references-heading">
            <div className="border-t border-line pt-10">
              <h2 id="references-heading" className="font-display text-2xl text-ink md:text-[2rem]">
                References and further reading
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
                Institutional and primary sources consulted for this guide. Access dates record when each page was last
                checked. Where a source is an overview page, it is used for background context rather than a single
                numerical claim.
              </p>
              <ol className="mt-5 space-y-4">
                {region.references.map((reference, index) => (
                  <li key={reference.url} className="flex gap-3 text-sm leading-relaxed">
                    <span className="w-5 shrink-0 font-mono text-xs text-muted">{index + 1}.</span>
                    <div>
                      <a
                        href={reference.url}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className="link-underline font-medium text-ink"
                      >
                        {reference.title}
                      </a>
                      <span className="text-muted">
                        {" "}
                        — {reference.publisher} · accessed {formatDate(reference.accessedAt)}
                      </span>
                      {reference.note ? <p className="mt-1 text-xs leading-relaxed text-muted">{reference.note}</p> : null}
                      <p className="mt-1 break-all font-mono text-[0.625rem] text-muted">{reference.url}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="mt-8 text-xs leading-relaxed text-muted">
                Last reviewed {formatDate(region.updatedAt)}. BioTerraLab is an educational reference, not a field
                safety or navigation service. Always verify travel, access and wildlife regulations with local
                authorities and site managers.
              </p>
            </div>
          </section>
        </div>
      </div>
    </article>
  );
}
