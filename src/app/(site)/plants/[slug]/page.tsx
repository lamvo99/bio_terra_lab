import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PlantCardItem } from "@/components/cards";
import { SanityImage } from "@/components/content/sanity-image";
import { ImageCredit } from "@/components/content/image-credit";
import { SourceList } from "@/components/content/article-parts";
import { PortableText } from "@/components/content/portable-text";
import { Breadcrumbs } from "@/components/ui/navigation";
import { DetailFact } from "@/components/ui/detail";
import { Badge, ButtonLink, ConfidenceBadge, MetaItem } from "@/components/ui/primitives";
import { FieldNote, SpecimenLabel } from "@/components/ui/lab";
import {
  difficultyLabel,
  effectiveEditorialConfidence,
  plantGroupLabel,
} from "@/lib/content/labels";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { plantDetailQuery } from "@/sanity/lib/queries";
import { slugsByTypeQuery } from "@/sanity/lib/queries";
import { imageUrl } from "@/sanity/lib/image";
import { buildMetadata } from "@/lib/seo/metadata";
import { siteUrl } from "@/sanity/env";
import { formatDate, humanLevel } from "@/lib/utils";
import type { PlantDetail } from "@/types/content";

const TOXICITY_LABEL: Record<string, string> = {
  "non-toxic": "Generally considered non-toxic",
  toxic: "Toxic if ingested",
  irritant: "Irritant (sap or contact)",
  unknown: "Not yet verified",
};

async function getPlant(slug: string) {
  const plant = await sanityFetch<PlantDetail | null>(plantDetailQuery, { slug }, [tags.plant]);
  if (!plant) notFound();
  return plant;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const plant = await sanityFetch<PlantDetail | null>(plantDetailQuery, { slug }, [tags.plant]);
  if (!plant) return buildMetadata({ title: "Plant not found", path: `/plants/${slug}`, noIndex: true });
  return buildMetadata({
    title: plant.seo?.metaTitle ?? `${plant.title} (${plant.scientificName})`,
    description: plant.seo?.metaDescription ?? plant.summary,
    path: `/plants/${slug}`,
    noIndex: plant.seo?.noIndex ?? false,
    canonicalUrl: plant.seo?.canonicalUrl,
    image: imageUrl(plant.mainImage?.image, 1200, 630),
  });
}

