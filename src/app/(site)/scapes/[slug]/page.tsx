import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GuideCardItem } from "@/components/cards";
import { SanityImage } from "@/components/content/sanity-image";
import { ImageCredit } from "@/components/content/image-credit";
import { PortableText } from "@/components/content/portable-text";
import { SourceList } from "@/components/content/article-parts";
import { Breadcrumbs } from "@/components/ui/navigation";
import { Badge, ButtonLink, ConfidenceBadge } from "@/components/ui/primitives";
import { DetailFact } from "@/components/ui/detail";
import { StrataSection } from "@/components/ui/lab";
import { buildScapeLayers, difficultyLabel } from "@/lib/content/labels";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { scapeDetailQuery } from "@/sanity/lib/queries";
import { slugsByTypeQuery } from "@/sanity/lib/queries";
import { buildMetadata } from "@/lib/seo/metadata";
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
  const layers = buildScapeLayers(scape.substrateRecipe, scape.dimensions?.height ?? 30, scape.layers);

  return (
    <article>
      <div className="border-b border-line">
        <div className="container-page py-5">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Inspiration", href: "/scapes" },
              { label: scape.title },
            ]}
          />
        </div>
      </div>

      <div className="container-page grid gap-8 pb-10 pt-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
        <div className="relative overflow-hidden border border-line lg:self-start">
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
            <StrataSection
              layers={layers}
              title="Annotated substrate cross-section"
              caption={`Derived from ${scape.substrateRecipe?.title ?? "the build dimensions"}. Depth is scaled to the container; open the substrate recipe for the full mix.`}
            />
          )}
        </div>
        <div className="flex flex-col justify-center">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="forest">{scape.ecosystemType?.title ?? "Scape"}</Badge>
            <Badge tone="earth">Design plan, not built by us</Badge>
            {scape.buildDifficulty ? <Badge tone="neutral">{difficultyLabel(scape.buildDifficulty)} difficulty</Badge> : null}
            <ConfidenceBadge value={scape.editorialConfidence} sources={scape.sources} />
          </div>
          <h1 className="mt-3 font-sans text-[2.4rem] font-semibold leading-[1.03] tracking-[-0.03em] text-ink md:text-[3.1rem]">
            {scape.title}
          </h1>
          <p className="mt-4 max-w-[58ch] font-serif text-[1.0625rem] leading-relaxed text-ink/90">{scape.summary}</p>
          <p className="mt-2 text-[0.75rem] leading-relaxed text-muted">
            This is a design plan and planning specification, not documentation of a build we completed or tested.
          </p>

          <dl className="mt-7 grid grid-cols-2 gap-4 border-t border-line pt-5 font-sans text-[13px]">
            <div>
              <dt className="text-[12px] text-muted">Container</dt>
              <dd className="mt-1 text-ink">{scape.containerType ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-[12px] text-muted">Dimensions</dt>
              <dd className="mt-1 tabular-nums text-ink">
                {scape.dimensions
                  ? `${scape.dimensions.width} × ${scape.dimensions.length} × ${scape.dimensions.height} ${scape.dimensions.unit}`
                  : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-muted">Est. build time</dt>
              <dd className="mt-1 text-ink">{scape.setupTimeHours ? `~${scape.setupTimeHours} hours (estimate)` : "—"}</dd>
            </div>
            <div>
              <dt className="text-[12px] text-muted">Estimate</dt>
              <dd className="mt-1 text-ink">
                {cost?.min != null && cost?.max != null
                  ? `${cost.currency ?? "USD"} ${cost.min}–${cost.max}`
                  : "Not published"}
              </dd>
            </div>
          </dl>
          {scape.attribution ? <p className="mt-4 text-[0.75rem] text-muted">Design: {scape.attribution}</p> : null}
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href={`/scapes/planner?scape=${encodeURIComponent(slug)}`}>Plan this scape</ButtonLink>
            <ButtonLink href="/scapes" variant="secondary">
              Back to the library
            </ButtonLink>
          </div>
        </div>
      </div>

      <div className="container-page grid gap-10 pb-14 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-14">
        <div>
          {scape.body ? <PortableText value={scape.body} /> : null}

          <section aria-labelledby="planting" className="mt-12">
            <h2 id="planting" className="font-display text-2xl text-ink">
              Planting plan
            </h2>
            <div className="mt-4 overflow-hidden rounded-md border border-line">
              <table className="w-full text-[0.875rem]">
                <thead className="bg-page text-left">
                  <tr>
                    <th scope="col" className="px-4 py-2.5 font-medium">Plant</th>
                    <th scope="col" className="px-4 py-2.5 font-medium">Qty</th>
                    <th scope="col" className="px-4 py-2.5 font-medium">Role</th>
                  </tr>
                </thead>
                <tbody>
                  {(scape.plantList ?? []).map((item, index) =>
                    item.plant ? (
                      <tr key={`${item.plant._id}-${index}`} className="border-t border-line">
                        <td className="px-4 py-3">
                          <Link href={`/plants/${item.plant.slug.current}`} className="text-ink hover:text-ink">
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
              <h2 id="steps" className="font-display text-2xl text-ink">
                Planned build sequence
              </h2>
              <ol className="mt-5 space-y-4">
                {scape.buildSteps.map((step, index) => (
                  <li key={step.title} className="flex gap-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-brand/20 bg-brand/5 font-display text-sm text-ink">
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-[0.9375rem] font-medium text-ink">{step.title}</p>
                      <p className="mt-0.5 text-[0.875rem] leading-relaxed text-muted">{step.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          <SourceList sources={scape.sources} />

          {scape.gallery && scape.gallery.filter((image) => image.image?.asset).length > 0 ? (
            <section aria-labelledby="gallery" className="mt-12 border-t border-line pt-8">
              <p className="eyebrow">Gallery</p>
              <h2 id="gallery" className="mt-3 font-display text-3xl text-ink">
                Further views
              </h2>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                {scape.gallery
                  .filter((image) => image.image?.asset)
                  .map((image) => (
                    <figure key={image.image?.asset?._ref ?? image.alt ?? "gallery"}>
                      <div className="relative aspect-[4/3] overflow-hidden border border-line bg-sunken">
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

        <aside className="space-y-5 lg:sticky lg:top-20 lg:self-start">
          {scape.substrateRecipe ? (
            <div className="border-t border-line pt-3">
              <p className="font-sans text-[12px] font-semibold text-ink">Substrate</p>
              <Link
                href={`/substrates/${scape.substrateRecipe.slug.current}`}
                className="link-underline mt-1 block font-serif text-[15px] text-ink"
              >
                {scape.substrateRecipe.title}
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
            <div className="border-t border-line pt-3">
              <p className="font-sans text-[12px] font-semibold text-ink">Materials</p>
              <ul className="mt-1.5 space-y-1">
                {scape.materials.map((material) => (
                  <li key={material._id}>
                    <Link href={`/materials/${material.slug.current}`} className="link-underline font-serif text-[15px] text-ink">
                      {material.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {cost ? (
            <div className="border-t border-line pt-3 font-serif text-[13px] leading-relaxed text-muted">
              <p className="font-sans text-[12px] font-semibold text-ink">Cost estimate</p>
              <p className="mt-1">
                {cost.currency ?? "USD"} {cost.min ?? "?"}–{cost.max ?? "?"}, {cost.region ?? "region not stated"}
              </p>
              {cost.note ? <p className="mt-1">{cost.note}</p> : null}
            </div>
          ) : null}

          <Link
            href="/scapes/planner"
            className="inline-block border-b border-moss pb-0.5 font-sans text-[13px] font-medium text-ink hover:text-leaf"
          >
            Plan a variation of this design
          </Link>
        </aside>
      </div>

      {scape.relatedGuides && scape.relatedGuides.length > 0 ? (
        <section className="border-t border-line">
          <div className="container-page py-12">
            <h2 className="font-sans text-[1.65rem] font-semibold text-ink">Related guides</h2>
            <div className="mt-4 divide-y divide-line border-y border-line">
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
