import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MaterialCardItem, SubstrateCardItem } from "@/components/cards";
import { SanityImage } from "@/components/content/sanity-image";
import { ImageCredit } from "@/components/content/image-credit";
import { SourceList } from "@/components/content/article-parts";
import { PortableText } from "@/components/content/portable-text";
import { Breadcrumbs } from "@/components/ui/navigation";
import { DetailFact } from "@/components/ui/detail";
import { Badge, ConfidenceBadge, FactGrid } from "@/components/ui/primitives";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { materialDetailQuery } from "@/sanity/lib/queries";
import { slugsByTypeQuery } from "@/sanity/lib/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import { formatDate, humanLevel, titleCase } from "@/lib/utils";
import type { MaterialDetail } from "@/types/content";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const material = await sanityFetch<MaterialDetail | null>(materialDetailQuery, { slug }, [tags.material]);
  if (!material) return buildMetadata({ title: "Material not found", path: `/materials/${slug}`, noIndex: true });
  return buildMetadata({
    title: material.seo?.metaTitle ?? material.title,
    description: material.seo?.metaDescription ?? material.summary,
    path: `/materials/${slug}`,
    noIndex: material.seo?.noIndex ?? false,
  });
}

export default async function MaterialPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const material = await sanityFetch<MaterialDetail | null>(materialDetailQuery, { slug }, [tags.material]);
  if (!material) notFound();

  return (
    <article className="container-page py-8 md:py-12">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Materials", href: "/materials" },
          { label: material.title },
        ]}
      />

      <div className="mt-7 grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-14">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="earth">{humanLevel(material.materialType)}</Badge>
            <ConfidenceBadge value={material.editorialConfidence} />
          </div>
          <h1 className="mt-3 text-4xl leading-[1.05] md:text-5xl">{material.title}</h1>
          <p className="mt-4 max-w-2xl text-[1.0625rem] leading-relaxed text-charcoal/85">{material.summary}</p>

          {material.mainImage?.image?.asset ? (
            <figure className="mt-8">
              <div className="relative aspect-[16/9] overflow-hidden border border-border bg-mist">
                <SanityImage
                  image={material.mainImage}
                  alt={material.mainImage.alt ?? material.title}
                  sizes="(max-width: 1024px) 100vw, 62vw"
                  priority
                />
              </div>
              <ImageCredit image={material.mainImage} align="right" />
            </figure>
          ) : null}

          {material.body ? (
            <div className="mt-8">
              <PortableText value={material.body} />
            </div>
          ) : null}

          {material.advantages?.length || material.limitations?.length ? (
            <div className="mt-10 grid gap-5 sm:grid-cols-2">
              <div className="rounded-md border border-border bg-mist/40 p-4">
                <h2 className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-forest">Advantages</h2>
                <ul className="mt-2 space-y-1.5">
                  {(material.advantages ?? []).map((item) => (
                    <li key={item} className="flex gap-2 text-[0.875rem] leading-relaxed text-charcoal/85">
                      <span aria-hidden="true" className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-moss" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-md border border-border bg-paper p-4">
                <h2 className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-earth">Limitations</h2>
                <ul className="mt-2 space-y-1.5">
                  {(material.limitations ?? []).map((item) => (
                    <li key={item} className="flex gap-2 text-[0.875rem] leading-relaxed text-charcoal/85">
                      <span aria-hidden="true" className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-earth" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : null}

          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            <DetailFact label="Safety" text={material.safety} />
            <DetailFact label="Preparation" text={material.preparation} />
          </div>

          {material.usedInSubstrates && material.usedInSubstrates.length > 0 ? (
            <section aria-labelledby="used-in" className="mt-12">
              <h2 id="used-in" className="font-display text-2xl text-deep-forest">
                Used in these recipes
              </h2>
              <ul className="mt-4 divide-y divide-border border-y border-border">
                {material.usedInSubstrates.map((recipe) => (
                  <li key={recipe._id}>
                    <Link
                      href={`/substrates/${recipe.slug.current}`}
                      className="flex items-center justify-between gap-4 py-3 text-[0.9375rem] text-charcoal hover:text-forest"
                    >
                      {recipe.title}
                      <span aria-hidden="true">→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <SourceList sources={material.sources} />
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-md border border-border bg-paper p-5">
            <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">Properties</p>
            <dl className="mt-4 space-y-4">
              <div>
                <dt className="text-[0.6875rem] uppercase tracking-[0.1em] text-muted">Water retention</dt>
                <dd className="mt-1 text-sm">{humanLevel(material.waterRetention)}</dd>
              </div>
              <div>
                <dt className="text-[0.6875rem] uppercase tracking-[0.1em] text-muted">Drainage</dt>
                <dd className="mt-1 text-sm">{humanLevel(material.drainage)}</dd>
              </div>
              <div>
                <dt className="text-[0.6875rem] uppercase tracking-[0.1em] text-muted">Aeration</dt>
                <dd className="mt-1 text-sm">{humanLevel(material.aeration)}</dd>
              </div>
            </dl>
            {material.lastReviewedAt ? (
              <p className="mt-5 border-t border-border pt-3 text-[0.6875rem] text-muted">
                Last reviewed {formatDate(material.lastReviewedAt)}
              </p>
            ) : null}
          </div>

          <FactGrid className="mt-4 rounded-md border border-border bg-mist/40 p-4">
            <div>
              <dt className="text-[0.6875rem] uppercase tracking-[0.1em] text-muted">Type</dt>
              <dd className="mt-1 text-sm">{titleCase(material.materialType)}</dd>
            </div>
            {material.phNotes ? (
              <div className="col-span-2">
                <dt className="text-[0.6875rem] uppercase tracking-[0.1em] text-muted">pH notes</dt>
                <dd className="mt-1 text-sm leading-relaxed">{material.phNotes}</dd>
              </div>
            ) : null}
          </FactGrid>

          {material.intendedUse && material.intendedUse.length > 0 ? (
            <div className="mt-4 rounded-md border border-border bg-paper p-4">
              <p className="text-[0.6875rem] uppercase tracking-[0.1em] text-muted">Intended use</p>
              <ul className="mt-2 space-y-1 text-[0.8125rem] text-charcoal/85">
                {material.intendedUse.map((use) => (
                  <li key={use}>{use}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </aside>
      </div>

      {material.relatedMaterials && material.relatedMaterials.length > 0 ? (
        <section aria-labelledby="related-materials" className="mt-16 border-t border-border pt-10">
          <h2 id="related-materials" className="font-display text-2xl text-deep-forest">
            Related materials
          </h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {material.relatedMaterials.map((related) => (
              <MaterialCardItem key={related._id} material={related} />
            ))}
          </div>
        </section>
      ) : null}

      {material.usedInSubstrates && material.usedInSubstrates.length > 0 ? (
        <section className="mt-16 border-t border-border pt-10">
          <h2 className="font-display text-2xl text-deep-forest">Recipes using this material</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {material.usedInSubstrates.map((recipe) => (
              <SubstrateCardItem key={recipe._id} recipe={recipe} />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}

export async function generateStaticParams() {
  const slugs = await sanityFetch<string[]>(slugsByTypeQuery, { type: "material" }, [tags.material]);
  return slugs.map((slug) => ({ slug }));
}