export default async function PlantPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const plant = await getPlant(slug);
  const temp =
    plant.temperature?.minC != null && plant.temperature?.maxC != null
      ? `${plant.temperature.minC}–${plant.temperature.maxC} °C`
      : "Not yet verified";
  const hasPhoto = Boolean(plant.mainImage?.image?.asset?._ref);
  const shownConfidence = effectiveEditorialConfidence(
    plant.editorialConfidence,
    plant.sources,
    plant.toxicitySourceUrl ? [plant.toxicitySourceUrl] : [],
  );
  const schema = {
    "@context": "https://schema.org",
    "@type": "Taxon",
    name: plant.title,
    alternateName: [plant.scientificName, ...(plant.commonNames ?? [])],
    description: plant.summary,
    url: `${siteUrl}/plants/${slug}`,
    ...(plant.family ? { parentTaxon: { "@type": "Taxon", name: plant.family } } : {}),
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <div className="border-b border-line">
        <div className="container-page py-5">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Plant database", href: "/plants" },
              { label: plant.title },
            ]}
          />
        </div>
      </div>

      <div className="container-page py-9 md:py-12">
        <div className="grid gap-9 lg:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)] lg:gap-14">
          <div>
            {hasPhoto ? (
              <>
                <div className="relative aspect-[4/5] w-full max-w-[30rem] overflow-hidden bg-sunken">
                  <SanityImage
                    image={plant.mainImage}
                    fallbackSeed={slug}
                    alt={plant.mainImage?.alt ?? `${plant.title} (${plant.scientificName})`}
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    priority
                  />
                </div>
                <ImageCredit image={plant.mainImage} className="max-w-[30rem]" />
              </>
            ) : (
              <div className="flex aspect-[4/5] w-full max-w-[30rem] flex-col justify-center border border-dashed border-line-strong bg-sunken/50 p-6">
                <p className="font-sans text-[15px] font-semibold text-ink">No verified photograph yet</p>
                <p className="mt-2 max-w-[32ch] font-serif text-[15px] leading-relaxed text-muted">
                  This record is built from written sources and measured fields. A specimen photograph has not been
                  attached.
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-col justify-center">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="forest">{plantGroupLabel(plant.plantGroup)}</Badge>
              <Badge tone="neutral">{difficultyLabel(plant.difficulty)}</Badge>
              <ConfidenceBadge
                value={plant.editorialConfidence}
                sources={plant.sources}
                extraUrls={plant.toxicitySourceUrl ? [plant.toxicitySourceUrl] : []}
              />
            </div>
            <h1 className="mt-4 font-sans text-[2.5rem] font-semibold leading-[1] tracking-[-0.035em] text-ink md:text-[3.4rem]">
              {plant.title}
            </h1>
            <p className="mt-2 font-serif text-[1.35rem] italic leading-snug text-muted">{plant.scientificName}</p>
            {plant.commonNames && plant.commonNames.length > 0 ? (
              <p className="mt-1 font-sans text-[13px] text-muted">Also called {plant.commonNames.join(", ")}.</p>
            ) : null}
            <p className="mt-5 max-w-[58ch] font-serif text-[1.0625rem] leading-relaxed text-ink/90">{plant.summary}</p>

            <dl className="mt-7 grid grid-cols-2 border-y border-line sm:grid-cols-4">
              {[
                ["Light", plant.lightLevel ? humanLevel(plant.lightLevel) : "Unverified"],
                ["Humidity", plant.humidity ? humanLevel(plant.humidity) : "Unverified"],
                ["Temperature", temp],
                ["Difficulty", difficultyLabel(plant.difficulty)],
              ].map(([label, value], index) => (
                <div
                  key={label}
                  className={`px-0 py-3.5 sm:px-4 ${index === 0 ? "sm:pl-0" : "sm:border-l sm:border-line"} ${index === 2 ? "max-sm:border-t max-sm:border-line max-sm:pt-4" : ""} ${index === 3 ? "max-sm:border-t max-sm:border-line max-sm:pl-4 max-sm:pt-4" : ""}`}
                >
                  <dt className="font-sans text-[12px] text-muted">{label}</dt>
                  <dd className="mt-1 font-sans text-[15px] font-semibold leading-snug text-ink">{value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href={`/scapes/planner?plant=${encodeURIComponent(slug)}`}>
                Plan this plant in a scape
              </ButtonLink>
              <ButtonLink
                href={`/tools/plant-compatibility?plants=${encodeURIComponent(plant._id)}`}
                variant="secondary"
              >
                Check compatibility
              </ButtonLink>
            </div>

            <SpecimenLabel
              className="mt-7"
              items={[
                { label: "Family", value: plant.family ?? "Not recorded" },
                { label: "Origin", value: plant.origin ?? "Not recorded" },
                { label: "Habit", value: plant.growthHabit ?? "Not recorded" },
                {
                  label: "Mature size",
                  value:
                    plant.matureSize?.heightCm || plant.matureSize?.spreadCm
                      ? `${plant.matureSize?.heightCm ?? "?"} × ${plant.matureSize?.spreadCm ?? "?"} cm`
                      : "Not recorded",
                },
                {
                  label: "Pet safety",
                  value: TOXICITY_LABEL[plant.toxicity ?? "unknown"] ?? "Not yet verified",
                },
                ...(plant.dormancy?.needed
                  ? [
                      {
                        label: "Dormancy",
                        value:
                          [plant.dormancy.months, plant.dormancy.tempC ? `${plant.dormancy.tempC} °C` : null]
                            .filter(Boolean)
                            .join(", ") || "Required",
                      },
                    ]
                  : []),
                ...(plant.lastReviewedAt
                  ? [{ label: "Last reviewed", value: formatDate(plant.lastReviewedAt) }]
                  : []),
              ]}
            />

            {plant.toxicity === "toxic" || plant.toxicity === "irritant" ? (
              <div className="mt-5 border-l-2 border-danger bg-danger/5 px-4 py-3 font-serif text-[15px] leading-relaxed text-ink">
                <p className="font-sans text-[13px] font-semibold text-danger">Handle with care</p>
                <p className="mt-1">{plant.toxicityNotes ?? plant.petSafety}</p>
                {plant.toxicitySourceUrl ? (
                  <a
                    href={plant.toxicitySourceUrl}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="link-underline mt-2 inline-block font-sans text-[13px]"
                  >
                    Toxicity source
                  </a>
                ) : null}
              </div>
            ) : plant.petSafety || plant.toxicitySourceUrl ? (
              <p className="mt-3 font-sans text-[12px] leading-relaxed text-muted">
                {plant.petSafety || "Not yet verified"}.
                {plant.toxicitySourceUrl ? (
                  <>
                    {" "}
                    <a
                      href={plant.toxicitySourceUrl}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="link-underline text-ink"
                    >
                      ASPCA species record
                    </a>
                  </>
                ) : null}
              </p>
            ) : null}
          </div>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-14">
          <div className="min-w-0">
            <FieldNote title="Field note">
              {plant.airflow
                ? `Airflow: ${humanLevel(plant.airflow)}. `
                : "Airflow has not been verified for this record. "}
              {shownConfidence
                ? `Evidence label shown: ${shownConfidence.label}. ${shownConfidence.downgraded ? "The confidence is shown conservatively until claim-specific sources are attached. " : ""}`
                : "Editorial confidence is still under review. "}
            </FieldNote>

            {plant.body ? <PortableText value={plant.body} /> : null}

            <section aria-labelledby="care-heading" className="mt-12">
              <h2 id="care-heading" className="font-sans text-[1.65rem] font-semibold text-ink">
                Care notes
              </h2>
              <p className="mt-1 max-w-[60ch] font-serif text-[15px] text-muted">
                Environmental values are shown once above. These notes cover what the numbers do not.
              </p>
              <div className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2">
                <DetailFact label="Light notes" text={plant.lightNotes} fallback="No additional light note." />
                <DetailFact label="Humidity notes" text={plant.humidityNotes} fallback="No additional humidity note." />
                <DetailFact label="Moisture" text={plant.moisturePreference} fallback="Not yet verified." />
                <DetailFact label="Substrate" text={plant.substratePreference} fallback="Not yet verified." />
              </div>
            </section>

            <section aria-labelledby="suitability-heading" className="mt-12">
              <h2 id="suitability-heading" className="font-sans text-[1.65rem] font-semibold text-ink">
                Where it fits
              </h2>
              <div className="mt-4 grid divide-y divide-line border-y border-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                {[
                  ["Terrarium", plant.suitability?.terrarium],
                  ["Paludarium", plant.suitability?.paludarium],
                  ["Bioactive vivarium", plant.suitability?.bioactiveVivarium],
                ].map(([label, value]) => (
                  <div key={label} className="px-0 py-3.5 sm:px-4 sm:first:pl-0 sm:last:pr-0">
                    <p className="font-sans text-[12px] text-muted">{label}</p>
                    <p className="mt-1 font-sans text-[16px] font-semibold text-ink">
                      {humanLevel(String(value ?? "unknown"))}
                    </p>
                  </div>
                ))}
              </div>
              {plant.suitability?.notes ? (
                <p className="mt-3 font-serif text-[15px] leading-relaxed text-muted">{plant.suitability.notes}</p>
              ) : null}
            </section>

            {plant.incompatibleConditions && plant.incompatibleConditions.length > 0 ? (
              <section aria-labelledby="avoid-heading" className="mt-12">
                <h2 id="avoid-heading" className="font-sans text-[1.65rem] font-semibold text-ink">
                  Conditions to avoid
                </h2>
                <ul className="mt-3 space-y-2 border-t border-line pt-3">
                  {plant.incompatibleConditions.map((condition) => (
                    <li key={condition} className="flex gap-2.5 font-serif text-[16px] text-ink/90">
                      <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 bg-warm" />
                      {condition}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {plant.commonProblems && plant.commonProblems.length > 0 ? (
              <section aria-labelledby="problems-heading" className="mt-12">
                <h2 id="problems-heading" className="font-sans text-[1.65rem] font-semibold text-ink">
                  Common problems
                </h2>
                <ul className="mt-4 divide-y divide-line border-y border-line">
                  {plant.commonProblems.map((problem) => (
                    <li key={problem._id}>
                      <Link
                        href={`/problems/${problem.slug.current}`}
                        className="group flex items-start justify-between gap-4 py-3"
                      >
                        <span className="min-w-0">
                          <span className="block font-sans text-[15px] font-medium text-ink group-hover:text-leaf">
                            {problem.title}
                          </span>
                          <span className="mt-0.5 line-clamp-2 block font-serif text-[14px] text-muted">
                            {problem.summary}
                          </span>
                        </span>
                        <span className="shrink-0 pt-0.5 font-sans text-[12px] text-muted group-hover:text-ink">
                          Open
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <SourceList sources={plant.sources} />
          </div>

          <aside className="space-y-7 lg:sticky lg:top-24 lg:self-start">
            <dl className="divide-y divide-line border-y border-line py-1">
              <MetaItem label="Propagation" value={plant.propagation ?? "Not recorded"} />
              <MetaItem label="Growth rate" value={humanLevel(plant.growthRate)} />
              <MetaItem label="Airflow" value={humanLevel(plant.airflow)} />
            </dl>

            {plant.careGuides && plant.careGuides.length > 0 ? (
              <div>
                <p className="font-sans text-[13px] font-semibold text-ink">Care guides</p>
                <ul className="mt-2 space-y-2">
                  {plant.careGuides.map((guide) => (
                    <li key={guide._id}>
                      <Link href={`/guides/${guide.slug.current}`} className="link-underline font-serif text-[15px] text-ink">
                        {guide.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="border-l-2 border-moss pl-4 font-serif text-[14px] leading-relaxed text-ink/85">
              <p className="font-sans text-[13px] font-semibold text-ink">A note on certainty</p>
              <p className="mt-1">
                Care fields are not interchangeable between cultivars or regions. Use this record as a starting point
                and observe the plant in your own container.
              </p>
              <Link
                href="/editorial-policy"
                className="mt-2 inline-block font-sans text-[13px] text-ink underline decoration-line-strong underline-offset-4 hover:text-leaf"
              >
                How confidence is assigned
              </Link>
            </div>
          </aside>
        </div>

        {plant.compatiblePlants && plant.compatiblePlants.length > 0 ? (
          <section aria-labelledby="compatible-heading" className="mt-14 border-t border-line pt-9">
            <h2 id="compatible-heading" className="font-sans text-[1.65rem] font-semibold text-ink">
              Plants with similar needs
            </h2>
            <p className="mt-1 max-w-[62ch] font-serif text-[15px] text-muted">
              Compatibility here means broadly similar light, moisture and airflow — not a guarantee.
            </p>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {plant.compatiblePlants.map((compatible) => (
                <PlantCardItem key={compatible._id} plant={compatible} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </article>
  );
}

export async function generateStaticParams() {
  const slugs = await sanityFetch<string[]>(slugsByTypeQuery, { type: "plant" }, [tags.plant]);
  return slugs.map((slug) => ({ slug }));
}
