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
import { Badge, ConfidenceBadge, MetaItem } from "@/components/ui/primitives";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { plantDetailQuery } from "@/sanity/lib/queries";
import { slugsByTypeQuery } from "@/sanity/lib/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import { formatDate, humanLevel, titleCase } from "@/lib/utils";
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

  return (
    <article>
      <div className="border-b border-border bg-mist/40">
        <div className="container-page py-7">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Plant database", href: "/plants" },
              { label: plant.title },
            ]}
          />
        </div>
      </div>

      <div className="container-page py-10 md:py-14">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="forest">{plant.plantGroup.replace("-", " ")}</Badge>
              <Badge tone="neutral">{humanLevel(plant.difficulty)}</Badge>
              <ConfidenceBadge value={plant.editorialConfidence} />
            </div>
            <h1 className="mt-4 text-4xl leading-[1.03] md:text-[3.4rem]">{plant.title}</h1>
            <p className="mt-2 font-display text-xl italic text-forest/80">{plant.scientificName}</p>
            {plant.commonNames && plant.commonNames.length > 0 ? (
              <p className="mt-1 text-sm text-muted">Also called {plant.commonNames.join(", ")}.</p>
            ) : null}
            <p className="mt-5 max-w-2xl text-[1.0625rem] leading-relaxed text-charcoal/85">{plant.summary}</p>

            <div className="mt-8 overflow-hidden rounded-md border border-border bg-paper">
              {hasPhoto ? (
                <div className="aspect-[4/3]">
                  <SanityImage
                    image={plant.mainImage}
                    fallbackSeed={slug}
                    alt={plant.mainImage?.alt ?? `${plant.title} photograph`}
                    sizes="(max-width: 1024px) 100vw, 60vw"
                    priority
                  />
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 text-[0.6875rem] text-muted">
                  <span className="uppercase tracking-[0.14em]">No verified photograph</span>
                  <span>Species record continues below</span>
                </div>
              )}
              <div
                className={`flex flex-wrap items-center justify-between gap-2 bg-paper px-4 py-3 text-[0.75rem] text-muted ${
                  hasPhoto ? "border-t border-border" : ""
                }`}
              >
                <span>
                  {plant.lightLevel ? `${humanLevel(plant.lightLevel)} light` : "Light not yet verified"} ·{" "}
                  {plant.humidity ? `${humanLevel(plant.humidity)} humidity` : "Humidity not yet verified"}
                </span>
                <span>{plant.family ? `Family: ${plant.family}` : ""}</span>
              </div>
            </div>
            {hasPhoto ? (
              <ImageCredit image={plant.mainImage} className="pr-1" align="right" />
            ) : null}
          </div>

          <aside aria-label="Key facts" className="lg:pt-2">
            <div className="rounded-md border border-border bg-paper p-5">
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">At a glance</p>
              <dl className="mt-4 space-y-4">
                <MetaItem label="Difficulty" value={humanLevel(plant.difficulty)} />
                <MetaItem label="Light" value={humanLevel(plant.lightLevel)} />
                <MetaItem label="Humidity" value={humanLevel(plant.humidity)} />
                <MetaItem label="Temperature" value={temp} />
                <MetaItem label="Airflow" value={humanLevel(plant.airflow)} />
                <MetaItem label="Growth rate" value={humanLevel(plant.growthRate)} />
                <MetaItem
                  label="Mature size"
                  value={
                    plant.matureSize?.heightCm || plant.matureSize?.spreadCm
                      ? `${plant.matureSize?.heightCm ?? "?"} cm high · ${plant.matureSize?.spreadCm ?? "?"} cm spread`
                      : "Not yet verified"
                  }
                />
                <MetaItem label="Pet safety" value={TOXICITY_LABEL[plant.toxicity ?? "unknown"] ?? "Not yet verified"} />
              </dl>
              {plant.lastReviewedAt ? (
                <p className="mt-5 border-t border-border pt-3 text-[0.6875rem] text-muted">
                  Last reviewed {formatDate(plant.lastReviewedAt)}
                </p>
              ) : null}
            </div>

            {plant.toxicity === "toxic" || plant.toxicity === "irritant" ? (
              <div className="mt-4 rounded-md border border-[#e7c4bb] bg-[#f9eae6] px-4 py-3 text-[0.8125rem] leading-relaxed text-[#7c3022]">
                <p className="font-medium">Handle with care</p>
                <p className="mt-1">{plant.toxicityNotes ?? plant.petSafety}</p>
              </div>
            ) : null}
          </aside>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-14">
          <div>
            {plant.body ? <PortableText value={plant.body} /> : null}

            <section aria-labelledby="care-heading" className="mt-12">
              <h2 id="care-heading" className="font-display text-2xl text-deep-forest">
                Care requirements
              </h2>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <DetailFact
                  label="Light"
                  text={[humanLevel(plant.lightLevel), plant.lightNotes].filter(Boolean).join(" · ")}
                />
                <DetailFact
                  label="Humidity"
                  text={[humanLevel(plant.humidity), plant.humidityNotes].filter(Boolean).join(" · ")}
                />
                <DetailFact label="Moisture" text={plant.moisturePreference} fallback="Not yet verified." />
                <DetailFact label="Substrate" text={plant.substratePreference} fallback="Not yet verified." />
              </div>
            </section>

            <section aria-labelledby="suitability-heading" className="mt-12">
              <h2 id="suitability-heading" className="font-display text-2xl text-deep-forest">
                Where it fits
              </h2>
              <div className="mt-4 overflow-hidden rounded-md border border-border">
                <table className="w-full text-[0.875rem]">
                  <thead className="bg-cream text-left">
                    <tr>
                      <th scope="col" className="px-4 py-2.5 font-medium">Ecosystem</th>
                      <th scope="col" className="px-4 py-2.5 font-medium">Suitability</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ["Terrarium", plant.suitability?.terrarium],
                      ["Paludarium", plant.suitability?.paludarium],
                      ["Bioactive vivarium", plant.suitability?.bioactiveVivarium],
                    ].map(([label, value]) => (
                      <tr key={label} className="border-t border-border">
                        <td className="px-4 py-2.5 text-charcoal">{label}</td>
                        <td className="px-4 py-2.5 text-muted">{humanLevel(String(value ?? "unknown"))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {plant.suitability?.notes ? (
                <p className="mt-3 text-[0.875rem] leading-relaxed text-muted">{plant.suitability.notes}</p>
              ) : null}
            </section>

            {plant.incompatibleConditions && plant.incompatibleConditions.length > 0 ? (
              <section aria-labelledby="avoid-heading" className="mt-12">
                <h2 id="avoid-heading" className="font-display text-2xl text-deep-forest">
                  Conditions to avoid
                </h2>
                <ul className="mt-3 space-y-1.5">
                  {plant.incompatibleConditions.map((condition) => (
                    <li key={condition} className="flex gap-2 text-[0.9375rem] text-charcoal/85">
                      <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 rounded-full bg-earth" />
                      {condition}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {plant.commonProblems && plant.commonProblems.length > 0 ? (
              <section aria-labelledby="problems-heading" className="mt-12">
                <h2 id="problems-heading" className="font-display text-2xl text-deep-forest">
                  Common problems
                </h2>
                <ul className="mt-4 divide-y divide-border border-y border-border">
                  {plant.commonProblems.map((problem) => (
                    <li key={problem._id}>
                      <Link
                        href={`/problems/${problem.slug.current}`}
                        className="group flex items-center justify-between gap-4 py-3"
                      >
                        <span>
                          <span className="block text-[0.9375rem] text-charcoal group-hover:text-forest">
                            {problem.title}
                          </span>
                          <span className="mt-0.5 line-clamp-1 block text-[0.8125rem] text-muted">
                            {problem.summary}
                          </span>
                        </span>
                        <span aria-hidden="true" className="text-muted">→</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <SourceList sources={plant.sources} />
          </div>

          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <dl className="space-y-4 rounded-md border border-border bg-mist/40 p-4">
              <MetaItem label="Group" value={titleCase(plant.plantGroup)} />
              <MetaItem label="Family" value={plant.family ?? "—"} />
              <MetaItem label="Origin" value={plant.origin ?? "—"} />
              <MetaItem label="Growth habit" value={plant.growthHabit ?? "—"} />
              <MetaItem label="Propagation" value={plant.propagation ?? "—"} />
            </dl>

            {plant.careGuides && plant.careGuides.length > 0 ? (
              <div>
                <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">Care guides</p>
                <ul className="mt-2 space-y-2">
                  {plant.careGuides.map((guide) => (
                    <li key={guide._id}>
                      <Link href={`/guides/${guide.slug.current}`} className="link-underline text-sm text-charcoal">
                        {guide.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="rounded-md border border-border bg-forest/[0.04] p-4 text-[0.8125rem] leading-relaxed text-charcoal/80">
              <p className="font-medium text-deep-forest">A note on certainty</p>
              <p className="mt-1">
                Care fields are not interchangeable between cultivars or regions. Use this record as a starting point
                and observe the plant in your own container.
              </p>
              <Link href="/editorial-policy" className="mt-2 inline-block text-forest underline underline-offset-4">
                How confidence is assigned
              </Link>
            </div>
          </aside>
        </div>

        {plant.compatiblePlants && plant.compatiblePlants.length > 0 ? (
          <section aria-labelledby="compatible-heading" className="mt-16 border-t border-border pt-10">
            <h2 id="compatible-heading" className="font-display text-2xl text-deep-forest">
              Plants with similar needs
            </h2>
            <p className="mt-1 text-sm text-muted">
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
