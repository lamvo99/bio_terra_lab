import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GuideCardItem } from "@/components/cards";
import { SanityImage } from "@/components/content/sanity-image";
import { ImageCredit } from "@/components/content/image-credit";import { PortableText } from "@/components/content/portable-text";
import { SourceList } from "@/components/content/article-parts";
import { Breadcrumbs } from "@/components/ui/navigation";
import { Badge, ConfidenceBadge } from "@/components/ui/primitives";
import { DetailFact } from "@/components/ui/detail";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { scapeDetailQuery } from "@/sanity/lib/queries";
import { slugsByTypeQuery } from "@/sanity/lib/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import { humanLevel } from "@/lib/utils";
import type { ScapeDetail } from "@/types/content";

async function getScape(slug: string) {
  const scape = await sanityFetch<ScapeDetail | null>(scapeDetailQuery, { slug }, [tags.scape]);
  if (!scape) notFound();
  return scape;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const scape = await sanityFetch<ScapeDetail | null>(scapeDetailQuery, { slug }, [tags.scape]);
  if (!scape) return buildMetadata({ title: "Scape not found", path: `/scapes/${slug}`, noIndex: true });
  return buildMetadata({
    title: scape.seo?.metaTitle ?? scape.title,
    description: scape.seo?.metaDescription ?? scape.summary,
    path: `/scapes/${slug}`,
    noIndex: scape.seo?.noIndex ?? false,
  });
}

