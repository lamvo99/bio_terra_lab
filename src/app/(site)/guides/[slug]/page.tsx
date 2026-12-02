import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GuideCardItem, PlantCardItem } from "@/components/cards";
import { SourceList, TableOfContents } from "@/components/content/article-parts";
import { GuideChecklist } from "@/components/content/guide-checklist";
import { PortableText } from "@/components/content/portable-text";
import { SanityImage } from "@/components/content/sanity-image";
import { ImageCredit } from "@/components/content/image-credit";
import { ShareButtons } from "@/components/content/share-buttons";
import { Breadcrumbs } from "@/components/ui/navigation";
import { Badge, ConfidenceBadge } from "@/components/ui/primitives";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { guideDetailQuery } from "@/sanity/lib/queries";
import { slugsByTypeQuery } from "@/sanity/lib/queries";
import { imageUrl } from "@/sanity/lib/image";
import { buildMetadata } from "@/lib/seo/metadata";
import { difficultyLabel } from "@/lib/content/labels";
import { formatDate } from "@/lib/utils";
import { extractFaqs } from "@/lib/content/portable-text";
import { siteUrl } from "@/sanity/env";
import type { GuideDetail } from "@/types/content";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const guide = await sanityFetch<GuideDetail | null>(guideDetailQuery, { slug }, [tags.guide]);
  if (!guide) return buildMetadata({ title: "Guide not found", path: `/guides/${slug}`, noIndex: true });
  return buildMetadata({
    title: guide.seo?.metaTitle ?? guide.title,
    description: guide.seo?.metaDescription ?? guide.summary,
    path: `/guides/${slug}`,
    type: "article",
    noIndex: guide.seo?.noIndex ?? false,
    publishedTime: guide.publishedAt,
    modifiedTime: guide.updatedAt,
    authors: guide.author?.name ? [guide.author.name] : undefined,
    image: imageUrl(guide.mainImage?.image, 1200, 630),
  });
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = await sanityFetch<GuideDetail | null>(guideDetailQuery, { slug }, [tags.guide]);
  if (!guide) notFound();

  const faqs = extractFaqs(guide.body);
  const faqSchema =
    faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: { "@type": "Answer", text: faq.answer },
          })),
        }
      : null;
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.summary,
    datePublished: guide.publishedAt,
    dateModified: guide.updatedAt,
    author: { "@type": "Organization", name: guide.author?.name ?? "BioTerraLab Editorial Team" },
    publisher: {
      "@type": "Organization",
      name: "BioTerraLab",
      url: siteUrl,
      logo: { "@type": "ImageObject", url: `${siteUrl}/icon.svg` },
    },
    mainEntityOfPage: `${siteUrl}/guides/${slug}`,
    ...(guide.category?.title ? { articleSection: guide.category.title } : {}),
    ...(guide.tags && guide.tags.length > 0 ? { keywords: guide.tags.map((tag) => tag.title).join(", ") } : {}),
  };

  return (
    <article>
      <div className="container-page py-7">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Guides", href: "/guides" },
            { label: guide.title },
          ]}
        />
      </div>

      <header className="container-page max-w-4xl pb-8">
        <div className="flex flex-wrap items-center gap-2">
          {guide.category ? <Badge tone="forest">{guide.category.title}</Badge> : null}
          <Badge tone="neutral">{difficultyLabel(guide.difficulty)}</Badge>
          <ConfidenceBadge value={guide.editorialConfidence} />
        </div>
        <h1 className="mt-4 text-4xl leading-[1.04] md:text-[3.25rem]">{guide.title}</h1>
        <p className="mt-5 max-w-2xl text-[1.0625rem] leading-relaxed text-ink/85">{guide.summary}</p>

        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-4 text-[0.75rem] text-muted">
          {guide.author ? <span>{guide.author.name}</span> : null}
          {guide.publishedAt ? (
            <>
              <span aria-hidden="true">·</span>
              <span>Published {formatDate(guide.publishedAt)}</span>
            </>
          ) : null}
          {guide.updatedAt ? (
            <>
              <span aria-hidden="true">·</span>
              <span>Updated {formatDate(guide.updatedAt)}</span>
            </>
          ) : null}
          {guide.readingTime ? (
            <>
              <span aria-hidden="true">·</span>
              <span>{guide.readingTime} min read</span>
            </>
          ) : null}
          <span className="ml-auto">
            <ShareButtons title={guide.title} path={`/guides/${slug}`} />
          </span>
        </div>
        {guide.mainImage?.image?.asset?._ref ? (
          <>
            <div className="relative mt-8 aspect-[16/7] overflow-hidden rounded-md border border-line">
              <SanityImage
                image={guide.mainImage}
                fallbackSeed={`guide-${slug}`}
                alt={guide.mainImage?.alt ?? `${guide.title} photograph`}
                sizes="(max-width: 1024px) 100vw, 896px"
                priority
              />
            </div>
            <ImageCredit image={guide.mainImage} className="pr-1" align="right" />
          </>
        ) : null}
      </header>

      <div className="container-page grid gap-10 pb-16 lg:grid-cols-[minmax(0,42rem)_18rem] lg:justify-center lg:gap-16">
        <div>
          <div className="mb-8 lg:hidden">
            <div className="hidden lg:block">
            <TableOfContents blocks={guide.body} />
          </div>
          </div>
          {guide.prerequisites && guide.prerequisites.length > 0 ? (
            <div className="mb-8">
              <GuideChecklist items={guide.prerequisites} />
              {guide.estimatedTimeMinutes ? (
                <p className="mt-2 text-[0.75rem] text-muted">
                  Estimated working time: about {Math.round(guide.estimatedTimeMinutes / 6) / 10} hours.
                </p>
              ) : null}
            </div>
          ) : null}

          <PortableText value={guide.body} />
          <SourceList sources={guide.sources} />
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
          {faqSchema ? (
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
          ) : null}
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="hidden lg:block">
            <TableOfContents blocks={guide.body} />
          </div>
          {guide.relatedTools && guide.relatedTools.length > 0 ? (
            <div>
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">Tools</p>
              <ul className="mt-2 space-y-2">
                {guide.relatedTools.map((tool) => (
                  <li key={tool._id}>
                    <a
                      href={
                        tool.toolKey === "room-planner"
                          ? "/indoor-green-spaces/planner"
                          : tool.toolKey === "scape-builder"
                            ? "/scapes/planner"
                            : `/tools/${tool.slug.current}`
                      }
                      className="link-underline text-[0.8125rem] text-ink"
                    >
                      {tool.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {guide.relatedScapes && guide.relatedScapes.length > 0 ? (
            <div>
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">Example builds</p>
              <ul className="mt-2 space-y-2">
                {guide.relatedScapes.map((scape) => (
                  <li key={scape._id}>
                    <Link href={`/scapes/${scape.slug.current}`} className="link-underline text-[0.8125rem] text-ink">
                      {scape.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {guide.lastReviewedAt ? (
            <p className="text-[0.6875rem] text-muted">Last reviewed {formatDate(guide.lastReviewedAt)}</p>
          ) : null}
        </aside>
      </div>

      {guide.relatedPlants && guide.relatedPlants.length > 0 ? (
        <section className="border-t border-line bg-sunken/40">
          <div className="container-page py-14">
            <h2 className="font-display text-2xl text-ink">Plants in this guide</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {guide.relatedPlants.map((plant) => (
                <PlantCardItem key={plant._id} plant={plant} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {guide.relatedGuides && guide.relatedGuides.length > 0 ? (
        <section className="container-page py-14">
          <h2 className="font-display text-2xl text-ink">Continue reading</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {guide.relatedGuides.map((related) => (
              <GuideCardItem key={related._id} guide={related} />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}

export async function generateStaticParams() {
  const slugs = await sanityFetch<string[]>(slugsByTypeQuery, { type: "guide" }, [tags.guide]);
  return slugs.map((slug) => ({ slug }));
}