export default async function ScapePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const scape = await getScape(slug);
  const cost = scape.costEstimate;

  return (
    <article>
      <div className="container-page py-8">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Inspiration", href: "/scapes" },
            { label: scape.title },
          ]}
        />
      </div>

      <div className="container-page grid gap-8 pb-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
        <div className="relative overflow-hidden rounded-md border border-border">
          {scape.mainImage?.image?.asset?._ref ? (
            <>
              <div className="aspect-[4/3]">
                <SanityImage
                  image={scape.mainImage}
                  fallbackSeed={slug}
                  alt={`${scape.title} scape photograph`}
                  sizes="(max-width: 1024px) 100vw, 55vw"
                  priority
                />
              </div>
              <ImageCredit image={scape.mainImage} className="mt-2 px-1" align="right" />
            </>
          ) : (
            <div className="flex min-h-[22rem] flex-col justify-between bg-deep-forest p-6 text-cream lg:min-h-[28rem]">
              <p className="text-[0.5625rem] font-semibold uppercase tracking-[0.18em] text-cream/55">
                Build plan · no verified photograph
              </p>
              <div>
                <p className="font-display text-[2.4rem] leading-[1.05] text-white">{scape.title}</p>
                <p className="mt-2 text-[0.8125rem] text-cream/65">{scape.containerType}</p>
              </div>
              <dl className="grid grid-cols-2 gap-4 border-t border-cream/15 pt-4 text-[0.75rem]">
                <div>
                  <dt className="text-[0.5625rem] uppercase tracking-[0.14em] text-cream/50">Ecosystem</dt>
                  <dd className="mt-1 text-cream/85">{scape.ecosystemType?.title ?? "—"}</dd>
                </div>
                <div>
                  <dt className="text-[0.5625rem] uppercase tracking-[0.14em] text-cream/50">Dimensions</dt>
                  <dd className="mt-1 text-cream/85">
                    {scape.dimensions
                      ? `${scape.dimensions.width} × ${scape.dimensions.length} × ${scape.dimensions.height} ${scape.dimensions.unit}`
                      : "—"}
                  </dd>
                </div>
              </dl>
            </div>
          )}
        </div>
        <div className="flex flex-col justify-center">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="forest">{scape.ecosystemType?.title ?? "Scape"}</Badge>
            {scape.buildDifficulty ? <Badge tone="neutral">{humanLevel(scape.buildDifficulty)} build</Badge> : null}
            <ConfidenceBadge value={scape.editorialConfidence} />
          </div>
          <h1 className="mt-3 text-4xl leading-[1.03] md:text-[3.2rem]">{scape.title}</h1>
          <p className="mt-4 text-[1.0625rem] leading-relaxed text-charcoal/85">{scape.summary}</p>

          <dl className="mt-7 grid grid-cols-2 gap-4 border-t border-border pt-5 text-sm">
            <div>
              <dt className="text-[0.625rem] uppercase tracking-[0.12em] text-muted">Container</dt>
              <dd className="mt-1">{scape.containerType ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-[0.625rem] uppercase tracking-[0.12em] text-muted">Dimensions</dt>
              <dd className="mt-1">
                {scape.dimensions
                  ? `${scape.dimensions.width} × ${scape.dimensions.length} × ${scape.dimensions.height} ${scape.dimensions.unit}`
                  : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-[0.625rem] uppercase tracking-[0.12em] text-muted">Build time</dt>
              <dd className="mt-1">{scape.setupTimeHours ? `~${scape.setupTimeHours} hours` : "—"}</dd>
            </div>
            <div>
              <dt className="text-[0.625rem] uppercase tracking-[0.12em] text-muted">Estimate</dt>
              <dd className="mt-1">
                {cost?.min != null && cost?.max != null
                  ? `${cost.currency ?? "USD"} ${cost.min}–${cost.max}`
                  : "Not published"}
              </dd>
            </div>
          </dl>
          {scape.attribution ? <p className="mt-4 text-[0.75rem] text-muted">Design: {scape.attribution}</p> : null}
        </div>
      </div>

      <div className="container-page grid gap-10 pb-14 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-14">
        <div>
          {scape.body ? <PortableText value={scape.body} /> : null}

          <section aria-labelledby="planting" className="mt-12">
            <h2 id="planting" className="font-display text-2xl text-deep-forest">
              Planting plan
            </h2>
            <div className="mt-4 overflow-hidden rounded-md border border-border">
              <table className="w-full text-[0.875rem]">
                <thead className="bg-cream text-left">
                  <tr>
                    <th scope="col" className="px-4 py-2.5 font-medium">Plant</th>
                    <th scope="col" className="px-4 py-2.5 font-medium">Qty</th>
                    <th scope="col" className="px-4 py-2.5 font-medium">Role</th>
                  </tr>
                </thead>
                <tbody>
                  {(scape.plantList ?? []).map((item, index) =>
                    item.plant ? (
                      <tr key={`${item.plant._id}-${index}`} className="border-t border-border">
                        <td className="px-4 py-3">
                          <Link href={`/plants/${item.plant.slug.current}`} className="text-charcoal hover:text-forest">
                            {item.plant.title}
                          </Link>
                          <span className="mt-0.5 block text-[0.75rem] italic text-muted">{item.plant.scientificName}</span>
                        </td>
                        <td className="px-4 py-3 text-muted">{item.quantity ?? "—"}</td>
                        <td className="px-4 py-3 text-muted">{item.role ?? "—"}</td>
                      </tr>
                    ) : null,
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {scape.buildSteps && scape.buildSteps.length > 0 ? (
            <section aria-labelledby="steps" className="mt-12">
              <h2 id="steps" className="font-display text-2xl text-deep-forest">
                Build sequence
              </h2>
              <ol className="mt-5 space-y-4">
                {scape.buildSteps.map((step, index) => (
                  <li key={step.title} className="flex gap-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-forest/20 bg-forest/5 font-display text-sm text-forest">
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-[0.9375rem] font-medium text-charcoal">{step.title}</p>
                      <p className="mt-0.5 text-[0.875rem] leading-relaxed text-muted">{step.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          <SourceList sources={scape.sources} />

          {scape.gallery && scape.gallery.filter((image) => image.image?.asset).length > 0 ? (
            <section aria-labelledby="gallery" className="mt-12 border-t border-border pt-8">
              <p className="eyebrow">Gallery</p>
              <h2 id="gallery" className="mt-3 font-display text-3xl text-forest">
                Further views
              </h2>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                {scape.gallery
                  .filter((image) => image.image?.asset)
                  .map((image) => (
                    <figure key={image.image?.asset?._ref ?? image.alt ?? "gallery"}>
                      <div className="relative aspect-[4/3] overflow-hidden border border-border bg-mist">
                        <SanityImage
                          image={image}
                          alt={image.alt ?? scape.title}
                          sizes="(max-width: 768px) 100vw, 45vw"
                        />
                      </div>
                      <ImageCredit image={image} />
                    </figure>
                  ))}
              </div>
            </section>
          ) : null}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          {scape.substrateRecipe ? (
            <div className="rounded-md border border-border bg-paper p-4">
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">Substrate</p>
              <Link
                href={`/substrates/${scape.substrateRecipe.slug.current}`}
                className="mt-1 block text-[0.9375rem] text-charcoal hover:text-forest"
              >
                {scape.substrateRecipe.title} →
              </Link>
            </div>
          ) : null}

          <div className="space-y-4">
            <DetailFact label="Lighting" text={scape.lighting} />
            <DetailFact label="Humidity" text={scape.humidity} />
            <DetailFact label="Watering" text={scape.watering} />
            <DetailFact label="Maintenance" text={scape.maintenanceProfile} />
            <DetailFact label="Hardscape" text={scape.hardscape} />
          </div>

          {scape.materials && scape.materials.length > 0 ? (
            <div className="rounded-md border border-border bg-paper p-4">
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">Materials</p>
              <ul className="mt-2 space-y-1">
                {scape.materials.map((material) => (
                  <li key={material._id}>
                    <Link href={`/materials/${material.slug.current}`} className="link-underline text-[0.8125rem] text-charcoal">
                      {material.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {cost ? (
            <div className="rounded-md border border-border bg-mist/50 p-4 text-[0.75rem] leading-relaxed text-muted">
              <p className="font-medium text-charcoal">Cost estimate</p>
              <p className="mt-1">
                {cost.currency ?? "USD"} {cost.min ?? "?"}–{cost.max ?? "?"} · {cost.region ?? "region not stated"}
              </p>
              {cost.note ? <p className="mt-1">{cost.note}</p> : null}
            </div>
          ) : null}

          <Link
            href="/scapes/planner"
            className="block rounded-md border border-forest/20 bg-forest/[0.04] p-4 text-sm text-forest"
          >
            Plan a variation of this build →
          </Link>
        </aside>
      </div>

      {scape.relatedGuides && scape.relatedGuides.length > 0 ? (
        <section className="border-t border-border bg-mist/40">
          <div className="container-page py-14">
            <h2 className="font-display text-2xl text-deep-forest">Related guides</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {scape.relatedGuides.map((guide) => (
                <GuideCardItem key={guide._id} guide={guide} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
      <div className="h-12" />
    </article>
  );
}

export async function generateStaticParams() {
  const slugs = await sanityFetch<string[]>(slugsByTypeQuery, { type: "scape" }, [tags.scape]);
  return slugs.map((slug) => ({ slug }));
}
